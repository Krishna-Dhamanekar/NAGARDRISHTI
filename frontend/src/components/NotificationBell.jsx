import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
    en: {
        bellLabel: 'Notifications',
        heading: 'Notifications',
        markAllRead: 'Mark all read',
        empty: 'No notifications yet. You will be alerted when a new project is sanctioned in your area or a matching scheme is added.',
        projectTag: 'Area Project',
        schemeTag: 'Eligible Scheme',
        unreadBadge: 'New',
        openTarget: (type) => (type === 'PROJECT_SANCTIONED' ? 'View on Map →' : 'View Schemes →'),
        justNow: 'Just now',
    },
    kn: {
        bellLabel: 'ಅಧಿಸೂಚನೆಗಳು',
        heading: 'ಅಧಿಸೂಚನೆಗಳು',
        markAllRead: 'ಎಲ್ಲವನ್ನೂ ಓದಿದೆ ಎಂದು ಗುರುತಿಸಿ',
        empty: 'ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ. ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ಹೊಸ ಕಾಮಗಾರಿ ಮಂಜೂರಾದಾಗ ಅಥವಾ ಅರ್ಹ ಹೊಸ ಯೋಜನೆ ಬಂದಾಗ ಇಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.',
        projectTag: 'ಪ್ರದೇಶ ಕಾಮಗಾರಿ',
        schemeTag: 'ಅರ್ಹ ಯೋಜನೆ',
        unreadBadge: 'ಹೊಸದು',
        openTarget: (type) => (type === 'PROJECT_SANCTIONED' ? 'ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ →' : 'ಯೋಜನೆಗಳನ್ನು ನೋಡಿ →'),
        justNow: 'ಈಗಷ್ಟೇ',
    },
};

function formatTime(value, locale, justNowLabel) {
    if (!value) return justNowLabel;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return justNowLabel;
    return date.toLocaleString(locale === 'kn' ? 'kn-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function NotificationBell() {
    const navigate = useNavigate();
    const user = getStoredUser();
    const { lang } = useLanguage();
    const activeLang = lang === 'kn' ? 'kn' : 'en';
    const t = COPY[activeLang] || COPY.en;

    const userId = user?.userId ?? user?.id ?? null;

    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchNotifications = useCallback(async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/notifications/user/${userId}`);
            const list = Array.isArray(data?.notifications) ? data.notifications : [];
            setNotifications(list);
            setUnreadCount(
                typeof data?.unreadCount === 'number'
                    ? data.unreadCount
                    : list.filter((item) => !item.read).length
            );
        } catch {
            // Keep existing state if backend endpoint isn't reachable yet
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (!userId) return;
        void fetchNotifications();
        const intervalId = setInterval(() => {
            void fetchNotifications();
        }, 30000);
        return () => clearInterval(intervalId);
    }, [userId, fetchNotifications]);

    if (!userId) {
        return null;
    }

    const handleToggle = () => {
        const nextOpen = !open;
        setOpen(nextOpen);
        if (nextOpen) {
            void fetchNotifications();
        }
    };

    const handleMarkAsRead = async (item) => {
        if (!item?.id || item.read) return;
        setNotifications((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        try {
            await api.put(`/notifications/${item.id}/read`, null, {
                params: { userId },
            });
        } catch {
            void fetchNotifications();
        }
    };

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
        try {
            await api.put(`/notifications/user/${userId}/read-all`);
        } catch {
            void fetchNotifications();
        }
    };

    const handleOpenNotification = async (item) => {
        await handleMarkAsRead(item);
        setOpen(false);
        if (item?.type === 'PROJECT_SANCTIONED') {
            navigate('/map');
        } else {
            navigate('/schemes');
        }
    };

    return (
        <div style={{ position: 'relative', display: 'inline-block' }}>
            <button
                type="button"
                className="btn btn-secondary"
                aria-label={t.bellLabel}
                onClick={handleToggle}
                style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                }}
            >
                <span aria-hidden="true">🔔</span>
                {unreadCount > 0 && (
                    <span
                        className="badge"
                        style={{
                            background: 'var(--brand-primary)',
                            color: '#ffffff',
                            fontSize: 11,
                            padding: '2px 6px',
                            borderRadius: 999,
                        }}
                    >
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div
                    className="card"
                    style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        width: 'min(380px, 92vw)',
                        maxHeight: 460,
                        overflowY: 'auto',
                        zIndex: 2000,
                        padding: 14,
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.16)',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            paddingBottom: 10,
                            marginBottom: 10,
                            borderBottom: '1px solid var(--border-card)',
                        }}
                    >
                        <strong style={{ fontSize: 15 }}>{t.heading}</strong>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                className="btn btn-ghost"
                                style={{ padding: '4px 8px', fontSize: 12 }}
                                onClick={() => void handleMarkAllAsRead()}
                            >
                                {t.markAllRead}
                            </button>
                        )}
                    </div>

                    {loading && notifications.length === 0 ? (
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>...</p>
                    ) : notifications.length === 0 ? (
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            {t.empty}
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {notifications.map((item) => {
                                const isProject = item.type === 'PROJECT_SANCTIONED';
                                const title = activeLang === 'kn' ? item.titleKn || item.titleEn : item.titleEn || item.titleKn;
                                const message = activeLang === 'kn' ? item.messageKn || item.messageEn : item.messageEn || item.messageKn;

                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => void handleOpenNotification(item)}
                                        style={{
                                            padding: 10,
                                            borderRadius: 'var(--radius-sm)',
                                            background: item.read ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                                            border: '1px solid var(--border-card)',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: 6,
                                                marginBottom: 4,
                                            }}
                                        >
                                            <span className="badge" style={{ fontSize: 11 }}>
                                                {isProject ? `🏗️ ${t.projectTag}` : `🏛️ ${t.schemeTag}`}
                                            </span>
                                            {!item.read && (
                                                <span
                                                    className="badge badge-warn"
                                                    style={{ fontSize: 10 }}
                                                >
                                                    {t.unreadBadge}
                                                </span>
                                            )}
                                        </div>

                                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>
                                            {title}
                                        </div>
                                        <div style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--text-primary)' }}>
                                            {message}
                                        </div>

                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                marginTop: 6,
                                                fontSize: 11,
                                                color: 'var(--text-muted)',
                                            }}
                                        >
                                            <span>{formatTime(item.createdAt, activeLang, t.justNow)}</span>
                                            <span style={{ fontWeight: 600 }}>{t.openTarget(item.type)}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}