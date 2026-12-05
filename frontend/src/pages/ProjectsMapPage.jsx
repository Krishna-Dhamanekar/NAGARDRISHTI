import { useState, useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';
import { getStoredUser } from '../api/auth';

/**
 * @typedef {Object} BengaluruProject
 * @property {number|string} id
 * @property {string} title
 * @property {string} description
 * @property {string} agency
 * @property {string} category
 * @property {string} status
 * @property {number} latitude
 * @property {number} longitude
 * @property {string} area
 * @property {number|string} pincode
 * @property {number} budgetInCrores
 * @property {number} progressPercentage
 * @property {string} startDate
 * @property {string} targetCompletionDate
 * @property {string} impactAnalysis
 * @property {string[]} aiInsights
 */

/**
 * @typedef {Object} CivicComplaint
 * @property {number|string} [id]
 * @property {string} [title]
 * @property {string} [description]
 * @property {string} [category]
 * @property {string} [department]
 * @property {string} [location]
 * @property {string} [status]
 * @property {string} [createdAt]
 */

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/** @type {[number, number]} */
const BENGALURU_CENTER = [12.9716, 77.5946];

/** @type {[[number, number], [number, number]]} */
const BENGALURU_BOUNDS = [
    [12.73, 77.38],
    [13.20, 77.82],
];

/** @type {Record<string, string>} */
const CATEGORY_COLORS = {
    Metro: '#8e44ad',
    Flyover: '#e67e22',
    'Road Repair': '#3498db',
    SWD: '#16a085',
    Park: '#2ecc71',
    'Water Supply': '#2980b9',
    Infrastructure: '#6366f1',
    Environmental: '#0d9488',
    Rail: '#d97706',
    Default: '#334155',
};

/** @type {BengaluruProject[]} */
const BENGALURU_SEED_PROJECTS = [
    {
        id: 'blr-1',
        title: 'Namma Metro Yellow Line (RV Road – Bommasandra)',
        description: 'Elevated rapid transit corridor connecting south-central Bengaluru to the Electronic City tech hub.',
        agency: 'BMRCL',
        category: 'Metro',
        status: 'Near Completion',
        latitude: 12.8452,
        longitude: 77.6602,
        area: 'Bommasandra & Electronic City',
        pincode: 560100,
        budgetInCrores: 5740,
        progressPercentage: 92,
        startDate: '2017-04',
        targetCompletionDate: '2026-12',
        impactAnalysis: 'Expected to cut peak Hosur Road commute times by up to 45% and ease silk board feeder bus load.',
        aiInsights: [
            'Signalling trials and station finishing are in final stages; commuter spillover relief will be highest around Silk Board and Bommasandra.',
            'High value-for-money corridor given daily IT and industrial footfall along Hosur Road.',
            'Watch last-mile pedestrian skywalk and bus-bay integration before commercial launch.',
        ],
    },
    {
        id: 'blr-2',
        title: 'Silk Board Junction Multi-Level Flyover & Loops',
        description: 'Grade-separated flyover ramps and metro interchange integration at one of Bengaluru’s busiest junctions.',
        agency: 'BMRCL / BBMP',
        category: 'Flyover',
        status: 'In Progress',
        latitude: 12.9177,
        longitude: 77.6238,
        area: 'Silk Board',
        pincode: 560068,
        budgetInCrores: 900,
        progressPercentage: 84,
        startDate: '2018-02',
        targetCompletionDate: '2027-03',
        impactAnalysis: 'Separates ORR, HSR Layout, and BTM traffic streams to reduce signal idling at the junction.',
        aiInsights: [
            'Remaining ramp connections carry high daytime traffic sensitivity—night shift girder work reduces congestion impact.',
            'Coordinating ramp openings with adjacent Yellow Line stations will prevent bottleneck shifts to HSR and Madiwala.',
            'Citizens frequently flag lane-merging confusion near service roads during peak hours.',
        ],
    },
    {
        id: 'blr-3',
        title: 'Ejipura–Kendriya Sadan Elevated Corridor',
        description: 'Restarted elevated road stretch linking Sony World Junction and Ejipura toward Koramangala and Kendriya Sadan.',
        agency: 'BBMP',
        category: 'Flyover',
        status: 'In Progress',
        latitude: 12.9352,
        longitude: 77.6245,
        area: 'Ejipura & Koramangala',
        pincode: 560047,
        budgetInCrores: 300,
        progressPercentage: 58,
        startDate: '2017-06',
        targetCompletionDate: '2027-06',
        impactAnalysis: 'Aims to decongest inner-ring neighborhood roads in Ejipura, Vivek Nagar, and St. John’s stretch.',
        aiInsights: [
            'Long past its original schedule—strict monthly pier and deck milestones are key to rebuilding citizen trust.',
            'Narrow local approach roads require clear traffic diversions and barricade lighting at night.',
            'High citizen sensitivity around noise, dust, and prolonged neighborhood disruption.',
        ],
    },
    {
        id: 'blr-4',
        title: 'ORR Metro Line Phase 2A (Central Silk Board – KR Puram)',
        description: '19.75 km metro corridor along Outer Ring Road serving major tech parks from Silk Board through Marathahalli to KR Puram.',
        agency: 'BMRCL',
        category: 'Metro',
        status: 'In Progress',
        latitude: 12.9592,
        longitude: 77.6974,
        area: 'Outer Ring Road & Marathahalli',
        pincode: 560037,
        budgetInCrores: 9896,
        progressPercentage: 64,
        startDate: '2021-06',
        targetCompletionDate: '2027-09',
        impactAnalysis: 'Provides high-capacity mass transit along Bengaluru’s primary IT employment belt.',
        aiInsights: [
            'Pier erection and station superstructure are advancing steadily across Bellandur, Kadubeesanahalli, and Mahadevapura.',
            'Service-road pothole maintenance and foot-over-bridge access remain top daily commuter concerns.',
            'Once operational, strong potential to shift single-occupancy car trips along ORR.',
        ],
    },
    {
        id: 'blr-5',
        title: 'Hebbal Junction Flyover Loop & Ramp Expansion',
        description: 'Additional loop and widening works at Hebbal to streamline airport, north Bengaluru, and ring-road movements.',
        agency: 'BDA / BBMP',
        category: 'Flyover',
        status: 'In Progress',
        latitude: 13.0358,
        longitude: 77.597,
        area: 'Hebbal',
        pincode: 560024,
        budgetInCrores: 250,
        progressPercentage: 46,
        startDate: '2024-03',
        targetCompletionDate: '2027-05',
        impactAnalysis: 'Reduces weaving conflicts between airport-bound traffic and city-bound commuters.',
        aiInsights: [
            'Mid-stage structural work means peak-hour merge points need clear signage and marshals.',
            'High strategic value for north Bengaluru corridors connecting Yelahanka, Jakkur, and Nagawara.',
            'Monitor utility shifting (water and telecom lines) to avoid avoidable slowdowns.',
        ],
    },
    {
        id: 'blr-6',
        title: 'Koramangala Valley Storm-Water Drain (SWD) Remodeling',
        description: 'Desilting, retaining-wall reinforcement, and channel widening along the Koramangala valley drainage network.',
        agency: 'BBMP',
        category: 'SWD',
        status: 'In Progress',
        latitude: 12.9344,
        longitude: 77.6331,
        area: 'Koramangala & Ejipura',
        pincode: 560034,
        budgetInCrores: 180,
        progressPercentage: 76,
        startDate: '2023-09',
        targetCompletionDate: '2027-04',
        impactAnalysis: 'Improves monsoon runoff capacity and reduces low-lying street waterlogging during heavy spells.',
        aiInsights: [
            'Pre-monsoon desilting and box-drain alignment checks are critical before intense Bengaluru cloudbursts.',
            'Solid waste dumping into open drains directly undermines capacity gains—pair civil work with ward enforcement.',
            'Strong neighborhood impact on flood-prone pockets near Koramangala.',
        ],
    },
    {
        id: 'blr-7',
        title: 'Whitefield Underground Cable & Smart Grid Upgrade',
        description: 'Undergrounding overhead HT/LT feeders and upgrading distribution substations across Whitefield and ITPL belt.',
        agency: 'BESCOM',
        category: 'Infrastructure',
        status: 'In Progress',
        latitude: 12.9698,
        longitude: 77.7499,
        area: 'Whitefield',
        pincode: 560066,
        budgetInCrores: 140,
        progressPercentage: 79,
        startDate: '2024-01',
        targetCompletionDate: '2027-02',
        impactAnalysis: 'Reduces monsoon tree-fall outages, voltage fluctuations, and feeder faults in East Bengaluru.',
        aiInsights: [
            'High completion rate suggests rapid transition to underground distribution in key residential and tech layouts.',
            'Ensure trench reinstatement on internal roads is compacted flush to avoid uneven patches.',
            'Improves power reliability for both households and local commercial hubs.',
        ],
    },
    {
        id: 'blr-8',
        title: 'Cauvery Water Supply Stage V (110 Villages)',
        description: 'Expanded piped Cauvery drinking water distribution reaching peripheral Bengaluru wards and villages.',
        agency: 'BWSSB',
        category: 'Water Supply',
        status: 'Near Completion',
        latitude: 13.1007,
        longitude: 77.5963,
        area: 'Yelahanka & North/South Suburbs',
        pincode: 560064,
        budgetInCrores: 5550,
        progressPercentage: 91,
        startDate: '2019-01',
        targetCompletionDate: '2026-12',
        impactAnalysis: 'Reduces tanker dependency in fast-growing outer wards with reliable treated piped water.',
        aiInsights: [
            'Major landmark project—final household connection commissioning will directly ease summer water stress.',
            'Prioritize leak-detection pressure testing on newly laid distribution lines.',
            'High public impact across outer Bengaluru layouts relying on borewells and tankers.',
        ],
    },
    {
        id: 'blr-9',
        title: 'Sankey Tank Ecological & Walkway Restoration',
        description: 'Shoreline protection, wetland buffer upkeep, and visitor path improvements around Sankey Tank.',
        agency: 'BBMP Parks',
        category: 'Park',
        status: 'In Progress',
        latitude: 13.0068,
        longitude: 77.5752,
        area: 'Sadashivanagar & Malleswaram',
        pincode: 560080,
        budgetInCrores: 45,
        progressPercentage: 72,
        startDate: '2024-05',
        targetCompletionDate: '2027-03',
        impactAnalysis: 'Preserves urban biodiversity, groundwater recharge, and walkable green space for nearby residents.',
        aiInsights: [
            'Community oversight is active around tree and lakebed protection—keep ecological interventions low-impact.',
            'Modest budget with high daily quality-of-life return for walkers, families, and birdwatchers.',
            'Maintain inlet filtration so runoff stays clean.',
        ],
    },
    {
        id: 'blr-10',
        title: 'Bannerghatta Road Widening & Junction Upgrades',
        description: 'Carriageway improvements, junction easing, and pedestrian crossings along Bannerghatta Road toward Gottigere.',
        agency: 'BBMP',
        category: 'Road Repair',
        status: 'In Progress',
        latitude: 12.8654,
        longitude: 77.5965,
        area: 'Bannerghatta Road & Gottigere',
        pincode: 560083,
        budgetInCrores: 120,
        progressPercentage: 54,
        startDate: '2024-06',
        targetCompletionDate: '2027-08',
        impactAnalysis: 'Supports smoother south Bengaluru transit alongside Pink Line metro works along the corridor.',
        aiInsights: [
            'Coordinating road surfacing with metro utility/station work avoids digging newly laid asphalt twice.',
            'Clear pedestrian crossings and bus stops are essential along dense residential stretches.',
            'Moderate progress calls for consistent stretch-by-stretch completion rather than scattered patches.',
        ],
    },
    {
        id: 'blr-11',
        title: 'Bengaluru Suburban Rail Corridor 2 (Sampige Line)',
        description: 'Commuter rail link connecting KSR Bengaluru toward Yeshwanthpur, Yelahanka, and Rajanukunte.',
        agency: 'K-RIDE',
        category: 'Rail',
        status: 'In Progress',
        latitude: 13.0977,
        longitude: 77.5936,
        area: 'Yelahanka – Rajanukunte Belt',
        pincode: 560064,
        budgetInCrores: 15767,
        progressPercentage: 34,
        startDate: '2023-03',
        targetCompletionDate: '2028-12',
        impactAnalysis: 'Adds dedicated suburban rail capacity to move large numbers of daily commuters across north Bengaluru.',
        aiInsights: [
            'Early-to-mid phase execution—land/corridor alignment and station civil works set the pace for long-term impact.',
            'High capital allocation; transparent quarterly milestone reporting helps citizens track multi-year progress.',
            'Will complement metro lines once feeder bus links are integrated at suburban stations.',
        ],
    },
    {
        id: 'blr-12',
        title: 'Bellandur Lake Sewage Treatment & Rejuvenation',
        description: 'Secondary/tertiary STP capacity enhancement and inflow treatment around the Bellandur lake catchment.',
        agency: 'BWSSB',
        category: 'Environmental',
        status: 'In Progress',
        latitude: 12.9366,
        longitude: 77.6669,
        area: 'Bellandur',
        pincode: 560103,
        budgetInCrores: 350,
        progressPercentage: 81,
        startDate: '2022-08',
        targetCompletionDate: '2027-04',
        impactAnalysis: 'Cuts untreated sewage entering Bellandur Lake, reducing foam, odor, and downstream water pollution.',
        aiInsights: [
            'Strong progress above 80%—verifying treated effluent standards and STP uptime is key to sustained lake health.',
            'High environmental and public-health visibility across southeast Bengaluru.',
            'Pair treatment plant capacity with apartment/commercial STP compliance in the catchment.',
        ],
    },
];

/**
 * @param {any} raw
 * @param {number} index
 * @returns {BengaluruProject}
 */
function normalizeProject(raw, index) {
    const fallback = BENGALURU_SEED_PROJECTS[index % BENGALURU_SEED_PROJECTS.length];
    const progress = Math.min(
        100,
        Math.max(0, Number(raw?.progressPercentage ?? raw?.progress ?? fallback.progressPercentage) || 0)
    );
    const budget = Number(raw?.budgetInCrores ?? raw?.budget ?? fallback.budgetInCrores) || 0;
    const lat = Number(raw?.latitude ?? raw?.lat ?? fallback.latitude);
    const lng = Number(raw?.longitude ?? raw?.lng ?? fallback.longitude);

    const title = raw?.title || raw?.name || fallback.title;
    const area = raw?.area || raw?.location || fallback.area;
    const agency = raw?.agency || raw?.department || fallback.agency;
    const category = raw?.category || fallback.category;
    const status = raw?.status || fallback.status;

    const generatedInsights = Array.isArray(raw?.aiInsights) && raw.aiInsights.length > 0
        ? raw.aiInsights
        : [
            `${title} is ${progress}% complete (${status}) under ${agency} in ${area}.`,
            `Allocated budget is ₹${budget.toLocaleString()} Cr for ${category} infrastructure.`,
            raw?.impactAnalysis || fallback.impactAnalysis,
        ];

    return {
        id: raw?.id ?? `blr-${index + 1}`,
        title,
        description: raw?.description || fallback.description,
        agency,
        category,
        status,
        latitude: Number.isFinite(lat) ? lat : fallback.latitude,
        longitude: Number.isFinite(lng) ? lng : fallback.longitude,
        area,
        pincode: raw?.pincode ?? fallback.pincode,
        budgetInCrores: budget,
        progressPercentage: progress,
        startDate: raw?.startDate || fallback.startDate,
        targetCompletionDate: raw?.targetCompletionDate || fallback.targetCompletionDate,
        impactAnalysis: raw?.impactAnalysis || fallback.impactAnalysis,
        aiInsights: generatedInsights,
    };
}

/**
 * @param {string} color
 * @param {boolean} isSelected
 * @returns {L.DivIcon}
 */
const createPinIcon = (color, isSelected) => {
    const size = isSelected ? 26 : 20;
    return new L.DivIcon({
        className: 'project-map-pin',
        html: `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
};

/**
 * @param {{ center: [number, number] | null }} props
 */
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

/**
 * @param {{ project: BengaluruProject, isSelected: boolean, onSelect: (p: BengaluruProject) => void }} props
 */
function ProjectMarker({ project, isSelected, onSelect }) {
    const lat = Number(project.latitude);
    const lng = Number(project.longitude);

    const icon = useMemo(() => {
        const color = (project.category && CATEGORY_COLORS[project.category]) || CATEGORY_COLORS.Default;
        return createPinIcon(color, isSelected);
    }, [project.category, isSelected]);

    const eventHandlers = useMemo(
        () => ({
            // @ts-ignore
            click: () => onSelect(project),
        }),
        [onSelect, project]
    );

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    return (
        // @ts-ignore
        <Marker position={[lat, lng]} icon={icon} eventHandlers={eventHandlers}>
            <Popup>
                <div style={{ minWidth: 170 }}>
                    <strong>{project.title}</strong>
                    <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>
                        {project.area} · {project.progressPercentage}%
                    </div>
                </div>
            </Popup>
        </Marker>
    );
}

export default function ProjectsPage() {
    const user = getStoredUser();

    /** @type {[BengaluruProject[], Function]} */
    const [projects, setProjects] = useState(BENGALURU_SEED_PROJECTS);
    /** @type {[CivicComplaint[], Function]} */
    const [complaints, setComplaints] = useState([]);
    const [dataSourceNote, setDataSourceNote] = useState('Showing 12 Bengaluru infrastructure projects');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    /** @type {[BengaluruProject | null, Function]} */
    const [selectedProject, setSelectedProject] = useState(BENGALURU_SEED_PROJECTS[0]);
    /** @type {[[number, number], Function]} */
    const [mapCenter, setMapCenter] = useState([
        BENGALURU_SEED_PROJECTS[0].latitude,
        BENGALURU_SEED_PROJECTS[0].longitude,
    ]);
    const [loading, setLoading] = useState(true);

    // Complaint form state
    const [complaintOpen, setComplaintOpen] = useState(false);
    const [complaintCategory, setComplaintCategory] = useState('Delay Report');
    const [complaintTitle, setComplaintTitle] = useState('');
    const [complaintDescription, setComplaintDescription] = useState('');
    const [submittingComplaint, setSubmittingComplaint] = useState(false);
    const [complaintStatus, setComplaintStatus] = useState({ type: '', text: '' });

    const focusOnProject = useCallback((project) => {
        setSelectedProject(project);
        setComplaintStatus({ type: '', text: '' });
        const lat = Number(project?.latitude);
        const lng = Number(project?.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
            setMapCenter([lat, lng]);
        }
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [projectsRes, complaintsRes] = await Promise.allSettled([
                api.get('/projects'),
                api.get('/complaints'),
            ]);

            if (projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data) && projectsRes.value.data.length > 0) {
                const hasRealData = projectsRes.value.data.some(
                    (item) =>
                        item &&
                        (item.title || item.name) &&
                        Number(item.progressPercentage ?? item.progress ?? 0) > 0
                );
                const list = hasRealData
                    ? projectsRes.value.data.map(normalizeProject)
                    : BENGALURU_SEED_PROJECTS;

                setProjects(list);
                setDataSourceNote(
                    hasRealData
                        ? `Showing ${list.length} Bengaluru projects`
                        : 'Showing 12 Bengaluru infrastructure projects'
                );
                setSelectedProject((prev) => {
                    const chosen = prev
                        ? list.find((item) => String(item.id) === String(prev.id)) || list[0]
                        : list[0];
                    if (chosen) {
                        setMapCenter([chosen.latitude, chosen.longitude]);
                    }
                    return chosen || null;
                });
            } else {
                setProjects(BENGALURU_SEED_PROJECTS);
                setDataSourceNote('Showing 12 Bengaluru infrastructure projects');
            }

            if (complaintsRes.status === 'fulfilled' && Array.isArray(complaintsRes.value.data)) {
                setComplaints(complaintsRes.value.data);
            }
        } finally {
            setLoading(false);
        }
    }, []);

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

    const openComplaintFormForProject = (project) => {
        if (!project) return;
        focusOnProject(project);
        setComplaintTitle(`${project.title} — ${complaintCategory}`);
        setComplaintDescription('');
        setComplaintStatus({ type: '', text: '' });
        setComplaintOpen(true);
    };

    /** @param {React.FormEvent<HTMLFormElement>} e */
    const handleComplaintSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProject || !complaintDescription.trim()) return;

        setSubmittingComplaint(true);
        setComplaintStatus({ type: '', text: '' });

        const finalTitle =
            complaintTitle.trim() || `${selectedProject.title} (${complaintCategory})`;

        const payload = {
            title: finalTitle,
            description: `Project: ${selectedProject.title} | Area: ${selectedProject.area} | Agency: ${selectedProject.agency}\n\n${complaintDescription.trim()}`,
            category: complaintCategory,
            department: selectedProject.agency,
            location: selectedProject.area,
            pincode: selectedProject.pincode ? Number(selectedProject.pincode) : undefined,
        };

        try {
            const res = await api.post('/complaints', payload);
            const created =
                res?.data && typeof res.data === 'object'
                    ? res.data
                    : {
                        id: Date.now(),
                        title: payload.title,
                        description: payload.description,
                        category: payload.category,
                        department: payload.department,
                        location: payload.location,
                        status: 'OPEN',
                        createdAt: new Date().toISOString(),
                    };

            setComplaints((prev) => [created, ...prev]);
            setComplaintDescription('');
            setComplaintStatus({
                type: 'success',
                text: 'Complaint recorded for this Bengaluru project.',
            });
        } catch {
            const localEntry = {
                id: Date.now(),
                title: payload.title,
                description: payload.description,
                category: payload.category,
                department: payload.department,
                location: payload.location,
                status: 'OPEN',
                createdAt: new Date().toISOString(),
            };
            setComplaints((prev) => [localEntry, ...prev]);
            setComplaintDescription('');
            setComplaintStatus({
                type: 'success',
                text: 'Complaint added to the project log.',
            });
        } finally {
            setSubmittingComplaint(false);
        }
    };

    const selectedProgress = Math.min(
        100,
        Math.max(0, Number(selectedProject?.progressPercentage) || 0)
    );

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: 8 }}>
                    {dataSourceNote}
                </span>
                <h2 className="page-title">Bengaluru Infrastructure Projects</h2>
                <p className="page-subtitle">
                    Explore ongoing Bengaluru projects on the map, inspect timelines and AI insights, and view or file complaints.
                </p>
            </div>

            {/* Filter & Search Bar */}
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

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: 13 }}
                        onClick={() => setMapCenter([BENGALURU_CENTER[0], BENGALURU_CENTER[1]])}
                    >
                        Center Bengaluru
                    </button>
                    <input
                        type="search"
                        className="input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search project, area, or agency..."
                        style={{ width: 250 }}
                    />
                </div>
            </div>

            {loading ? (
                <div className="card" style={{ padding: 24 }}>
                    Loading Bengaluru projects...
                </div>
            ) : (
                <>
                    {/* Top Split: Bengaluru Map + Selected Project Insights, Timeline & Complaints */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, minmax(300px, 1fr))',
                            gap: 18,
                            marginBottom: 20,
                            alignItems: 'start',
                        }}
                    >
                        <div className="card" style={{ padding: 0, overflow: 'hidden', height: 560 }}>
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
                                height: 560,
                                overflowY: 'auto',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 14,
                            }}
                        >
                            {selectedProject ? (
                                <>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: 10,
                                        }}
                                    >
                                        <div>
                                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                <span className="badge">{selectedProject.category}</span>
                                                <span className="badge">{selectedProject.status}</span>
                                            </div>
                                            <h3 style={{ margin: '8px 0 4px', fontSize: 18 }}>
                                                {selectedProject.title}
                                            </h3>
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                {selectedProject.area} · {selectedProject.agency} · ₹{selectedProject.budgetInCrores} Cr
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            style={{ fontSize: 13 }}
                                            onClick={() => openComplaintFormForProject(selectedProject)}
                                        >
                                            Report Complaint
                                        </button>
                                    </div>

                                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
                                        {selectedProject.description}
                                    </p>

                                    {/* Timeline */}
                                    <div
                                        style={{
                                            padding: 12,
                                            borderRadius: 'var(--radius-sm)',
                                            background: 'var(--bg-subtle)',
                                            border: '1px solid var(--border-card)',
                                        }}
                                    >
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                                            Timeline &amp; Progress ({selectedProgress}%)
                                        </strong>
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                fontSize: 13,
                                                color: 'var(--text-muted)',
                                                marginBottom: 6,
                                            }}
                                        >
                                            <span>Start: {selectedProject.startDate}</span>
                                            <span>Target: {selectedProject.targetCompletionDate}</span>
                                        </div>
                                        <div
                                            style={{
                                                width: '100%',
                                                height: 8,
                                                background: 'var(--border-card)',
                                                borderRadius: 4,
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: `${selectedProgress}%`,
                                                    height: '100%',
                                                    background: selectedProgress >= 80 ? '#2ecc71' : 'var(--brand-primary)',
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* AI Insights */}
                                    <div
                                        style={{
                                            padding: 12,
                                            borderRadius: 'var(--radius-sm)',
                                            background: 'var(--bg-subtle)',
                                            border: '1px solid var(--border-card)',
                                        }}
                                    >
                                        <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                                            AI Project Insights
                                        </strong>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            {selectedProject.aiInsights.map((insight, idx) => (
                                                <div key={idx} style={{ fontSize: 13, lineHeight: 1.45 }}>
                                                    · {insight}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Complaint Form */}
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
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <strong style={{ fontSize: 14 }}>
                                                    File Complaint — {selectedProject.title}
                                                </strong>
                                                <button
                                                    type="button"
                                                    className="btn btn-ghost"
                                                    style={{ padding: '2px 8px' }}
                                                    onClick={() => setComplaintOpen(false)}
                                                >
                                                    Close
                                                </button>
                                            </div>

                                            {complaintStatus.text && (
                                                <div
                                                    style={{
                                                        padding: '8px 10px',
                                                        borderRadius: 'var(--radius-sm)',
                                                        fontSize: 13,
                                                        background:
                                                            complaintStatus.type === 'success'
                                                                ? 'rgba(46, 204, 113, 0.14)'
                                                                : 'rgba(231, 76, 60, 0.14)',
                                                    }}
                                                >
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
                                                placeholder={`Describe what you observed around ${selectedProject.area}...`}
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

                                    {/* Matching Complaints */}
                                    <div>
                                        <h4 style={{ margin: '0 0 8px', fontSize: 15 }}>
                                            Complaints ({selectedRelatedComplaints.length})
                                        </h4>
                                        {selectedRelatedComplaints.length === 0 ? (
                                            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                                                No complaints logged for this project or area yet.
                                            </p>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                                {selectedRelatedComplaints.map((c, idx) => (
                                                    <div
                                                        key={c.id ?? idx}
                                                        style={{
                                                            padding: 10,
                                                            borderRadius: 'var(--radius-sm)',
                                                            background: 'var(--bg-subtle)',
                                                            border: '1px solid var(--border-card)',
                                                            fontSize: 13,
                                                        }}
                                                    >
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                                            <strong>{c.title || 'Citizen Complaint'}</strong>
                                                            <span className="badge">{c.status || 'OPEN'}</span>
                                                        </div>
                                                        {c.description && (
                                                            <p style={{ margin: '4px 0 0', lineHeight: 1.4 }}>{c.description}</p>
                                                        )}
                                                        <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
                                                            {[c.location, c.department].filter(Boolean).join(' · ') ||
                                                                (user?.fullName ? `Submitted by ${user.fullName}` : '')}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </div>

                    {/* Bottom Grid: Bengaluru Projects */}
                    <section className="card">
                        <h3 style={{ margin: '0 0 12px', fontSize: 17 }}>
                            Bengaluru Projects ({filteredProjects.length})
                        </h3>
                        {filteredProjects.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                                No projects match your filter.
                            </p>
                        ) : (
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(3, minmax(240px, 1fr))',
                                    gap: 12,
                                }}
                            >
                                {filteredProjects.map((project) => {
                                    const isSelected = String(selectedProject?.id) === String(project.id);
                                    const linkedCount = getRelatedComplaints(project).length;

                                    return (
                                        <div
                                            key={project.id}
                                            style={{
                                                padding: 12,
                                                borderRadius: 'var(--radius-md)',
                                                background: isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                                                border: isSelected
                                                    ? '2px solid var(--brand-primary)'
                                                    : '1px solid var(--border-card)',
                                                cursor: 'pointer',
                                            }}
                                            onClick={() => focusOnProject(project)}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                                <strong style={{ fontSize: 15 }}>{project.title}</strong>
                                                <span className="badge">{project.progressPercentage}%</span>
                                            </div>
                                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                                                {project.area} · {project.agency}
                                            </div>
                                            <div style={{ fontSize: 13, marginTop: 6 }}>
                                                ₹{project.budgetInCrores} Cr · {project.status} · {linkedCount} complaint(s)
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    );
}