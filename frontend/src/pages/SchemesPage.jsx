import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
    en: {
        badge: 'Welfare Directory',
        title: 'Welfare Schemes',
        subtitle: 'Explore benefits, eligibility rules, required documents, and direct application links.',
        allSchemes: 'All Schemes',
        eligibleForMe: 'Eligible for Me',
        allCategory: 'All',
        showingCount: (count) => `Showing ${count} ${count === 1 ? 'scheme' : 'schemes'}`,
        searchPlaceholder: 'Search schemes by name, benefit, or eligibility...',
        searchBtn: 'Search',
        loadingSchemes: 'Loading schemes...',
        noMatch: 'No schemes match your current filter.',
        loadError: 'Failed to load schemes.',
        bplRequired: 'BPL Required',
        eligibleBadge: 'Eligible',
        benefitLabel: 'Benefit:',
        eligibilityCriteria: 'Eligibility Criteria',
        additionalNotes: 'Additional Eligibility Notes:',
        documentsNeeded: 'Documents Usually Needed:',
        hideDetails: 'Hide Details',
        docsAndDetails: 'Documents & Details',
        applyNow: 'Apply Now ↗',
        findPortal: 'Find Application Portal ↗',
        schemeFallback: (id) => `Scheme #${id}`,
        maxIncome: (val) => `Annual income ≤ ₹${Number(val).toLocaleString('en-IN')}`,
        bplHolder: 'BPL card holder',
        ageRange: (min, max) => `Age ${min ?? 'Any'}–${max ?? 'Any'}`,
        genderLabel: (g) => `Gender: ${g}`,
        occupationLabel: (occ) => `Occupation: ${occ}`,
        categoryLabel: (cat) => `Category: ${cat}`,
        openGeneral: 'Open general criteria',
        generalEligibility: 'General eligibility',
        docAadhaar: 'Aadhaar Card',
        docAddress: 'Address / Residence Proof',
        docBpl: 'BPL / Ration Card',
        docIncome: 'Income Certificate',
        docCaste: 'Caste Certificate',
    },
    kn: {
        badge: 'ಕಲ್ಯಾಣ ಯೋಜನೆಗಳ ಪಟ್ಟಿ',
        title: 'ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು',
        subtitle: 'ಸೌಲಭ್ಯಗಳು, ಅರ್ಹತಾ ನಿಯಮಗಳು, ಅಗತ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ನೇರ ಅರ್ಜಿ ಲಿಂಕ್‌ಗಳನ್ನು ನೋಡಿ.',
        allSchemes: 'ಎಲ್ಲಾ ಯೋಜನೆಗಳು',
        eligibleForMe: 'ನನಗೆ ಅರ್ಹವಾದವು',
        allCategory: 'ಎಲ್ಲಾ',
        showingCount: (count) => `${count} ಯೋಜನೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ`,
        searchPlaceholder: 'ಯೋಜನೆಯ ಹೆಸರು, ಸೌಲಭ್ಯ ಅಥವಾ ಅರ್ಹತೆಯ ಮೂಲಕ ಹುಡುಕಿ...',
        searchBtn: 'ಹುಡುಕಿ',
        loadingSchemes: 'ಯೋಜನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
        noMatch: 'ನಿಮ್ಮ ಆಯ್ಕೆಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯಾವುದೇ ಯೋಜನೆಗಳಿಲ್ಲ.',
        loadError: 'ಯೋಜನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        bplRequired: 'ಬಿಪಿಎಲ್ ಕಾರ್ಡ್ ಅಗತ್ಯ',
        eligibleBadge: 'ಅರ್ಹರು',
        benefitLabel: 'ಸೌಲಭ್ಯ:',
        eligibilityCriteria: 'ಅರ್ಹತಾ ಮಾನದಂಡಗಳು',
        additionalNotes: 'ಹೆಚ್ಚುವರಿ ಅರ್ಹತಾ ಟಿಪ್ಪಣಿಗಳು:',
        documentsNeeded: 'ಸಾಮಾನ್ಯವಾಗಿ ಬೇಕಾಗುವ ದಾಖಲೆಗಳು:',
        hideDetails: 'ವಿವರಗಳನ್ನು ಮರೆಮಾಡಿ',
        docsAndDetails: 'ದಾಖಲೆಗಳು ಮತ್ತು ವಿವರಗಳು',
        applyNow: 'ಈಗಲೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ↗',
        findPortal: 'ಅರ್ಜಿ ಪೋರ್ಟಲ್ ಹುಡುಕಿ ↗',
        schemeFallback: (id) => `ಯೋಜನೆ #${id}`,
        maxIncome: (val) => `ವಾರ್ಷಿಕ ಆದಾಯ ≤ ₹${Number(val).toLocaleString('en-IN')}`,
        bplHolder: 'ಬಿಪಿಎಲ್ ಕಾರ್ಡ್ ಹೊಂದಿರುವವರು',
        ageRange: (min, max) => `ವಯಸ್ಸು ${min ?? 'ಯಾವುದಾದರೂ'}–${max ?? 'ಯಾವುದಾದರೂ'}`,
        genderLabel: (g) => `ಲಿಂಗ: ${g}`,
        occupationLabel: (occ) => `ವೃತ್ತಿ: ${occ}`,
        categoryLabel: (cat) => `ವರ್ಗ: ${cat}`,
        openGeneral: 'ಸಾಮಾನ್ಯ ಅರ್ಹತಾ ನಿಯಮಗಳು',
        generalEligibility: 'ಸಾಮಾನ್ಯ ಅರ್ಹತೆ',
        docAadhaar: 'ಆಧಾರ್ ಕಾರ್ಡ್',
        docAddress: 'ವಿಳಾಸ / ವಾಸಸ್ಥಳ ದೃಢೀಕರಣ',
        docBpl: 'ಬಿಪಿಎಲ್ / ರೇಷನ್ ಕಾರ್ಡ್',
        docIncome: 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ',
        docCaste: 'ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ',
    },
};

function getApplyLink(scheme) {
    if (scheme?.applyUrl && /^https?:\/\//i.test(scheme.applyUrl.trim())) {
        return { url: scheme.applyUrl.trim(), isOfficial: true };
    }
    const queryText = encodeURIComponent(`${scheme?.name || scheme?.shortTitle || ''} Karnataka scheme apply`);
    return {
        url: `https://www.google.com/search?q=${queryText}`,
        isOfficial: false,
    };
}

function getEligibilityReasons(scheme, user, t) {
    const reasons = [];
    if (scheme.maxIncome != null) {
        reasons.push(t.maxIncome(scheme.maxIncome));
    }
    if (scheme.requiresBpl) {
        reasons.push(t.bplHolder);
    }
    if (scheme.minAge != null || scheme.maxAge != null) {
        reasons.push(t.ageRange(scheme.minAge, scheme.maxAge));
    }
    if (scheme.gender && !['all', 'any'].includes(scheme.gender.toLowerCase())) {
        reasons.push(t.genderLabel(scheme.gender));
    }
    if (scheme.occupation && !['all', 'any'].includes(scheme.occupation.toLowerCase())) {
        reasons.push(t.occupationLabel(scheme.occupation));
    }
    if (scheme.targetCategory && !['all', 'any'].includes(scheme.targetCategory.toLowerCase())) {
        reasons.push(t.categoryLabel(scheme.targetCategory));
    }
    if (reasons.length === 0) {
        reasons.push(user ? t.openGeneral : t.generalEligibility);
    }
    return reasons;
}

function getDocumentsList(scheme, t) {
    if (Array.isArray(scheme?.requiredDocuments)) {
        return scheme.requiredDocuments.filter(Boolean);
    }
    if (typeof scheme?.requiredDocuments === 'string' && scheme.requiredDocuments.trim()) {
        return scheme.requiredDocuments
            .split(/[,;\n|]+/)
            .map((d) => d.trim())
            .filter(Boolean);
    }
    const docs = [t.docAadhaar, t.docAddress];
    if (scheme?.requiresBpl) docs.push(t.docBpl);
    if (scheme?.maxIncome != null) docs.push(t.docIncome);
    if (scheme?.targetCategory && !['all', 'any'].includes(scheme.targetCategory.toLowerCase())) {
        docs.push(t.docCaste);
    }
    return docs;
}

export default function SchemesPage() {
    const user = getStoredUser();
    const { lang } = useLanguage();
    const t = COPY[lang] || COPY.en;

    const [schemes, setSchemes] = useState([]);
    const [query, setQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [mode, setMode] = useState('all');
    const [expandedId, setExpandedId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchSchemes = async (nextMode = mode, searchText = query) => {
        setLoading(true);
        setError('');
        try {
            let res;
            if (searchText.trim()) {
                res = await api.get('/schemes/search', { params: { q: searchText.trim() } });
            } else if (nextMode === 'eligible' && user?.userId) {
                res = await api.get(`/schemes/eligible/${user.userId}`);
            } else {
                res = await api.get('/schemes');
            }
            setSchemes(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || t.loadError);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchemes('all', '');
    }, []);

    const categoryOptions = useMemo(() => {
        const set = new Set();
        schemes.forEach((s) => {
            if (Array.isArray(s.category)) {
                s.category.forEach((c) => c && set.add(c));
            } else if (typeof s.category === 'string' && s.category.trim()) {
                set.add(s.category.trim());
            }
        });
        return ['ALL', ...Array.from(set)];
    }, [schemes]);

    const visibleSchemes = useMemo(() => {
        if (selectedCategory === 'ALL') return schemes;
        return schemes.filter((s) => {
            if (Array.isArray(s.category)) {
                return s.category.some((c) => c?.toLowerCase() === selectedCategory.toLowerCase());
            }
            return String(s.category || '').toLowerCase() === selectedCategory.toLowerCase();
        });
    }, [schemes, selectedCategory]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchSchemes(mode, query);
    };

    const handleModeChange = (nextMode) => {
        setMode(nextMode);
        setSelectedCategory('ALL');
        setQuery('');
        fetchSchemes(nextMode, '');
    };

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: '8px' }}>{t.badge}</span>
                <h2 className="page-title">{t.title}</h2>
                <p className="page-subtitle">{t.subtitle}</p>
            </div>

            <div className="card" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                        type="button"
                        className={`btn ${mode === 'all' && !query ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => handleModeChange('all')}
                    >
                        {t.allSchemes}
                    </button>
                    {user?.userId && (
                        <button
                            type="button"
                            className={`btn ${mode === 'eligible' && !query ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleModeChange('eligible')}
                        >
                            {t.eligibleForMe}
                        </button>
                    )}
                    <span className="badge" style={{ marginLeft: 'auto' }}>
                        {t.showingCount(visibleSchemes.length)}
                    </span>
                </div>

                {categoryOptions.length > 1 && (
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
                        {categoryOptions.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-ghost'}`}
                                style={{ padding: '4px 10px', fontSize: '12px' }}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat === 'ALL' ? t.allCategory : cat}
                            </button>
                        ))}
                    </div>
                )}

                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder={t.searchPlaceholder}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">{t.searchBtn}</button>
                </form>
            </div>

            {error && <div className="alert-error">{String(error)}</div>}

            {loading ? (
                <div className="card">{t.loadingSchemes}</div>
            ) : visibleSchemes.length === 0 ? (
                <div className="card">{t.noMatch}</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                    {visibleSchemes.map((scheme) => {
                        const title = scheme.name || scheme.shortTitle || t.schemeFallback(scheme.id);
                        const reasons = getEligibilityReasons(scheme, user, t);
                        const docs = getDocumentsList(scheme, t);
                        const applyInfo = getApplyLink(scheme);
                        const isExpanded = expandedId === scheme.id;
                        const cats = Array.isArray(scheme.category)
                            ? scheme.category
                            : scheme.category
                                ? [scheme.category]
                                : [];

                        return (
                            <article
                                key={scheme.id}
                                className="card"
                                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                                        <div>
                                            {scheme.level && (
                                                <span className="badge" style={{ marginRight: '6px', marginBottom: '4px' }}>
                                                    {scheme.level}
                                                </span>
                                            )}
                                            {cats.map((c) => (
                                                <span key={c} className="badge" style={{ marginRight: '4px', marginBottom: '4px' }}>
                                                    {c}
                                                </span>
                                            ))}
                                            {scheme.requiresBpl && (
                                                <span className="badge badge-warn" style={{ marginBottom: '4px' }}>
                                                    {t.bplRequired}
                                                </span>
                                            )}
                                        </div>
                                        {mode === 'eligible' && user?.userId && (
                                            <span className="badge">{t.eligibleBadge}</span>
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="card-title" style={{ marginBottom: '2px' }}>{title}</h3>
                                        {scheme.shortTitle && scheme.shortTitle !== title && (
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                {scheme.shortTitle}
                                            </div>
                                        )}
                                    </div>

                                    {scheme.benefitAmount && (
                                        <div
                                            style={{
                                                padding: '8px 12px',
                                                borderRadius: 'var(--radius-sm)',
                                                background: 'var(--bg-subtle)',
                                                fontSize: '13px',
                                            }}
                                        >
                                            <strong>{t.benefitLabel}</strong> {scheme.benefitAmount}
                                        </div>
                                    )}

                                    {scheme.description && (
                                        <p className="card-desc" style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>
                                            {scheme.description}
                                        </p>
                                    )}

                                    <div>
                                        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                                            {t.eligibilityCriteria}
                                        </div>
                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                            {reasons.map((item, idx) => (
                                                <span key={idx} className="badge badge-warn" style={{ fontSize: '11px' }}>
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <div
                                            style={{
                                                paddingTop: '10px',
                                                borderTop: '1px solid var(--border-card)',
                                                fontSize: '12px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '8px',
                                            }}
                                        >
                                            {scheme.eligibilityNotes && (
                                                <div>
                                                    <strong>{t.additionalNotes}</strong>
                                                    <div style={{ marginTop: '2px', color: 'var(--text-muted)' }}>
                                                        {scheme.eligibilityNotes}
                                                    </div>
                                                </div>
                                            )}
                                            <div>
                                                <strong>{t.documentsNeeded}</strong>
                                                <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                                                    {docs.map((doc, i) => (
                                                        <li key={i}>{doc}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '8px',
                                        paddingTop: '10px',
                                        borderTop: '1px solid var(--border-card)',
                                    }}
                                >
                                    <button
                                        type="button"
                                        className="btn btn-ghost"
                                        style={{ padding: '6px 10px', fontSize: '12px' }}
                                        onClick={() => setExpandedId(isExpanded ? null : scheme.id)}
                                    >
                                        {isExpanded ? t.hideDetails : t.docsAndDetails}
                                    </button>

                                    <a
                                        href={applyInfo.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-primary"
                                        style={{ padding: '6px 12px', fontSize: '12px', textDecoration: 'none' }}
                                    >
                                        {applyInfo.isOfficial ? t.applyNow : t.findPortal}
                                    </a>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}