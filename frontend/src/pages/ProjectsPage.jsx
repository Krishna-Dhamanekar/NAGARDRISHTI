import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';

const COPY = {
    en: {
        badge: 'Infrastructure Tracker',
        title: 'Municipal Projects',
        subtitle: 'Track active works, budgets, and locality updates across wards.',
        notAvailable: 'Not available',
        totalProjects: 'Total Projects',
        inProgress: 'In Progress',
        completed: 'Completed',
        delayed: 'Delayed',
        totalBudget: 'Total Budget',
        allProjects: 'All Projects',
        myAreaProjects: 'My Area Projects',
        reset: 'Reset',
        searchPlaceholder: 'Search projects by name, description, status, zone, or pincode...',
        pincodePlaceholder: 'Pincode',
        zonePlaceholder: 'Zone / Ward',
        filterLocality: 'Filter Locality',
        loadingProjects: 'Loading projects...',
        noProjects: 'No projects found.',
        projectFallback: (id) => `Project #${id}`,
        pincodeBadge: (val) => `Pincode: ${val}`,
        zoneBadge: (val) => `Zone: ${val}`,
        allocatedBadge: (val) => `Allocated: ${val}`,
        generatingInsight: 'Generating AI Insight...',
        hideInsight: 'Hide AI Insight',
        viewInsight: 'View AI Insight',
        generateInsight: '✨ Generate AI Insight',
        retry: 'Retry',
        aiPanelTitle: '✨ NagarDrishti AI Project Insight',
        aiPanelSubtitle: 'AI-generated analysis based on available project records.',
        metricsHeading: 'Financial & Progress Metrics',
        metricAllocated: 'Allocated Budget',
        metricAwarded: 'Awarded Contract Value',
        metricRatio: 'Contract Award Ratio',
        metricDiff: 'Allocation Difference',
        metricCompletion: 'Physical Completion',
        metricStatus: 'Project Status',
        analysisHeading: 'AI Analysis',
        disclaimer: 'Note: Awarded contract value is not actual expenditure. AI observations are informational and should be verified with official records.',
        regenerating: 'Regenerating...',
        regenerateInsight: 'Regenerate Insight',
        loadError: 'Failed to load projects.',
        areaError: 'Failed to load area projects.',
        filterError: 'Failed to filter projects.',
        invalidId: 'Invalid project ID.',
        incompleteAi: 'The AI service returned an incomplete response.',
        insightError: 'Unable to generate AI insight. Please try again.',
    },
    kn: {
        badge: 'ಮೂಲಸೌಕರ್ಯ ಟ್ರ್ಯಾಕರ್',
        title: 'ನಗರ ಕಾಮಗಾರಿಗಳು',
        subtitle: 'ವಾರ್ಡ್‌ಗಳಾದ್ಯಂತ ಚಾಲ್ತಿಯಲ್ಲಿರುವ ಕಾಮಗಾರಿಗಳು, ಬಜೆಟ್ ಮತ್ತು ಸ್ಥಳೀಯ ಮಾಹಿತಿಗಳನ್ನು ಗಮನಿಸಿ.',
        notAvailable: 'ಲಭ್ಯವಿಲ್ಲ',
        totalProjects: 'ಒಟ್ಟು ಕಾಮಗಾರಿಗಳು',
        inProgress: 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ',
        completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        delayed: 'ವಿಳಂಬವಾಗಿದೆ',
        totalBudget: 'ಒಟ್ಟು ಬಜೆಟ್',
        allProjects: 'ಎಲ್ಲಾ ಕಾಮಗಾರಿಗಳು',
        myAreaProjects: 'ನನ್ನ ಪ್ರದೇಶದ ಕಾಮಗಾರಿಗಳು',
        reset: 'ಮರುಹೊಂದಿಸಿ',
        searchPlaceholder: 'ಹೆಸರು, ವಿವರಣೆ, ಸ್ಥಿತಿ, ವಲಯ ಅಥವಾ ಪಿನ್‌ಕೋಡ್ ಮೂಲಕ ಕಾಮಗಾರಿಗಳನ್ನು ಹುಡುಕಿ...',
        pincodePlaceholder: 'ಪಿನ್‌ಕೋಡ್',
        zonePlaceholder: 'ವಲಯ / ವಾರ್ಡ್',
        filterLocality: 'ಪ್ರದೇಶವಾರು ಶೋಧಿಸಿ',
        loadingProjects: 'ಕಾಮಗಾರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
        noProjects: 'ಯಾವುದೇ ಕಾಮಗಾರಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
        projectFallback: (id) => `ಕಾಮಗಾರಿ #${id}`,
        pincodeBadge: (val) => `ಪಿನ್‌ಕೋಡ್: ${val}`,
        zoneBadge: (val) => `ವಲಯ: ${val}`,
        allocatedBadge: (val) => `ಹಂಚಿಕೆ: ${val}`,
        generatingInsight: 'AI ಒಳನೋಟ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
        hideInsight: 'AI ಒಳನೋಟ ಮರೆಮಾಡಿ',
        viewInsight: 'AI ಒಳನೋಟ ನೋಡಿ',
        generateInsight: '✨ AI ಒಳನೋಟ ಪಡೆಯಿರಿ',
        retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
        aiPanelTitle: '✨ ನಗರದೃಷ್ಟಿ AI ಕಾಮಗಾರಿ ಒಳನೋಟ',
        aiPanelSubtitle: 'ಲಭ್ಯವಿರುವ ಕಾಮಗಾರಿ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ AI ವಿಶ್ಲೇಷಣೆ.',
        metricsHeading: 'ಹಣಕಾಸು ಮತ್ತು ಪ್ರಗತಿ ಅಂಕಿಅಂಶಗಳು',
        metricAllocated: 'ಹಂಚಿಕೆಯಾದ ಬಜೆಟ್',
        metricAwarded: 'ನೀಡಲಾದ ಗುತ್ತಿಗೆ ಮೊತ್ತ',
        metricRatio: 'ಗುತ್ತಿಗೆ ಹಂಚಿಕೆ ಅನುಪಾತ',
        metricDiff: 'ಹಂಚಿಕೆ ವ್ಯತ್ಯಾಸ',
        metricCompletion: 'ಭೌತಿಕ ಪೂರ್ಣತೆ',
        metricStatus: 'ಕಾಮಗಾರಿ ಸ್ಥಿತಿ',
        analysisHeading: 'AI ವಿಶ್ಲೇಷಣೆ',
        disclaimer: 'ಗಮನಿಸಿ: ನೀಡಲಾದ ಗುತ್ತಿಗೆ ಮೊತ್ತವು ನೈಜ ವೆಚ್ಚವಲ್ಲ. AI ಮಾಹಿತಿಯನ್ನು ಅಧಿಕೃತ ದಾಖಲೆಗಳೊಂದಿಗೆ ದೃಢೀಕರಿಸಬೇಕು.',
        regenerating: 'ಮತ್ತೆ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
        regenerateInsight: 'ಒಳನೋಟವನ್ನು ಮತ್ತೆ ಸಿದ್ಧಪಡಿಸಿ',
        loadError: 'ಕಾಮಗಾರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        areaError: 'ಪ್ರದೇಶದ ಕಾಮಗಾರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        filterError: 'ಕಾಮಗಾರಿಗಳನ್ನು ಶೋಧಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        invalidId: 'ಅಮಾನ್ಯ ಕಾಮಗಾರಿ ID.',
        incompleteAi: 'AI ಸೇವೆಯಿಂದ ಅಪೂರ್ಣ ಪ್ರತಿಕ್ರಿಯೆ ಬಂದಿದೆ.',
        insightError: 'AI ಒಳನೋಟ ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    },
};

export default function ProjectsPage() {
    const user = getStoredUser();
    const { lang } = useLanguage();
    const t = COPY[lang] || COPY.en;

    // Project states
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState(null);
    const [keyword, setKeyword] = useState('');
    const [pincode, setPincode] = useState('');
    const [zone, setZone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // AI Insight states
    const [insights, setInsights] = useState({});
    const [insightLoading, setInsightLoading] = useState({});
    const [insightErrors, setInsightErrors] = useState({});
    const [expandedInsight, setExpandedInsight] = useState(null);

    // Format currency
    const formatCurrency = (value) => {
        if (value == null || Number.isNaN(Number(value))) {
            return t.notAvailable;
        }

        return `₹${Number(value).toLocaleString('en-IN', {
            maximumFractionDigits: 2,
        })}`;
    };

    // Load project statistics
    const loadStats = async (pin = '', zn = '') => {
        try {
            const params = {};

            if (pin.trim()) params.pincode = pin.trim();
            if (zn.trim()) params.zone = zn.trim();

            const res = await api.get('/projects/stats', { params });
            setStats(res.data);
        } catch (err) {
            console.error('Failed to load project statistics:', err);
        }
    };

    // Fetch all projects
    const fetchAllProjects = async () => {
        setLoading(true);
        setError('');

        try {
            const res = await api.get('/projects');

            setProjects(Array.isArray(res.data) ? res.data : []);

            await loadStats('', '');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                t.loadError
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch projects from citizen's area
    const fetchMyArea = async () => {
        if (!user?.userId) return;

        setLoading(true);
        setError('');

        try {
            const res = await api.get(
                `/projects/myarea/${encodeURIComponent(user.userId)}`
            );

            const list = Array.isArray(res.data) ? res.data : [];

            setProjects(list);

            const pin = user.pincode || '';
            const zn = user.zone || '';

            setPincode(pin);
            setZone(zn);

            await loadStats(pin, zn);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                t.areaError
            );
        } finally {
            setLoading(false);
        }
    };

    // Filter projects by locality
    const handleLocalityFilter = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const cleanPin = pincode.trim();
            const cleanZone = zone.trim();

            const res = await api.get('/projects/locality', {
                params: {
                    pincode: cleanPin,
                    zone: cleanZone,
                },
            });

            setProjects(Array.isArray(res.data) ? res.data : []);

            await loadStats(cleanPin, cleanZone);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                t.filterError
            );
        } finally {
            setLoading(false);
        }
    };

    // Reset filters
    const handleReset = () => {
        setKeyword('');
        setPincode('');
        setZone('');

        fetchAllProjects();
    };

    // Generate AI Project Insight using Gemini
    const generateInsight = async (projectId) => {
        if (!projectId) {
            setInsightErrors((prev) => ({
                ...prev,
                [projectId]: t.invalidId,
            }));

            return;
        }

        setInsightLoading((prev) => ({
            ...prev,
            [projectId]: true,
        }));

        setInsightErrors((prev) => ({
            ...prev,
            [projectId]: '',
        }));

        setExpandedInsight(projectId);

        try {
            const res = await api.post(
                `/projects/${encodeURIComponent(projectId)}/insight`
            );

            const data = res.data;

            if (!data || !data.metrics || !data.insight) {
                throw new Error(t.incompleteAi);
            }

            setInsights((prev) => ({
                ...prev,
                [projectId]: data,
            }));

        } catch (err) {
            console.error('AI Insight generation failed:', err);

            const responseData = err.response?.data;

            const message =
                typeof responseData === 'string'
                    ? responseData
                    : responseData?.message ||
                    responseData?.error ||
                    err.message ||
                    t.insightError;

            setInsightErrors((prev) => ({
                ...prev,
                [projectId]: message,
            }));

        } finally {
            setInsightLoading((prev) => ({
                ...prev,
                [projectId]: false,
            }));
        }
    };

    // Load projects on page mount
    useEffect(() => {
        fetchAllProjects();
    }, []);

    // Search projects
    const visibleProjects = useMemo(() => {
        const q = keyword.trim().toLowerCase();

        if (!q) return projects;

        return projects.filter((project) =>
            [
                project.name,
                project.title,
                project.description,
                project.zone,
                project.pincode,
                project.status,
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(q)
                )
        );
    }, [projects, keyword]);

    return (
        <main className="page-shell">

            {/* Page Header */}
            <div className="page-header">
                <span
                    className="badge"
                    style={{ marginBottom: '8px' }}
                >
                    {t.badge}
                </span>

                <h2 className="page-title">
                    {t.title}
                </h2>

                <p className="page-subtitle">
                    {t.subtitle}
                </p>
            </div>

            {/* Project Statistics */}
            {stats && (
                <section className="stats-grid">

                    <div className="stat-card">
                        <div className="stat-label">
                            {t.totalProjects}
                        </div>
                        <div className="stat-value">
                            {stats.totalProjects ?? 0}
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-label">
                            {t.inProgress}
                        </div>
                        <div className="stat-value">
                            {stats.inProgressProjects ?? 0}
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-label">
                            {t.completed}
                        </div>
                        <div className="stat-value">
                            {stats.completedProjects ?? 0}
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-label">
                            {t.delayed}
                        </div>
                        <div className="stat-value">
                            {stats.delayedProjects ?? 0}
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-label">
                            {t.totalBudget}
                        </div>
                        <div className="stat-value">
                            {formatCurrency(stats.totalBudgetAllocated)}
                        </div>
                    </div>

                </section>
            )}

            {/* Search and Filters */}
            <div
                className="card"
                style={{ marginBottom: '20px' }}
            >
                <div
                    style={{
                        display: 'flex',
                        gap: '8px',
                        marginBottom: '12px',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={fetchAllProjects}
                    >
                        {t.allProjects}
                    </button>

                    {user?.userId && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={fetchMyArea}
                        >
                            {t.myAreaProjects}
                        </button>
                    )}

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={handleReset}
                    >
                        {t.reset}
                    </button>
                </div>

                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder={t.searchPlaceholder}
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>

                <form
                    onSubmit={handleLocalityFilter}
                    style={{
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap',
                    }}
                >
                    <input
                        type="text"
                        className="input"
                        style={{ flex: '1 1 160px' }}
                        placeholder={t.pincodePlaceholder}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                    />

                    <input
                        type="text"
                        className="input"
                        style={{ flex: '1 1 180px' }}
                        placeholder={t.zonePlaceholder}
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                    />

                    <button
                        type="submit"
                        className="btn btn-primary"
                    >
                        {t.filterLocality}
                    </button>
                </form>
            </div>

            {/* General Error */}
            {error && (
                <div className="alert-error">
                    {String(error)}
                </div>
            )}

            {/* Project List */}
            {loading ? (
                <div className="card">
                    {t.loadingProjects}
                </div>
            ) : visibleProjects.length === 0 ? (
                <div className="card">
                    {t.noProjects}
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '12px' }}>

                    {visibleProjects.map((project) => {
                        const projectId = project.id;

                        const insight = insights[projectId];
                        const isGenerating = !!insightLoading[projectId];
                        const isExpanded = expandedInsight === projectId;

                        return (
                            <article
                                key={projectId}
                                className="card"
                            >

                                {/* Project Information */}
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        gap: '12px',
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    <h3 className="card-title">
                                        {project.name ||
                                            project.title ||
                                            t.projectFallback(projectId)}
                                    </h3>

                                    {project.status && (
                                        <span className="badge badge-success">
                                            {project.status}
                                        </span>
                                    )}
                                </div>

                                {project.description && (
                                    <p className="card-desc">
                                        {project.description}
                                    </p>
                                )}

                                {/* Project Details */}
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: '10px',
                                        flexWrap: 'wrap',
                                        marginBottom: '16px',
                                    }}
                                >
                                    {project.pincode && (
                                        <span className="badge badge-warn">
                                            {t.pincodeBadge(project.pincode)}
                                        </span>
                                    )}

                                    {project.zone && (
                                        <span className="badge badge-warn">
                                            {t.zoneBadge(project.zone)}
                                        </span>
                                    )}

                                    {project.budgetAllocated != null && (
                                        <span className="badge">
                                            {t.allocatedBadge(formatCurrency(project.budgetAllocated))}
                                        </span>
                                    )}
                                </div>

                                {/* AI Insight Button */}
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={isGenerating}
                                    onClick={() => {
                                        if (insight && isExpanded) {
                                            setExpandedInsight(null);
                                        } else if (insight) {
                                            setExpandedInsight(projectId);
                                        } else {
                                            generateInsight(projectId);
                                        }
                                    }}
                                >
                                    {isGenerating
                                        ? t.generatingInsight
                                        : insight && isExpanded
                                            ? t.hideInsight
                                            : insight
                                                ? t.viewInsight
                                                : t.generateInsight}
                                </button>

                                {/* AI Error */}
                                {insightErrors[projectId] && (
                                    <div
                                        className="alert-error"
                                        style={{ marginTop: '12px' }}
                                    >
                                        {insightErrors[projectId]}

                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            style={{ marginLeft: '10px' }}
                                            disabled={isGenerating}
                                            onClick={() => generateInsight(projectId)}
                                        >
                                            {t.retry}
                                        </button>
                                    </div>
                                )}

                                {/* AI Insight Panel */}
                                {isExpanded && insight && (
                                    <section
                                        className="card"
                                        style={{
                                            marginTop: '18px',
                                            background: '#f0f8ff',
                                            border: '1px solid #cce5f5',
                                        }}
                                    >

                                        <h3
                                            style={{
                                                color: '#0876a8',
                                                marginBottom: '16px',
                                            }}
                                        >
                                            {t.aiPanelTitle}
                                        </h3>

                                        <p
                                            style={{
                                                color: '#52677a',
                                                fontSize: '13px',
                                                marginBottom: '16px',
                                            }}
                                        >
                                            {t.aiPanelSubtitle}
                                        </p>

                                        {/* Financial Metrics */}
                                        <h4 style={{ marginBottom: '12px' }}>
                                            {t.metricsHeading}
                                        </h4>

                                        <div
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                                                gap: '10px',
                                                marginBottom: '20px',
                                            }}
                                        >
                                            {[
                                                {
                                                    label: t.metricAllocated,
                                                    value: formatCurrency(
                                                        insight.metrics?.budgetAllocated
                                                    ),
                                                },
                                                {
                                                    label: t.metricAwarded,
                                                    value: formatCurrency(
                                                        insight.metrics?.awardedValue
                                                    ),
                                                },
                                                {
                                                    label: t.metricRatio,
                                                    value:
                                                        insight.metrics?.budgetUtilizationPercentage == null
                                                            ? t.notAvailable
                                                            : `${Number(
                                                                insight.metrics.budgetUtilizationPercentage
                                                            ).toFixed(2)}%`,
                                                },
                                                {
                                                    label: t.metricDiff,
                                                    value: formatCurrency(
                                                        insight.metrics?.budgetDifference
                                                    ),
                                                },
                                                {
                                                    label: t.metricCompletion,
                                                    value:
                                                        insight.metrics?.physicalCompletionPercentage == null
                                                            ? t.notAvailable
                                                            : `${insight.metrics.physicalCompletionPercentage}%`,
                                                },
                                                {
                                                    label: t.metricStatus,
                                                    value:
                                                        insight.metrics?.projectStatus ||
                                                        t.notAvailable,
                                                },
                                            ].map((metric) => (
                                                <div
                                                    key={metric.label}
                                                    style={{
                                                        background: '#ffffff',
                                                        padding: '14px',
                                                        borderRadius: '10px',
                                                        border: '1px solid #dceaf3',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            fontSize: '12px',
                                                            color: '#64748b',
                                                            marginBottom: '6px',
                                                        }}
                                                    >
                                                        {metric.label}
                                                    </div>

                                                    <strong
                                                        style={{
                                                            color: '#075985',
                                                            fontSize: '15px',
                                                        }}
                                                    >
                                                        {metric.value}
                                                    </strong>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Gemini Analysis */}
                                        <h4 style={{ marginBottom: '10px' }}>
                                            {t.analysisHeading}
                                        </h4>

                                        <div
                                            style={{
                                                background: '#ffffff',
                                                padding: '18px',
                                                borderRadius: '10px',
                                                lineHeight: '1.8',
                                                overflowWrap: 'anywhere',
                                                color: '#334155',
                                            }}
                                        >
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                            >
                                                {insight.insight}
                                            </ReactMarkdown>
                                        </div>

                                        <p
                                            style={{
                                                marginTop: '14px',
                                                fontSize: '12px',
                                                color: '#64748b',
                                            }}
                                        >
                                            {t.disclaimer}
                                        </p>

                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            style={{ marginTop: '12px' }}
                                            disabled={isGenerating}
                                            onClick={() => generateInsight(projectId)}
                                        >
                                            {isGenerating
                                                ? t.regenerating
                                                : t.regenerateInsight}
                                        </button>

                                    </section>
                                )}

                            </article>
                        );
                    })}

                </div>
            )}

        </main>
    );
}