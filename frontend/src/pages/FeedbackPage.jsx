import { useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
    en: {
        badge: 'Citizen Voice',
        title: 'Citizen Feedback & Complaint Hub',
        subtitle: 'Share scheme or project feedback, file complaints with photos, type in Kannada, or use voice input.',
        feedbackTab: 'Submit Feedback',
        complaintTab: 'File Complaint',
        relatedId: 'Related Scheme / Project ID',
        relatedName: 'Scheme or Project Name',
        feedbackCategory: 'Feedback Topic (optional)',
        complaintCategory: 'Complaint Category',
        complaintCategories: [
            'Work Delay',
            'Drainage / Waterlogging',
            'Road / Pothole Issue',
            'Site Safety Hazard',
            'Benefit Not Credited',
            'Other Issue',
        ],
        schemeFeedbackCategories: [
            'Benefit Experience',
            'Service Quality',
            'Application Support',
            'General Note',
        ],
        projectFeedbackCategories: [
            'Execution Update',
            'Site / Traffic Impact',
            'Material & Quality Check',
            'Timeline Observation',
        ],
        amountReceived: 'Amount Received (₹, optional)',
        schemeReceived: 'Benefit / Scheme Received',
        description: 'Description',
        descriptionPlaceholder: 'Describe your experience, benefit status, or issue (English or ಕನ್ನಡ)...',
        charCount: (len) => `${len}/1000 characters`,
        uploadImages: 'Attach Photos (up to 3, max 5 MB each)',
        uploading: 'Uploading photos...',
        removeImage: 'Remove',
        voiceStart: '🎤 Voice Input',
        voiceStop: '⏹ Stop Listening',
        voiceListening: 'Listening...',
        voiceUnsupported: 'Voice recognition is not supported in this browser. Try Chrome or Edge.',
        voiceError: 'Could not capture voice input. Check microphone permission.',
        submitFeedback: 'Submit Feedback',
        submitComplaint: 'Submit Complaint',
        submitting: 'Submitting...',
        feedbackSuccess: 'Feedback submitted successfully.',
        complaintSuccess: 'Complaint submitted successfully.',
        lookupTitle: 'Community Reports & Feedback',
        lookupPlaceholder: 'Enter Scheme or Project ID to load reports...',
        loadBtn: 'Load Reports',
        allFilter: 'All',
        onlyFeedbackFilter: 'Feedback',
        onlyComplaintFilter: 'Complaints',
        noItems: 'No feedback or complaints loaded yet. Enter a Related ID or submit a report above.',
        upvote: 'Upvote',
        benefitYes: 'Benefit Received',
        viewPhoto: 'Click image to open full size',
    },
    kn: {
        badge: 'ನಾಗರಿಕ ಧ್ವನಿ',
        title: 'ನಾಗರಿಕ ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ದೂರು ಕೇಂದ್ರ',
        subtitle: 'ಯೋಜನೆ ಅಥವಾ ಕಾಮಗಾರಿಯ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ, ಫೋಟೋ ಸಹಿತ ದೂರು ಸಲ್ಲಿಸಿ, ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಧ್ವನಿ ಮೂಲಕ ದಾಖಲಿಸಿ.',
        feedbackTab: 'ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ',
        complaintTab: 'ದೂರು ಸಲ್ಲಿಸಿ',
        relatedId: 'ಸಂಬಂಧಿತ ಯೋಜನೆ / ಕಾಮಗಾರಿ ID',
        relatedName: 'ಯೋಜನೆ ಅಥವಾ ಕಾಮಗಾರಿಯ ಹೆಸರು',
        feedbackCategory: 'ಪ್ರತಿಕ್ರಿಯೆ ವಿಭಾಗ (ಐಚ್ಛಿಕ)',
        complaintCategory: 'ದೂರಿನ ವಿಭಾಗ',
        complaintCategories: [
            'ಕಾಮಗಾರಿ ವಿಳಂಬ',
            'ಒಳಚರಂಡಿ / ನೀರು ನಿಲ್ಲುವ ಸಮಸ್ಯೆ',
            'ರಸ್ತೆ / ಗುಂಡಿ ಸಮಸ್ಯೆ',
            'ಸ್ಥಳದ ಸುರಕ್ಷತಾ ಸಮಸ್ಯೆ',
            'ಸೌಲಭ್ಯ ಜಮಾ ಆಗಿಲ್ಲ',
            'ಇತರೆ ಸಮಸ್ಯೆ',
        ],
        schemeFeedbackCategories: [
            'ಸೌಲಭ್ಯದ ಅನುಭವ',
            'ಸೇವೆಯ ಗುಣಮಟ್ಟ',
            'ಅರ್ಜಿ ನೆರವು',
            'ಸಾಮಾನ್ಯ ಮಾಹಿತಿ',
        ],
        projectFeedbackCategories: [
            'ಕಾಮಗಾರಿ ಪ್ರಗತಿ',
            'ಸ್ಥಳ / ಸಂಚಾರ ಪರಿಣಾಮ',
            'ಸಾಮಗ್ರಿ ಮತ್ತು ಗುಣಮಟ್ಟ',
            'ಸಮಯಾವಧಿ ಗಮನಿಕೆ',
        ],
        amountReceived: 'ಸ್ವೀಕರಿಸಿದ ಮೊತ್ತ (₹, ಐಚ್ಛಿಕ)',
        schemeReceived: 'ಯೋಜನೆ / ಸೌಲಭ್ಯ ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
        description: 'ವಿವರಣೆ',
        descriptionPlaceholder: 'ನಿಮ್ಮ ಅನುಭವ, ಸೌಲಭ್ಯದ ಸ್ಥಿತಿ ಅಥವಾ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ...',
        charCount: (len) => `${len}/1000 ಅಕ್ಷರಗಳು`,
        uploadImages: 'ಫೋಟೋಗಳನ್ನು ಲಗತ್ತಿಸಿ (ಗರಿಷ್ಠ 3, ಪ್ರತಿ ಫೋಟೋ 5 MB ಒಳಗೆ)',
        uploading: 'ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
        removeImage: 'ತೆಗೆದುಹಾಕಿ',
        voiceStart: '🎤 ಧ್ವನಿ ಇನ್‌ಪುಟ್',
        voiceStop: '⏹ ನಿಲ್ಲಿಸಿ',
        voiceListening: 'ಆಲಿಸಲಾಗುತ್ತಿದೆ...',
        voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. Chrome ಅಥವಾ Edge ಬಳಸಿ.',
        voiceError: 'ಧ್ವನಿ ದಾಖಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
        submitFeedback: 'ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಿ',
        submitComplaint: 'ದೂರು ಸಲ್ಲಿಸಿ',
        submitting: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
        feedbackSuccess: 'ಪ್ರತಿಕ್ರಿಯೆ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ.',
        complaintSuccess: 'ದೂರು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ.',
        lookupTitle: 'ಸಮುದಾಯ ವರದಿಗಳು ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆಗಳು',
        lookupPlaceholder: 'ವರದಿಗಳನ್ನು ವೀಕ್ಷಿಸಲು ಯೋಜನೆ ಅಥವಾ ಕಾಮಗಾರಿ ID ನಮೂದಿಸಿ...',
        loadBtn: 'ವರದಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಿ',
        allFilter: 'ಎಲ್ಲಾ',
        onlyFeedbackFilter: 'ಪ್ರತಿಕ್ರಿಯೆಗಳು',
        onlyComplaintFilter: 'ದೂರುಗಳು',
        noItems: 'ಇನ್ನೂ ಯಾವುದೇ ವರದಿಗಳು ಲೋಡ್ ಆಗಿಲ್ಲ. ಮೇಲೆ ID ನಮೂದಿಸಿ ಅಥವಾ ಹೊಸ ವರದಿ ಸಲ್ಲಿಸಿ.',
        upvote: 'ಬೆಂಬಲಿಸಿ',
        benefitYes: 'ಸೌಲಭ್ಯ ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
        viewPhoto: 'ದೊಡ್ಡದಾಗಿ ನೋಡಲು ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ',
    },
};

const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PROJECT_HINT_REGEX = /\b(project|road|street|flyover|drain|bridge|widening|package|ward|zone|bbmp|improvement)\b/i;

function resolveMediaUrl(url) {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(/\/+$/, '');
    if (url.startsWith('/api/')) {
        const origin = base.endsWith('/api') ? base.slice(0, -4) : base;
        return `${origin}${url}`;
    }
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

function parseImageUrls(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.filter(Boolean);
    return String(raw)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}

export default function FeedbackPage() {
    const user = getStoredUser();
    const { lang } = useLanguage();
    const [mode, setMode] = useState('FEEDBACK'); // 'FEEDBACK' | 'COMPLAINT'
    const [targetKind, setTargetKind] = useState('SCHEME'); // 'SCHEME' | 'PROJECT'
    const [manualTargetSelection, setManualTargetSelection] = useState(false);

    const [form, setForm] = useState({
        relatedId: '',
        relatedName: '',
        category: '',
        description: '',
        schemeReceived: false,
        amountReceived: '',
    });

    const [uploadedUrls, setUploadedUrls] = useState([]);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [isListening, setIsListening] = useState(false);
    const [voiceNote, setVoiceNote] = useState('');
    const recognitionRef = useRef(null);

    const [lookupId, setLookupId] = useState('');
    const [feedFilter, setFeedFilter] = useState('ALL'); // 'ALL' | 'FEEDBACK' | 'COMPLAINT'
    const [summary, setSummary] = useState(null);
    const [items, setItems] = useState([]);
    const [lightboxUrl, setLightboxUrl] = useState('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const t = COPY[lang] || COPY.en;

    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch {
                    // ignore cleanup error
                }
            }
        };
    }, []);

    const handleModeSwitch = (nextMode) => {
        setMode(nextMode);
        setError('');
        setMessage('');
        setForm((prev) => ({
            ...prev,
            category: '',
            schemeReceived: nextMode === 'COMPLAINT' ? false : prev.schemeReceived,
            amountReceived: nextMode === 'COMPLAINT' ? '' : prev.amountReceived,
        }));
    };

    const handleTargetKindChange = (nextKind) => {
        setManualTargetSelection(true);
        setTargetKind(nextKind);
        setForm((prev) => ({
            ...prev,
            category: '',
            schemeReceived: nextKind === 'PROJECT' ? false : prev.schemeReceived,
            amountReceived: nextKind === 'PROJECT' ? '' : prev.amountReceived,
        }));
    };

    const handleFieldChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => {
            const next = {
                ...prev,
                [name]: type === 'checkbox' ? checked : value,
            };

            if (mode === 'FEEDBACK' && (name === 'relatedName' || name === 'relatedId')) {
                const combined = `${next.relatedId} ${next.relatedName}`;
                if (PROJECT_HINT_REGEX.test(combined)) {
                    setTargetKind('PROJECT');
                    next.schemeReceived = false;
                    next.amountReceived = '';
                } else if (!manualTargetSelection) {
                    setTargetKind('SCHEME');
                }
            }

            return next;
        });
    };

    const handleImageUpload = async (e) => {
        const selectedFiles = Array.from(e.target.files || []);
        e.target.value = '';
        if (selectedFiles.length === 0) return;

        setError('');
        if (uploadedUrls.length + selectedFiles.length > MAX_IMAGES) {
            setError(
                lang === 'kn'
                    ? `ಗರಿಷ್ಠ ${MAX_IMAGES} ಫೋಟೋಗಳನ್ನು ಮಾತ್ರ ಲಗತ್ತಿಸಬಹುದು.`
                    : `You can attach up to ${MAX_IMAGES} photos per submission.`
            );
            return;
        }

        for (const file of selectedFiles) {
            if (!ALLOWED_TYPES.includes(file.type)) {
                setError(
                    lang === 'kn'
                        ? 'JPEG, PNG ಮತ್ತು WebP ಫೋಟೋಗಳಿಗೆ ಮಾತ್ರ ಅನುಮತಿ ಇದೆ.'
                        : 'Only JPEG, PNG, and WebP images are allowed.'
                );
                return;
            }
            if (file.size > MAX_IMAGE_BYTES) {
                setError(
                    lang === 'kn'
                        ? 'ಪ್ರತಿ ಫೋಟೋ 5 MB ಗಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.'
                        : 'Each photo must be 5 MB or smaller.'
                );
                return;
            }
        }

        const formData = new FormData();
        selectedFiles.forEach((file) => formData.append('files', file));

        setUploadingImages(true);
        try {
            const res = await api.post('/feedback/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const newUrls = Array.isArray(res.data?.urls) ? res.data.urls : [];
            setUploadedUrls((prev) => [...prev, ...newUrls].slice(0, MAX_IMAGES));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : '') ||
                'Failed to upload photo.'
            );
        } finally {
            setUploadingImages(false);
        }
    };

    const removeUploadedImage = (idxToRemove) => {
        setUploadedUrls((prev) => prev.filter((_, idx) => idx !== idxToRemove));
    };

    const toggleVoiceInput = () => {
        setError('');
        setVoiceNote('');

        if (isListening && recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognitionCtor =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognitionCtor) {
            setError(t.voiceUnsupported);
            return;
        }

        const recognition = new SpeechRecognitionCtor();
        recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
        recognition.interimResults = true;
        recognition.continuous = false;

        recognition.onstart = () => {
            setIsListening(true);
            setVoiceNote(t.voiceListening);
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i += 1) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript.trim()) {
                setForm((prev) => {
                    const spacer = prev.description && !prev.description.endsWith(' ') ? ' ' : '';
                    const nextDesc = `${prev.description}${spacer}${finalTranscript.trim()}`.slice(0, 1000);
                    return { ...prev, description: nextDesc };
                });
            }
        };

        recognition.onerror = () => {
            setIsListening(false);
            setVoiceNote('');
            setError(t.voiceError);
        };

        recognition.onend = () => {
            setIsListening(false);
            setVoiceNote('');
        };

        recognitionRef.current = recognition;
        try {
            recognition.start();
        } catch {
            setIsListening(false);
            setVoiceNote('');
            setError(t.voiceError);
        }
    };

    const loadRelatedFeedback = async (idToLoad) => {
        const cleanId = idToLoad.trim();
        if (!cleanId) return;
        setError('');
        try {
            const [listRes, summaryRes] = await Promise.all([
                api.get(`/feedback/related/${encodeURIComponent(cleanId)}`),
                api.get(`/feedback/summary/${encodeURIComponent(cleanId)}`),
            ]);
            setItems(Array.isArray(listRes.data) ? listRes.data : []);
            setSummary(summaryRes.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : '') ||
                'Failed to load feedback for this ID.'
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting || uploadingImages) return;

        setMessage('');
        setError('');
        setSubmitting(true);

        const isProject = mode === 'FEEDBACK' && targetKind === 'PROJECT';
        const resolvedType =
            mode === 'COMPLAINT'
                ? 'COMPLAINT'
                : isProject
                    ? 'PROJECT'
                    : 'SCHEME';

        const defaultCategory =
            mode === 'COMPLAINT'
                ? t.complaintCategories[0]
                : isProject
                    ? t.projectFeedbackCategories[0]
                    : t.schemeFeedbackCategories[0];

        try {
            const payload = {
                userId: user?.userId ?? null,
                type: resolvedType,
                relatedId: form.relatedId.trim(),
                relatedName: form.relatedName.trim(),
                complaintCategory: (form.category || defaultCategory).trim(),
                description: form.description.trim(),
                schemeReceived: !isProject && mode === 'FEEDBACK' ? Boolean(form.schemeReceived) : false,
                amountReceived:
                    !isProject && mode === 'FEEDBACK' && form.amountReceived !== ''
                        ? Number(form.amountReceived)
                        : null,
                imageUrls: uploadedUrls.length > 0 ? uploadedUrls.join(',') : null,
            };

            await api.post('/feedback', payload);
            setMessage(mode === 'COMPLAINT' ? t.complaintSuccess : t.feedbackSuccess);

            const targetId = form.relatedId.trim();
            setForm((prev) => ({
                ...prev,
                category: '',
                description: '',
                amountReceived: '',
                schemeReceived: false,
            }));
            setUploadedUrls([]);
            setManualTargetSelection(false);

            if (targetId) {
                setLookupId(targetId);
                await loadRelatedFeedback(targetId);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : '') ||
                'Failed to submit.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async (id) => {
        setError('');
        try {
            await api.put(`/feedback/${encodeURIComponent(id)}/upvote`);
            await loadRelatedFeedback(lookupId || form.relatedId);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : '') ||
                'Failed to upvote.'
            );
        }
    };

    const categoryOptions =
        mode === 'COMPLAINT'
            ? t.complaintCategories
            : targetKind === 'PROJECT'
                ? t.projectFeedbackCategories
                : t.schemeFeedbackCategories;

    const visibleItems = items.filter((item) => {
        const upperType = String(item.type || '').toUpperCase();
        if (feedFilter === 'COMPLAINT') return upperType.includes('COMPLAINT');
        if (feedFilter === 'FEEDBACK') return !upperType.includes('COMPLAINT');
        return true;
    });

    const isProjectSummary =
        visibleItems.length > 0 &&
        visibleItems.every((item) => String(item.type || '').toUpperCase() === 'PROJECT');

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: '8px' }}>
                    {t.badge}
                </span>
                <h2 className="page-title">{t.title}</h2>
                <p className="page-subtitle">{t.subtitle}</p>
            </div>

            {message && <div className="alert-success">{message}</div>}
            {error && <div className="alert-error">{String(error)}</div>}

            <section className="card" style={{ marginBottom: '22px' }}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        marginBottom: '16px',
                        paddingBottom: '12px',
                        borderBottom: '1px solid var(--border-card)',
                    }}
                >
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            className={`btn ${mode === 'FEEDBACK' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleModeSwitch('FEEDBACK')}
                        >
                            💬 {t.feedbackTab}
                        </button>
                        <button
                            type="button"
                            className={`btn ${mode === 'COMPLAINT' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleModeSwitch('COMPLAINT')}
                        >
                            ⚠️ {t.complaintTab}
                        </button>
                    </div>

                    {mode === 'FEEDBACK' && (
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <button
                                type="button"
                                className={`btn ${targetKind === 'SCHEME' ? 'btn-primary' : 'btn-ghost'}`}
                                style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                onClick={() => handleTargetKindChange('SCHEME')}
                            >
                                {lang === 'kn' ? 'ಯೋಜನೆ' : 'Scheme'}
                            </button>
                            <button
                                type="button"
                                className={`btn ${targetKind === 'PROJECT' ? 'btn-primary' : 'btn-ghost'}`}
                                style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                onClick={() => handleTargetKindChange('PROJECT')}
                            >
                                {lang === 'kn' ? 'ಕಾಮಗಾರಿ' : 'Project'}
                            </button>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                        <input
                            className="input"
                            name="relatedId"
                            placeholder={t.relatedId}
                            value={form.relatedId}
                            onChange={handleFieldChange}
                            required
                        />
                        <input
                            className="input"
                            name="relatedName"
                            placeholder={t.relatedName}
                            value={form.relatedName}
                            onChange={handleFieldChange}
                        />
                        <select
                            className="select"
                            name="category"
                            value={form.category}
                            onChange={handleFieldChange}
                        >
                            <option value="">
                                {mode === 'COMPLAINT' ? t.complaintCategory : t.feedbackCategory}
                            </option>
                            {categoryOptions.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {mode === 'FEEDBACK' && targetKind === 'SCHEME' && (
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                                padding: '10px 12px',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--bg-subtle)',
                            }}
                        >
                            <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.92rem' }}>
                                <input
                                    type="checkbox"
                                    name="schemeReceived"
                                    checked={form.schemeReceived}
                                    onChange={handleFieldChange}
                                />
                                {t.schemeReceived}
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                className="input"
                                style={{ maxWidth: '240px' }}
                                name="amountReceived"
                                placeholder={t.amountReceived}
                                value={form.amountReceived}
                                onChange={handleFieldChange}
                            />
                        </div>
                    )}

                    <div>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '8px',
                                flexWrap: 'wrap',
                                marginBottom: '6px',
                            }}
                        >
                            <label style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                                {t.description}
                            </label>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                {voiceNote && <span className="badge badge-warn">{voiceNote}</span>}
                                <button
                                    type="button"
                                    className={`btn ${isListening ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                                    onClick={toggleVoiceInput}
                                >
                                    {isListening ? t.voiceStop : t.voiceStart}
                                </button>
                            </div>
                        </div>

                        <textarea
                            className="textarea"
                            name="description"
                            maxLength={1000}
                            placeholder={t.descriptionPlaceholder}
                            value={form.description}
                            onChange={handleFieldChange}
                            rows={4}
                            required
                        />
                        <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            {t.charCount(form.description.length)}
                        </div>
                    </div>

                    <div
                        style={{
                            padding: '12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px dashed var(--border-card)',
                            background: 'var(--bg-subtle)',
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{t.uploadImages}</span>
                            <label className="btn btn-secondary" style={{ cursor: uploadingImages ? 'not-allowed' : 'pointer', fontSize: '0.85rem' }}>
                                {uploadingImages ? t.uploading : (lang === 'kn' ? '+ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ' : '+ Choose Photos')}
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    disabled={uploadingImages || uploadedUrls.length >= MAX_IMAGES}
                                    onChange={handleImageUpload}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </div>

                        {uploadedUrls.length > 0 && (
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
                                {uploadedUrls.map((url, idx) => (
                                    <div
                                        key={`${url}-${idx}`}
                                        style={{
                                            position: 'relative',
                                            width: '96px',
                                            height: '96px',
                                            borderRadius: 'var(--radius-sm)',
                                            overflow: 'hidden',
                                            border: '1px solid var(--border-card)',
                                        }}
                                    >
                                        <img
                                            src={resolveMediaUrl(url)}
                                            alt={`Attachment ${idx + 1}`}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeUploadedImage(idx)}
                                            aria-label={t.removeImage}
                                            style={{
                                                position: 'absolute',
                                                top: '4px',
                                                right: '4px',
                                                background: 'rgba(0,0,0,0.65)',
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '22px',
                                                height: '22px',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting || uploadingImages}
                        >
                            {submitting
                                ? t.submitting
                                : mode === 'COMPLAINT'
                                    ? t.submitComplaint
                                    : t.submitFeedback}
                        </button>
                    </div>
                </form>
            </section>

            <section className="card">
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                        marginBottom: '12px',
                    }}
                >
                    <h3 className="card-title" style={{ margin: 0 }}>{t.lookupTitle}</h3>

                    <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                            type="button"
                            className={`btn ${feedFilter === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ padding: '5px 10px', fontSize: '0.82rem' }}
                            onClick={() => setFeedFilter('ALL')}
                        >
                            {t.allFilter}
                        </button>
                        <button
                            type="button"
                            className={`btn ${feedFilter === 'FEEDBACK' ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ padding: '5px 10px', fontSize: '0.82rem' }}
                            onClick={() => setFeedFilter('FEEDBACK')}
                        >
                            {t.onlyFeedbackFilter}
                        </button>
                        <button
                            type="button"
                            className={`btn ${feedFilter === 'COMPLAINT' ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ padding: '5px 10px', fontSize: '0.82rem' }}
                            onClick={() => setFeedFilter('COMPLAINT')}
                        >
                            {t.onlyComplaintFilter}
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        className="input"
                        style={{ flex: '1 1 220px' }}
                        placeholder={t.lookupPlaceholder}
                        value={lookupId}
                        onChange={(e) => setLookupId(e.target.value)}
                    />
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => loadRelatedFeedback(lookupId)}
                    >
                        {t.loadBtn}
                    </button>
                </div>

                {summary && !isProjectSummary && (
                    <div className="stats-grid" style={{ marginBottom: '18px' }}>
                        <div className="stat-card">
                            <div className="stat-label">{lang === 'kn' ? 'ಒಟ್ಟು ಪ್ರತಿಕ್ರಿಯೆಗಳು' : 'Total Responses'}</div>
                            <div className="stat-value">{summary.totalResponses ?? 0}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">{lang === 'kn' ? 'ಸ್ವೀಕರಿಸಿದ ಸಂಖ್ಯೆ' : 'Received Count'}</div>
                            <div className="stat-value">{summary.receivedCount ?? 0}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">{lang === 'kn' ? 'ವರದಿಯಾದ ಮೊತ್ತ' : 'Amount Reported'}</div>
                            <div className="stat-value">
                                ₹{Number(summary.totalAmountReported ?? 0).toLocaleString('en-IN')}
                            </div>
                        </div>
                    </div>
                )}

                {visibleItems.length === 0 ? (
                    <p className="card-desc">{t.noItems}</p>
                ) : (
                    <div style={{ display: 'grid', gap: '12px' }}>
                        {visibleItems.map((item) => {
                            const photos = parseImageUrls(item.imageUrls);
                            const isProjectItem = String(item.type || '').toUpperCase() === 'PROJECT';
                            const showBenefitBadge = !isProjectItem && Boolean(item.schemeReceived);
                            const showBeneficiaryAmount =
                                !isProjectItem &&
                                item.amountReceived != null &&
                                Number(item.amountReceived) > 0;

                            return (
                                <article
                                    key={item.id}
                                    style={{
                                        border: '1px solid var(--border-card)',
                                        borderRadius: 'var(--radius-sm)',
                                        padding: '14px',
                                        background: 'var(--bg-surface)',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '8px',
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <strong>{item.userName || (lang === 'kn' ? 'ಅನಾಮಧೇಯ ನಾಗರಿಕ' : 'Anonymous Citizen')}</strong>
                                            <span className="badge">{item.type}</span>
                                            {item.complaintCategory && (
                                                <span className="badge badge-warn">{item.complaintCategory}</span>
                                            )}
                                            {showBenefitBadge && (
                                                <span className="badge badge-success">{t.benefitYes}</span>
                                            )}
                                        </div>
                                        <span className="badge">{item.status || 'PENDING'}</span>
                                    </div>

                                    <p className="card-desc" style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>
                                        {item.description}
                                    </p>

                                    {showBeneficiaryAmount && (
                                        <div style={{ fontSize: '0.85rem', marginBottom: '8px', fontWeight: 600 }}>
                                            ₹{Number(item.amountReceived).toLocaleString('en-IN')}
                                        </div>
                                    )}

                                    {photos.length > 0 && (
                                        <div style={{ marginTop: '8px', marginBottom: '10px' }}>
                                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                                                {t.viewPhoto}
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {photos.map((photoUrl, pIdx) => (
                                                    <img
                                                        key={`${photoUrl}-${pIdx}`}
                                                        src={resolveMediaUrl(photoUrl)}
                                                        alt={`Evidence ${pIdx + 1}`}
                                                        onClick={() => setLightboxUrl(resolveMediaUrl(photoUrl))}
                                                        style={{
                                                            width: '92px',
                                                            height: '92px',
                                                            objectFit: 'cover',
                                                            borderRadius: 'var(--radius-sm)',
                                                            border: '1px solid var(--border-card)',
                                                            cursor: 'pointer',
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '8px',
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <small style={{ color: 'var(--text-secondary)' }}>
                                            ID: {item.relatedId} {item.relatedName ? `• ${item.relatedName}` : ''}
                                        </small>
                                        <button
                                            type="button"
                                            className="btn btn-ghost"
                                            onClick={() => handleUpvote(item.id)}
                                        >
                                            👍 {t.upvote} ({item.upvoteCount ?? 0})
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {lightboxUrl && (
                <div
                    onClick={() => setLightboxUrl('')}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.78)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px',
                        zIndex: 1000,
                    }}
                >
                    <img
                        src={lightboxUrl}
                        alt="Full view"
                        style={{
                            maxWidth: '92vw',
                            maxHeight: '88vh',
                            borderRadius: 'var(--radius-md)',
                            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                        }}
                    />
                </div>
            )}
        </main>
    );
}