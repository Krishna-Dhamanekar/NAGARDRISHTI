import { useState, useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';
import { getStoredUser } from '../api/auth';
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

function ProjectMarker({ project, isSelected, onSelect }) {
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
                    <strong style={{ fontSize: 13, display: 'block', marginTop: 2 }}>{project.title}</strong>
                    <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
                        📍 {project.area || 'Bengaluru'} · {project.progressPercentage ?? 0}% Complete
                    </div>
                    <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                        {project.matchedLabel}
                    </div>
                </div>
            </Popup>
        </Marker>
    );
}

function generateProjectInsights(project, relatedComplaints) {
    if (!project) return [];

    const progress = Number(project.progressPercentage) || 0;
    const budget = Number(project.budgetInCrores) || 0;
    const statusLower = (project.status || '').toLowerCase();
    const insights = [];

    if (statusLower.includes('delay') || statusLower.includes('hold') || statusLower.includes('stall')) {
        insights.push(
            `Status flagged as "${project.status}" at ${progress}% progress. Priority execution review recommended for ${project.area || 'Bengaluru'}.`
        );
    } else if (progress >= 85) {
        insights.push(
            `At ${progress}% progress, this project is in its final phase and approaching commissioning.`
        );
    } else {
        insights.push(
            `Execution is progressing at ${progress}% under ${project.agency || 'BBMP'}.`
        );
    }

    if (budget > 0) {
        insights.push(
            `Total capital allocation is ₹${budget.toLocaleString()} Cr for ${project.category || 'Infrastructure'} in ${project.area || 'Bengaluru'}.`
        );
    }

    if (project.impactAnalysis) {
        insights.push(project.impactAnalysis);
    }

    if (relatedComplaints.length > 0) {
        insights.push(
            `${relatedComplaints.length} citizen complaint(s) recorded in database match this project or area.`
        );
    } else {
        insights.push(
            `No citizen complaints currently logged for ${project.title} or ${project.area || 'this ward'}.`
        );
    }

    return insights;
}

export default function ProjectsPage() {
    const user = getStoredUser();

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

        const baseProject = {
            ...raw,
            id: raw?.id ?? raw?.projectId ?? `db-${index}`,
            title: raw?.title ?? raw?.name ?? `Project #${index + 1}`,
            description: raw?.description ?? raw?.summary ?? '',
            agency: raw?.agency ?? raw?.department ?? raw?.implementingAgency ?? 'BBMP',
            category: raw?.category ?? raw?.sector ?? 'Infrastructure',
            status: raw?.status ?? 'In Progress',
            area: raw?.area ?? raw?.location ?? raw?.ward ?? 'Bengaluru',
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
    }, []);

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
            const [projectsRes, complaintsRes] = await Promise.allSettled([
                api.get('/projects'),
                api.get('/complaints'),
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

            if (complaintsRes.status === 'fulfilled' && Array.isArray(complaintsRes.value.data)) {
                setComplaints(complaintsRes.value.data);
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
            const titleLower = (project.title || '').toLowerCase();
            const areaLower = (project.area || '').toLowerCase();

            return complaints.filter((c) => {
                const hay = `${c.title || ''} ${c.description || ''} ${c.location || ''} ${c.department || ''}`.toLowerCase();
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
        setAiInsights(generateProjectInsights(selectedProject, selectedRelatedComplaints));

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
    }, [selectedProject, selectedRelatedComplaints]);

    const currentProjectFeedback = selectedProject
        ? feedbackByProject[String(selectedProject.id)] || []
        : [];

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProject || !feedbackComment.trim()) return;

        const entry = {
            id: Date.now(),
            author: user?.fullName || 'Citizen',
            rating: feedbackRating,
            comment: feedbackComment.trim(),
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        try {
            await api.post(`/projects/${selectedProject.id}/feedback`, {
                rating: entry.rating,
                comment: entry.comment,
            });
        } catch {
            // Keep UI instant if optional feedback endpoint is absent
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

        const payload = {
            title: complaintTitle.trim() || `${selectedProject.title} (${complaintCategory})`,
            description: `Project: ${selectedProject.title} | Area: ${selectedProject.area} | Agency: ${selectedProject.agency}\n\n${complaintDescription.trim()}`,
            category: complaintCategory,
            department: selectedProject.agency,
            location: selectedProject.area,
            pincode: selectedProject.pincode ? Number(selectedProject.pincode) : undefined,
        };

        try {
            const res = await api.post('/complaints', payload);
            const created = res?.data || {
                id: Date.now(),
                ...payload,
                status: 'OPEN',
                createdAt: new Date().toISOString(),
            };
            setComplaints((prev) => [created, ...prev]);
            setComplaintDescription('');
            setComplaintStatus({ type: 'success', text: 'Complaint recorded in database.' });
        } catch {
            setComplaintStatus({ type: 'error', text: 'Could not post complaint to backend.' });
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
                        Database Projects ({projects.length})
                    </span>
                    <h2 className="page-title">Bengaluru Projects Map &amp; Insights</h2>
                    <p className="page-subtitle">
                        Visualize database projects on the Bengaluru map with category symbols, inspect AI insights, submit feedback, and file complaints.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setMapCenter([BENGALURU_CENTER[0], BENGALURU_CENTER[1]])}
                    >
                        Center Bengaluru Map
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => void loadData()}
                    >
                        Refresh DB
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
                <strong>Symbols Legend:</strong>
                <span>🏗️ Construction / Infra</span>
                <span>🛣️ Road / Flyover</span>
                <span>🚇 Transit / Metro</span>
                <span>💧 Water / SWD</span>
                <span>🌳 Park / Environment</span>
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
                            {cat === 'All' ? 'All Projects' : cat}
                        </button>
                    ))}
                </div>

                <input
                    type="search"
                    className="input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search project, area, or agency..."
                    style={{ width: 250 }}
                />
            </div>

            {loading ? (
                <div className="card" style={{ padding: 24 }}>
                    Loading projects from database...
                </div>
            ) : projects.length === 0 ? (
                <div className="card" style={{ padding: 24 }}>
                    No projects found in your database table. Check <code>GET /projects</code> or your <code>DataSeeder</code>.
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
                                                <span className="badge" style={{ background: selectedProject.symbolMeta?.color, color: '#fff' }}>
                                                    {selectedProject.symbolMeta?.symbol} {selectedProject.category}
                                                </span>
                                                <span className="badge">{selectedProject.status}</span>
                                            </div>
                                            <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>{selectedProject.title}</h3>
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                📍 {selectedProject.area} · {selectedProject.agency} · ₹{Number(selectedProject.budgetInCrores || 0).toLocaleString()} Cr
                                            </p>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                Mapped via: {selectedProject.matchedLabel}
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
                                            ⚠️ File Complaint
                                        </button>
                                    </div>

                                    {selectedProject.description && (
                                        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
                                            {selectedProject.description}
                                        </p>
                                    )}

                                    <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                                            Progress: {selectedProgress}%
                                        </strong>
                                        {(selectedProject.startDate || selectedProject.targetCompletionDate) && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                                                <span>Start: {selectedProject.startDate || '—'}</span>
                                                <span>Target: {selectedProject.targetCompletionDate || '—'}</span>
                                            </div>
                                        )}
                                        <div style={{ width: '100%', height: 8, background: 'var(--border-card)', borderRadius: 4, overflow: 'hidden' }}>
                                            <div style={{ width: `${selectedProgress}%`, height: '100%', background: selectedProject.symbolMeta?.color || 'var(--brand-primary)' }} />
                                        </div>
                                    </div>

                                    <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)' }}>
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                                            🤖 AI Project Insights
                                        </strong>
                                        {loadingInsights ? (
                                            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                                Analyzing project data...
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
                                            💬 Give Direct Feedback on this Project
                                        </h4>

                                        {feedbackSuccess && (
                                            <div style={{ padding: '6px 10px', marginBottom: 8, borderRadius: 'var(--radius-sm)', background: 'rgba(46, 204, 113, 0.14)', fontSize: 13 }}>
                                                Feedback recorded!
                                            </div>
                                        )}

                                        <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                                                <span>Rating:</span>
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
                                                placeholder="Share your progress feedback, site observations, or impact notes..."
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
                                                Submit Feedback
                                            </button>
                                        </form>

                                        {currentProjectFeedback.length > 0 && (
                                            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Recent Feedback:</span>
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
                                                <strong style={{ fontSize: 14 }}>File Complaint — {selectedProject.title}</strong>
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
                                                <option value="Delay Report">Work Delay</option>
                                                <option value="Traffic Congestion">Traffic / Diversion Issue</option>
                                                <option value="Site Hazard">Safety / Site Hazard</option>
                                                <option value="Quality Issue">Work Quality / Drainage Issue</option>
                                            </select>

                                            <input
                                                type="text"
                                                className="input"
                                                value={complaintTitle}
                                                onChange={(e) => setComplaintTitle(e.target.value)}
                                                placeholder="Complaint summary title"
                                            />

                                            <textarea
                                                className="input"
                                                rows={3}
                                                value={complaintDescription}
                                                onChange={(e) => setComplaintDescription(e.target.value)}
                                                placeholder="Describe the issue observed at this work site..."
                                                required
                                                style={{ resize: 'vertical' }}
                                            />

                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={submittingComplaint || !complaintDescription.trim()}
                                                style={{ alignSelf: 'flex-end' }}
                                            >
                                                {submittingComplaint ? 'Submitting...' : 'Submit Complaint'}
                                            </button>
                                        </form>
                                    )}

                                    <div>
                                        <h4 style={{ margin: '0 0 8px', fontSize: 15 }}>
                                            Linked Complaints ({selectedRelatedComplaints.length})
                                        </h4>
                                        {selectedRelatedComplaints.length === 0 ? (
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                No complaints match this project or area yet.
                                            </p>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                                {selectedRelatedComplaints.map((c, idx) => (
                                                    <div key={c.id ?? idx} style={{ padding: 8, borderRadius: 4, background: 'var(--bg-subtle)', fontSize: 12 }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                            <strong>{c.title || 'Complaint'}</strong>
                                                            <span className="badge">{c.status || 'OPEN'}</span>
                                                        </div>
                                                        {c.description && <p style={{ margin: '4px 0 0' }}>{c.description}</p>}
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
                            Database Projects ({filteredProjects.length})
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
                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                            <strong style={{ fontSize: 14 }}>
                                                {project.symbolMeta?.symbol} {project.title}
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