import { useState, useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';
import {
    BENGALURU_CENTER,
    BENGALURU_BOUNDS,
    resolveProjectCoordinates,
    getProjectSymbolMeta,
} from '../utils/bengaluruMapHelper';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const COPY = {
    en: {
        dbBadge: (count) => `Database Projects (${count})`,
        title: 'Bengaluru Projects Map & Insights',
        subtitle: 'Visualize database projects on the Bengaluru map with category symbols, inspect AI insights, submit feedback, and file complaints.',
        centerMap: 'Center Bengaluru Map',
        refreshDb: 'Refresh DB',
        legendTitle: 'Symbols Legend:',
        legendConstruction: '🏗️ Construction / Infra',
        legendRoad: '🛣️ Road / Flyover',
        legendTransit: '🚇 Transit / Metro',
        legendWater: '💧 Water / SWD',
        legendPark: '🌳 Park / Environment',
        allProjects: 'All Projects',
        searchPlaceholder: 'Search project, area, or agency...',
        loadingDb: 'Loading projects from database...',
        noDbProjects: 'No projects found in your database table. Check GET /projects or your DataSeeder.',
        mappedVia: (label) => `Mapped via: ${label}`,
        fileComplaintBtn: '⚠️ File Complaint',
        progressLabel: (pct) => `Progress: ${pct}%`,
        startLabel: (val) => `Start: ${val || '—'}`,
        targetLabel: (val) => `Target: ${val || '—'}`,
        aiInsightsHeading: '🤖 AI Project Insights',
        analyzingData: 'Analyzing project data...',
        directFeedbackHeading: '💬 Give Direct Feedback on this Project',
        feedbackRecorded: 'Feedback recorded!',
        ratingLabel: 'Rating:',
        feedbackPlaceholder: 'Share your progress feedback, site observations, or impact notes...',
        submitFeedback: 'Submit Feedback',
        recentFeedback: 'Recent Feedback:',
        fileComplaintFormTitle: (title) => `File Complaint — ${title}`,
        complaintSaved: 'Complaint recorded in database.',
        complaintError: 'Could not post complaint to backend.',
        catDelay: 'Work Delay',
        catTraffic: 'Traffic / Diversion Issue',
        catHazard: 'Safety / Site Hazard',
        catQuality: 'Work Quality / Drainage Issue',
        complaintSummaryPlaceholder: 'Complaint summary title',
        complaintDescPlaceholder: 'Describe the issue observed at this work site...',
        submitting: 'Submitting...',
        submitComplaint: 'Submit Complaint',
        linkedComplaints: (count) => `Linked Complaints (${count})`,
        noLinkedComplaints: 'No complaints match this project or area yet.',
        complaintFallback: 'Complaint',
        dbProjectsSection: (count) => `Database Projects (${count})`,
        completeSuffix: 'Complete',
        defaultAgency: 'BBMP',
        defaultCategory: 'Infrastructure',
        defaultStatus: 'In Progress',
        defaultArea: 'Bengaluru',
        defaultCitizen: 'Citizen',
        projectFallbackTitle: (idx) => `Project #${idx + 1}`,
        insightDelayed: (status, progress, area) =>
            `Status flagged as "${status}" at ${progress}% progress. Priority execution review recommended for ${area || 'Bengaluru'}.`,
        insightNearDone: (progress) =>
            `${progress}% progress, this project is in its final phase and approaching commissioning.`,
        insightActive: (progress, agency) =>
            `Execution is progressing at ${progress}% under ${agency || 'BBMP'}.`,
        insightBudget: (budget, category, area) =>
            `Total capital allocation is ₹${budget.toLocaleString()} Cr for ${category || 'Infrastructure'} in ${area || 'Bengaluru'}.`,
        insightComplaints: (count) =>
            `${count} citizen complaint(s) recorded in database match this project or area.`,
        insightNoComplaints: (title, area) =>
            `No citizen complaints currently logged for ${title} or ${area || 'this ward'}.`,
    },
    kn: {
        dbBadge: (count) => `ಡೇಟಾಬೇಸ್ ಕಾಮಗಾರಿಗಳು (${count})`,
        title: 'ಬೆಂಗಳೂರು ಕಾಮಗಾರಿಗಳ ನಕ್ಷೆ ಮತ್ತು ಒಳನೋಟಗಳು',
        subtitle: 'ವರ್ಗದ ಚಿಹ್ನೆಗಳೊಂದಿಗೆ ಬೆಂಗಳೂರು ನಕ್ಷೆಯಲ್ಲಿ ಕಾಮಗಾರಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ, AI ಒಳನೋಟ ಪರಿಶೀಲಿಸಿ, ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ ಮತ್ತು ದೂರು ಸಲ್ಲಿಸಿ.',
        centerMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆಯನ್ನು ಕೇಂದ್ರೀಕರಿಸಿ',
        refreshDb: 'ಡೇಟಾಬೇಸ್ ರಿಫ್ರೆಶ್ ಮಾಡಿ',
        legendTitle: 'ಚಿಹ್ನೆಗಳ ವಿವರ:',
        legendConstruction: '🏗️ ನಿರ್ಮಾಣ / ಮೂಲಸೌಕರ್ಯ',
        legendRoad: '🛣️ ರಸ್ತೆ / ಮೇಲ್ಸೇತುವೆ',
        legendTransit: '🚇 ಸಾರಿಗೆ / ಮೆಟ್ರೋ',
        legendWater: '💧 ನೀರು / ರಾಜಕಾಲುವೆ',
        legendPark: '🌳 ಉದ್ಯಾನ / ಪರಿಸರ',
        allProjects: 'ಎಲ್ಲಾ ಕಾಮಗಾರಿಗಳು',
        searchPlaceholder: 'ಕಾಮಗಾರಿ, ಪ್ರದೇಶ ಅಥವಾ ಸಂಸ್ಥೆಯನ್ನು ಹುಡುಕಿ...',
        loadingDb: 'ಡೇಟಾಬೇಸ್‌ನಿಂದ ಕಾಮಗಾರಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
        noDbProjects: 'ನಿಮ್ಮ ಡೇಟಾಬೇಸ್ ಟೇಬಲ್‌ನಲ್ಲಿ ಕಾಮಗಾರಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ. GET /projects ಅಥವಾ DataSeeder ಪರಿಶೀಲಿಸಿ.',
        mappedVia: (label) => `ಗುರುತಿಸಲಾದ ಸ್ಥಳ: ${label}`,
        fileComplaintBtn: '⚠️ ದೂರು ಸಲ್ಲಿಸಿ',
        progressLabel: (pct) => `ಪ್ರಗತಿ: ${pct}%`,
        startLabel: (val) => `ಆರಂಭ: ${val || '—'}`,
        targetLabel: (val) => `ಗುರಿ: ${val || '—'}`,
        aiInsightsHeading: '🤖 AI ಕಾಮಗಾರಿ ಒಳನೋಟಗಳು',
        analyzingData: 'ಕಾಮಗಾರಿ ಮಾಹಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
        directFeedbackHeading: '💬 ಈ ಕಾಮಗಾರಿಯ ಕುರಿತು ನೇರ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ',
        feedbackRecorded: 'ಪ್ರತಿಕ್ರಿಯೆ ದಾಖಲಾಗಿದೆ!',
        ratingLabel: 'ರೇಟಿಂಗ್:',
        feedbackPlaceholder: 'ಕಾಮಗಾರಿ ಪ್ರಗತಿ, ಸ್ಥಳದ ಗಮನಿಕೆ ಅಥವಾ ಪರಿಣಾಮದ ಕುರಿತು ಪ್ರತಿಕ್ರಿಯೆ ಬರೆಯಿರಿ...',
        submitFeedback: 'ಪ್ರತಿಕ್ರಿಯೆ ಸಲ್ಲಿಸಿ',
        recentFeedback: 'ಇತ್ತೀಚಿನ ಪ್ರತಿಕ್ರಿಯೆಗಳು:',
        fileComplaintFormTitle: (title) => `ದೂರು ಸಲ್ಲಿಸಿ — ${title}`,
        complaintSaved: 'ದೂರು ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ದಾಖಲಾಗಿದೆ.',
        complaintError: 'ದೂರನ್ನು ಬ್ಯಾಕೆಂಡ್‌ಗೆ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
        catDelay: 'ಕಾಮಗಾರಿ ವಿಳಂಬ',
        catTraffic: 'ಸಂಚಾರ / ಬದಲಿ ಮಾರ್ಗ ಸಮಸ್ಯೆ',
        catHazard: 'ಸುರಕ್ಷತೆ / ಸ್ಥಳದ ಅಪಾಯ',
        catQuality: 'ಕಾಮಗಾರಿ ಗುಣಮಟ್ಟ / ಒಳಚರಂಡಿ ಸಮಸ್ಯೆ',
        complaintSummaryPlaceholder: 'ದೂರಿನ ಸಾರಾಂಶ ಶೀರ್ಷಿಕೆ',
        complaintDescPlaceholder: 'ಈ ಕಾಮಗಾರಿ ಸ್ಥಳದಲ್ಲಿ ಕಂಡುಬಂದ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ...',
        submitting: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
        submitComplaint: 'ದೂರು ಸಲ್ಲಿಸಿ',
        linkedComplaints: (count) => `ಸಂಬಂಧಿತ ದೂರುಗಳು (${count})`,
        noLinkedComplaints: 'ಈ ಕಾಮಗಾರಿ ಅಥವಾ ಪ್ರದೇಶಕ್ಕೆ ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ.',
        complaintFallback: 'ದೂರು',
        dbProjectsSection: (count) => `ಡೇಟಾಬೇಸ್ ಕಾಮಗಾರಿಗಳು (${count})`,
        completeSuffix: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        defaultAgency: 'ಬಿಬಿಎಂಪಿ',
        defaultCategory: 'ಮೂಲಸೌಕರ್ಯ',
        defaultStatus: 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ',
        defaultArea: 'ಬೆಂಗಳೂರು',
        defaultCitizen: 'ನಾಗರಿಕ',
        projectFallbackTitle: (idx) => `ಕಾಮಗಾರಿ #${idx + 1}`,
        insightDelayed: (status, progress, area) =>
            `ಸ್ಥಿತಿಯನ್ನು "${status}" ಎಂದು ${progress}% ಪ್ರಗತಿಯಲ್ಲಿ ಗುರುತಿಸಲಾಗಿದೆ. ${area || 'ಬೆಂಗಳೂರು'} ಕಾಮಗಾರಿಗೆ ಆದ್ಯತೆಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.`,
        insightNearDone: (progress) =>
            `${progress}% ಪ್ರಗತಿಯೊಂದಿಗೆ ಈ ಕಾಮಗಾರಿ ಅಂತಿಮ ಹಂತದಲ್ಲಿದೆ ಮತ್ತು ಪೂರ್ಣಗೊಳ್ಳುವ ಹಂತದಲ್ಲಿದೆ.`,
        insightActive: (progress, agency) =>
            `${agency || 'ಬಿಬಿಎಂಪಿ'} ಅಡಿಯಲ್ಲಿ ಕಾಮಗಾರಿ ${progress}% ಪ್ರಗತಿಯಲ್ಲಿದೆ.`,
        insightBudget: (budget, category, area) =>
            `${area || 'ಬೆಂಗಳೂರು'} ನಲ್ಲಿ ${category || 'ಮೂಲಸೌಕರ್ಯ'} ಕಾಮಗಾರಿಗೆ ಒಟ್ಟು ಬಂಡವಾಳ ಹಂಚಿಕೆ ₹${budget.toLocaleString()} ಕೋಟಿ.`,
        insightComplaints: (count) =>
            `ಈ ಕಾಮಗಾರಿ ಅಥವಾ ಪ್ರದೇಶಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ${count} ನಾಗರಿಕ ದೂರು(ಗಳು) ದಾಖಲಾಗಿವೆ.`,
        insightNoComplaints: (title, area) =>
            `${title} ಅಥವಾ ${area || 'ಈ ವಾರ್ಡ್'} ಕುರಿತು ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ನಾಗರಿಕ ದೂರುಗಳು ದಾಖಲಾಗಿಲ್ಲ.`,
    },
};

const createSymbolDivIcon = (symbol, color, isSelected) => {
    const size = isSelected ? 34 : 26;
    const border = isSelected ? '3px solid #ffffff' : '2px solid #ffffff';
    const transform = isSelected ? 'scale(1.15)' : 'scale(1)';
    const shadow = isSelected ? '0 4px 12px rgba(0,0,0,0.5)' : '0 2px 6px rgba(0,0,0,0.3)';

    return new L.DivIcon({
        className: 'project-symbol-pin',
        html: `
            <div style="
                background-color: ${color};
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                border: ${border};
                box-shadow: ${shadow};
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: ${isSelected ? '16px' : '12px'};
                transform: ${transform};
                transition: transform 0.2s ease;
                cursor: pointer;
            ">
                ${symbol}
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
};

function MapFocusController({ center }) {
    const map = useMap();
    useEffect(() => {
        if (!map || !Array.isArray(center) || center.length < 2) return;
        const lat = Number(center[0]);
        const lng = Number(center[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        // @ts-ignore
        if (typeof map.flyTo === 'function') {
            // @ts-ignore
            map.flyTo([lat, lng], 13, { duration: 1.0 });
        }
    }, [center, map]);
    return null;
}

function ProjectMarker({ project, isSelected, onSelect, completeSuffix, defaultArea }) {
    const coords = project.coords;
    const meta = project.symbolMeta || getProjectSymbolMeta(project);

    const icon = useMemo(() => {
        return createSymbolDivIcon(meta.symbol, meta.color, isSelected);
    }, [meta.symbol, meta.color, isSelected]);

    const eventHandlers = useMemo(
        () => ({
            // @ts-ignore
            click: () => onSelect(project),
        }),
        [onSelect, project]
    );

    if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return null;

    return (
        // @ts-ignore
        <Marker position={coords} icon={icon} eventHandlers={eventHandlers}>
            <Popup>
                <div style={{ minWidth: 170 }}>
                    <div style={{ fontSize: 11, color: meta.color, fontWeight: 'bold' }}>
                        {meta.symbol} {meta.label}
                    </div>
                    <strong style={{ fontSize: 13, display: 'block', marginTop: 2 }}>
                        #{project.id} · {project.title}
                    </strong>
                    <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
                        📍 {project.area || defaultArea} · {project.progressPercentage ?? 0}% {completeSuffix}
                    </div>
                    <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                        {project.matchedLabel}
                    </div>
                </div>
            </Popup>
        </Marker>
    );
}

function generateProjectInsights(project, relatedComplaints, t) {
    if (!project) return [];

    const progress = Number(project.progressPercentage) || 0;
    const budget = Number(project.budgetInCrores) || 0;
    const statusLower = (project.status || '').toLowerCase();
    const insights = [];

    if (statusLower.includes('delay') || statusLower.includes('hold') || statusLower.includes('stall')) {
        insights.push(t.insightDelayed(project.status, progress, project.area));
    } else if (progress >= 85) {
        insights.push(t.insightNearDone(progress));
    } else {
        insights.push(t.insightActive(progress, project.agency));
    }

    if (budget > 0) {
        insights.push(t.insightBudget(budget, project.category, project.area));
    }

    if (project.impactAnalysis) {
        insights.push(project.impactAnalysis);
    }

    if (relatedComplaints.length > 0) {
        insights.push(t.insightComplaints(relatedComplaints.length));
    } else {
        insights.push(t.insightNoComplaints(project.title, project.area));
    }

    return insights;
}

export default function ProjectsPage() {
    const user = getStoredUser();
    const { lang } = useLanguage();
    const t = COPY[lang] || COPY.en;

    const [projects, setProjects] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [feedbackByProject, setFeedbackByProject] = useState({});
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProject, setSelectedProject] = useState(null);
    const [mapCenter, setMapCenter] = useState([BENGALURU_CENTER[0], BENGALURU_CENTER[1]]);
    const [loading, setLoading] = useState(true);

    const [aiInsights, setAiInsights] = useState([]);
    const [loadingInsights, setLoadingInsights] = useState(false);

    const [feedbackRating, setFeedbackRating] = useState(5);
    const [feedbackComment, setFeedbackComment] = useState('');
    const [feedbackSuccess, setFeedbackSuccess] = useState(false);

    const [complaintOpen, setComplaintOpen] = useState(false);
    const [complaintCategory, setComplaintCategory] = useState('Delay Report');
    const [complaintTitle, setComplaintTitle] = useState('');
    const [complaintDescription, setComplaintDescription] = useState('');
    const [submittingComplaint, setSubmittingComplaint] = useState(false);
    const [complaintStatus, setComplaintStatus] = useState({ type: '', text: '' });

    const normalizeDbProject = useCallback((raw, index) => {
        const progressVal = raw?.progressPercentage ?? raw?.progress ?? raw?.completionPercentage ?? 0;
        const budgetVal = raw?.budgetInCrores ?? raw?.budget ?? raw?.estimatedBudget ?? 0;
        const resolvedId = raw?.id ?? raw?.projectId ?? raw?.project_id ?? index + 1;
        const rawTitle = raw?.title ?? raw?.name ?? t.projectFallbackTitle(index);

        const baseProject = {
            ...raw,
            id: resolvedId,
            title: String(rawTitle),
            description: raw?.description ?? raw?.summary ?? '',
            agency: raw?.agency ?? raw?.department ?? raw?.implementingAgency ?? t.defaultAgency,
            category: raw?.category ?? raw?.sector ?? t.defaultCategory,
            status: raw?.status ?? t.defaultStatus,
            area: raw?.area ?? raw?.location ?? raw?.ward ?? t.defaultArea,
            pincode: raw?.pincode ?? '',
            budgetInCrores: Number(budgetVal) || 0,
            progressPercentage: Math.min(100, Math.max(0, Number(progressVal) || 0)),
            startDate: raw?.startDate ?? raw?.startedAt ?? '',
            targetCompletionDate: raw?.targetCompletionDate ?? raw?.expectedCompletion ?? '',
            impactAnalysis: raw?.impactAnalysis ?? raw?.impact ?? '',
        };

        const resolved = resolveProjectCoordinates(baseProject, index);
        const symbolMeta = getProjectSymbolMeta(baseProject);

        return {
            ...baseProject,
            coords: resolved.coords,
            matchedLabel: resolved.matchedLabel,
            symbolMeta,
        };
    }, [t]);

    const focusOnProject = useCallback((project) => {
        setSelectedProject(project);
        setFeedbackSuccess(false);
        setComplaintStatus({ type: '', text: '' });
        if (project?.coords) {
            setMapCenter(project.coords);
        }
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [projectsRes, feedbackRes] = await Promise.allSettled([
                api.get('/projects'),
                api.get('/feedback/admin/all'),
            ]);

            if (projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data)) {
                const normalized = projectsRes.value.data.map(normalizeDbProject);
                setProjects(normalized);
                if (normalized.length > 0) {
                    setSelectedProject(normalized[0]);
                    if (normalized[0].coords) {
                        setMapCenter(normalized[0].coords);
                    }
                }
            } else {
                setProjects([]);
                setSelectedProject(null);
            }

            if (feedbackRes.status === 'fulfilled' && Array.isArray(feedbackRes.value.data)) {
                const complaintItems = feedbackRes.value.data.filter(
                    (item) => String(item?.type || '').toUpperCase() === 'COMPLAINT'
                );
                setComplaints(complaintItems);
            } else {
                setComplaints([]);
            }
        } finally {
            setLoading(false);
        }
    }, [normalizeDbProject]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const categories = useMemo(() => {
        const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
        return ['All', ...cats];
    }, [projects]);

    const filteredProjects = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return projects.filter((p) => {
            const matchesCat =
                selectedCategory === 'All' ||
                p.category?.toLowerCase() === selectedCategory.toLowerCase();
            if (!matchesCat) return false;
            if (!q) return true;
            return (
                String(p.id).toLowerCase().includes(q) ||
                p.title?.toLowerCase().includes(q) ||
                p.area?.toLowerCase().includes(q) ||
                p.agency?.toLowerCase().includes(q) ||
                p.status?.toLowerCase().includes(q)
            );
        });
    }, [projects, selectedCategory, searchQuery]);

    const getRelatedComplaints = useCallback(
        (project) => {
            if (!project) return [];
            const projectIdStr = String(project.id ?? '');
            const titleLower = (project.title || '').toLowerCase();
            const areaLower = (project.area || '').toLowerCase();

            return complaints.filter((c) => {
                if (projectIdStr && String(c.relatedId ?? '') === projectIdStr) {
                    return true;
                }
                const hay = `${c.relatedName || ''} ${c.complaintCategory || ''} ${c.description || ''}`.toLowerCase();
                if (titleLower && hay.includes(titleLower)) return true;
                if (areaLower && hay.includes(areaLower)) return true;
                return false;
            });
        },
        [complaints]
    );

    const selectedRelatedComplaints = useMemo(
        () => getRelatedComplaints(selectedProject),
        [getRelatedComplaints, selectedProject]
    );

    useEffect(() => {
        if (!selectedProject?.id) {
            setAiInsights([]);
            return;
        }

        let cancelled = false;
        setLoadingInsights(true);
        setAiInsights(generateProjectInsights(selectedProject, selectedRelatedComplaints, t));

        api.get(`/projects/${selectedProject.id}/insights`)
            .then((res) => {
                if (cancelled) return;
                const list = res?.data?.insights;
                if (Array.isArray(list) && list.length > 0) {
                    setAiInsights(list);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) setLoadingInsights(false);
            });

        return () => {
            cancelled = true;
        };
    }, [selectedProject, selectedRelatedComplaints, t]);

    const currentProjectFeedback = selectedProject
        ? feedbackByProject[String(selectedProject.id)] || []
        : [];

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProject || !feedbackComment.trim()) return;

        const entry = {
            id: Date.now(),
            author: user?.fullName || t.defaultCitizen,
            rating: feedbackRating,
            comment: feedbackComment.trim(),
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        try {
            await api.post('/feedback', {
                userId: user?.userId ?? null,
                type: 'PROJECT',
                relatedId: String(selectedProject.id),
                relatedName: selectedProject.title,
                complaintCategory: `Rating: ${entry.rating}/5`,
                description: entry.comment,
                schemeReceived: false,
                amountReceived: null,
            });
        } catch {
            // Keep UI instant if backend feedback post fails
        }

        const key = String(selectedProject.id);
        setFeedbackByProject((prev) => ({
            ...prev,
            [key]: [entry, ...(prev[key] || [])],
        }));
        setFeedbackComment('');
        setFeedbackSuccess(true);
        setTimeout(() => setFeedbackSuccess(false), 3000);
    };

    const handleComplaintSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProject || !complaintDescription.trim()) return;

        setSubmittingComplaint(true);
        setComplaintStatus({ type: '', text: '' });

        const heading = complaintTitle.trim() ? `${complaintTitle.trim()}\n` : '';
        const payload = {
            userId: user?.userId ?? null,
            type: 'COMPLAINT',
            relatedId: String(selectedProject.id),
            relatedName: selectedProject.title,
            complaintCategory,
            description: `${heading}Project ID: #${selectedProject.id} | Project: ${selectedProject.title} | Area: ${selectedProject.area} | Agency: ${selectedProject.agency}\n\n${complaintDescription.trim()}`,
            schemeReceived: false,
            amountReceived: null,
        };

        try {
            const res = await api.post('/feedback', payload);
            const created = res?.data || {
                id: Date.now(),
                ...payload,
                status: 'PENDING',
            };
            setComplaints((prev) => [created, ...prev]);
            setComplaintTitle('');
            setComplaintDescription('');
            setComplaintStatus({ type: 'success', text: t.complaintSaved });
        } catch {
            setComplaintStatus({ type: 'error', text: t.complaintError });
        } finally {
            setSubmittingComplaint(false);
        }
    };

    const selectedProgress = Math.min(100, Math.max(0, Number(selectedProject?.progressPercentage) || 0));

    return (
        <main className="page-shell">
            <div
                className="page-header"
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12,
                }}
            >
                <div>
                    <span className="badge" style={{ marginBottom: 8 }}>
                        {t.dbBadge(projects.length)}
                    </span>
                    <h2 className="page-title">{t.title}</h2>
                    <p className="page-subtitle">
                        {t.subtitle}
                    </p>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setMapCenter([BENGALURU_CENTER[0], BENGALURU_CENTER[1]])}
                    >
                        {t.centerMap}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => void loadData()}
                    >
                        {t.refreshDb}
                    </button>
                </div>
            </div>

            <div
                className="card"
                style={{
                    display: 'flex',
                    gap: 16,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    marginBottom: 16,
                    padding: '10px 16px',
                    fontSize: 13,
                }}
            >
                <strong>{t.legendTitle}</strong>
                <span>{t.legendConstruction}</span>
                <span>{t.legendRoad}</span>
                <span>{t.legendTransit}</span>
                <span>{t.legendWater}</span>
                <span>{t.legendPark}</span>
            </div>

            <div
                className="card"
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 18,
                }}
            >
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '6px 12px', fontSize: 14 }}
                            onClick={() => setSelectedCategory(cat)}
                        >
                            {cat === 'All' ? t.allProjects : cat}
                        </button>
                    ))}
                </div>

                <input
                    type="search"
                    className="input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    style={{ width: 250 }}
                />
            </div>

            {loading ? (
                <div className="card" style={{ padding: 24 }}>
                    {t.loadingDb}
                </div>
            ) : projects.length === 0 ? (
                <div className="card" style={{ padding: 24 }}>
                    {t.noDbProjects}
                </div>
            ) : (
                <>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, minmax(300px, 1fr))',
                            gap: 18,
                            marginBottom: 20,
                            alignItems: 'start',
                        }}
                    >
                        <div className="card" style={{ padding: 0, overflow: 'hidden', height: 620 }}>
                            <MapContainer
                                center={BENGALURU_CENTER}
                                zoom={11}
                                minZoom={10}
                                maxBounds={BENGALURU_BOUNDS}
                                maxBoundsViscosity={0.85}
                                style={{ width: '100%', height: '100%' }}
                                scrollWheelZoom={true}
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <MapFocusController center={mapCenter} />
                                {filteredProjects.map((project) => (
                                    <ProjectMarker
                                        key={project.id}
                                        project={project}
                                        isSelected={String(selectedProject?.id) === String(project.id)}
                                        onSelect={focusOnProject}
                                        completeSuffix={t.completeSuffix}
                                        defaultArea={t.defaultArea}
                                    />
                                ))}
                            </MapContainer>
                        </div>

                        <div
                            className="card"
                            style={{
                                height: 620,
                                overflowY: 'auto',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 14,
                            }}
                        >
                            {selectedProject ? (
                                <>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                        <div>
                                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                                                <span className="badge">ID #{selectedProject.id}</span>
                                                <span className="badge" style={{ background: selectedProject.symbolMeta?.color, color: '#fff' }}>
                                                    {selectedProject.symbolMeta?.symbol} {selectedProject.category}
                                                </span>
                                                <span className="badge">{selectedProject.status}</span>
                                            </div>
                                            <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>
                                                #{selectedProject.id} · {selectedProject.title}
                                            </h3>
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                📍 {selectedProject.area} · {selectedProject.agency} · ₹{Number(selectedProject.budgetInCrores || 0).toLocaleString()} Cr
                                            </p>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                {t.mappedVia(selectedProject.matchedLabel)}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            style={{ fontSize: 12, color: '#e74c3c', borderColor: '#e74c3c' }}
                                            onClick={() => {
                                                setComplaintTitle(`${selectedProject.title} — ${complaintCategory}`);
                                                setComplaintOpen(true);
                                            }}
                                        >
                                            {t.fileComplaintBtn}
                                        </button>
                                    </div>

                                    {selectedProject.description && (
                                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
                                            {selectedProject.description}
                                        </p>
                                    )}

                                    <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                                            {t.progressLabel(selectedProgress)}
                                        </strong>
                                        {(selectedProject.startDate || selectedProject.targetCompletionDate) && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                                                <span>{t.startLabel(selectedProject.startDate)}</span>
                                                <span>{t.targetLabel(selectedProject.targetCompletionDate)}</span>
                                            </div>
                                        )}
                                        <div style={{ width: '100%', height: 8, background: 'var(--border-card)', borderRadius: 4, overflow: 'hidden' }}>
                                            <div style={{ width: `${selectedProgress}%`, height: '100%', background: selectedProject.symbolMeta?.color || 'var(--brand-primary)' }} />
                                        </div>
                                    </div>

                                    <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                                            {t.aiInsightsHeading}
                                        </strong>
                                        {loadingInsights ? (
                                            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                                {t.analyzingData}
                                            </div>
                                        ) : (
                                            aiInsights.map((insight, idx) => (
                                                <div key={idx} style={{ fontSize: 13, lineHeight: 1.4, marginBottom: 4 }}>
                                                    • {insight}
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-card)' }}>
                                        <h4 style={{ margin: '0 0 8px', fontSize: 15 }}>
                                            {t.directFeedbackHeading}
                                        </h4>

                                        {feedbackSuccess && (
                                            <div style={{ padding: '6px 10px', marginBottom: 8, borderRadius: 'var(--radius-sm)', background: 'rgba(46, 204, 113, 0.14)', fontSize: 13 }}>
                                                {t.feedbackRecorded}
                                            </div>
                                        )}

                                        <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                                                <span>{t.ratingLabel}</span>
                                                <select
                                                    className="input"
                                                    style={{ width: 90, padding: '4px 8px' }}
                                                    value={feedbackRating}
                                                    onChange={(e) => setFeedbackRating(Number(e.target.value))}
                                                >
                                                    <option value={5}>5 / 5</option>
                                                    <option value={4}>4 / 5</option>
                                                    <option value={3}>3 / 5</option>
                                                    <option value={2}>2 / 5</option>
                                                    <option value={1}>1 / 5</option>
                                                </select>
                                            </div>

                                            <textarea
                                                className="input"
                                                rows={2}
                                                placeholder={t.feedbackPlaceholder}
                                                value={feedbackComment}
                                                onChange={(e) => setFeedbackComment(e.target.value)}
                                                style={{ fontSize: 13, resize: 'none' }}
                                            />

                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={!feedbackComment.trim()}
                                                style={{ alignSelf: 'flex-end', fontSize: 13 }}
                                            >
                                                {t.submitFeedback}
                                            </button>
                                        </form>

                                        {currentProjectFeedback.length > 0 && (
                                            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.recentFeedback}</span>
                                                {currentProjectFeedback.map((item) => (
                                                    <div key={item.id} style={{ padding: 8, borderRadius: 4, background: 'var(--bg-subtle)', fontSize: 12 }}>
                                                        <strong>{item.author}</strong> ({item.rating}/5) · <span style={{ color: 'var(--text-muted)' }}>{item.createdAt}</span>
                                                        <div style={{ marginTop: 2 }}>{item.comment}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {complaintOpen && (
                                        <form
                                            onSubmit={handleComplaintSubmit}
                                            style={{
                                                padding: 12,
                                                borderRadius: 'var(--radius-sm)',
                                                border: '1px solid var(--border-card)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 8,
                                                marginTop: 8,
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <strong style={{ fontSize: 14 }}>{t.fileComplaintFormTitle(selectedProject.title)}</strong>
                                                <button
                                                    type="button"
                                                    className="btn btn-ghost"
                                                    style={{ padding: '2px 8px' }}
                                                    onClick={() => setComplaintOpen(false)}
                                                >
                                                    ✕
                                                </button>
                                            </div>

                                            {complaintStatus.text && (
                                                <div style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', fontSize: 13, background: complaintStatus.type === 'success' ? 'rgba(46, 204, 113, 0.14)' : 'rgba(231, 76, 60, 0.14)' }}>
                                                    {complaintStatus.text}
                                                </div>
                                            )}

                                            <select
                                                className="input"
                                                value={complaintCategory}
                                                onChange={(e) => setComplaintCategory(e.target.value)}
                                            >
                                                <option value="Delay Report">{t.catDelay}</option>
                                                <option value="Traffic Congestion">{t.catTraffic}</option>
                                                <option value="Site Hazard">{t.catHazard}</option>
                                                <option value="Quality Issue">{t.catQuality}</option>
                                            </select>

                                            <input
                                                type="text"
                                                className="input"
                                                value={complaintTitle}
                                                onChange={(e) => setComplaintTitle(e.target.value)}
                                                placeholder={t.complaintSummaryPlaceholder}
                                            />

                                            <textarea
                                                className="input"
                                                rows={3}
                                                value={complaintDescription}
                                                onChange={(e) => setComplaintDescription(e.target.value)}
                                                placeholder={t.complaintDescPlaceholder}
                                                required
                                                style={{ resize: 'vertical' }}
                                            />

                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={submittingComplaint || !complaintDescription.trim()}
                                                style={{ alignSelf: 'flex-end' }}
                                            >
                                                {submittingComplaint ? t.submitting : t.submitComplaint}
                                            </button>
                                        </form>
                                    )}

                                    <div>
                                        <h4 style={{ margin: '0 0 8px', fontSize: 15 }}>
                                            {t.linkedComplaints(selectedRelatedComplaints.length)}
                                        </h4>
                                        {selectedRelatedComplaints.length === 0 ? (
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                {t.noLinkedComplaints}
                                            </p>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                {selectedRelatedComplaints.map((c, idx) => (
                                                    <div key={c.id ?? idx} style={{ padding: 8, borderRadius: 4, background: 'var(--bg-subtle)', fontSize: 12 }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                                            <strong>{c.complaintCategory || c.relatedName || t.complaintFallback}</strong>
                                                            <span className="badge">{c.status || 'PENDING'}</span>
                                                        </div>
                                                        {c.description && (
                                                            <p style={{ margin: '4px 0 0', whiteSpace: 'pre-line' }}>{c.description}</p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </div>

                    <section className="card">
                        <h3 style={{ margin: '0 0 12px', fontSize: 17 }}>
                            {t.dbProjectsSection(filteredProjects.length)}
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(240px, 1fr))', gap: 12 }}>
                            {filteredProjects.map((project) => {
                                const isSelected = String(selectedProject?.id) === String(project.id);
                                return (
                                    <div
                                        key={project.id}
                                        style={{
                                            padding: 12,
                                            borderRadius: 'var(--radius-md)',
                                            background: isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                                            border: isSelected ? '2px solid var(--brand-primary)' : '1px solid var(--border-card)',
                                            cursor: 'pointer',
                                        }}
                                        onClick={() => focusOnProject(project)}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                            <strong style={{ fontSize: 14 }}>
                                                {project.symbolMeta?.symbol} #{project.id} · {project.title}
                                            </strong>
                                            <span className="badge">{project.progressPercentage}%</span>
                                        </div>
                                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                                            {project.area} · {project.agency}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}