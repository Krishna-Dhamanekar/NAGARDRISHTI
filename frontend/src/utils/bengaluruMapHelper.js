export const BENGALURU_CENTER = [12.9716, 77.5946];

export const BENGALURU_BOUNDS = [
    [12.73, 77.38],
    [13.20, 77.82],
];

/** @type {Record<string, [number, number]>} */
const LOCALITY_COORDS = {
    'kr puram': [13.0079, 77.6959],
    'k.r. puram': [13.0079, 77.6959],
    'whitefield': [12.9698, 77.7499],
    'silk board': [12.9177, 77.6238],
    'electronic city': [12.8452, 77.6602],
    'hebbal': [13.0358, 77.5970],
    'koramangala': [12.9352, 77.6245],
    'indiranagar': [12.9784, 77.6408],
    'marathahalli': [12.9592, 77.6974],
    'bellandur': [12.9261, 77.6762],
    'yelahanka': [13.1007, 77.5963],
    'malleswaram': [13.0031, 77.5643],
    'jayanagar': [12.9250, 77.5938],
    'bannerghatta': [12.8654, 77.5965],
    'ejipura': [12.9380, 77.6285],
    'kithiganur': [13.0285, 77.7165],
    'mahadevapura': [12.9896, 77.7000],
    'btm layout': [12.9166, 77.6101],
    'rajajinagar': [12.9982, 77.5530],
    'outer ring road': [12.9592, 77.6974],
    'domlur': [12.9609, 77.6387],
    'nagawara': [13.0418, 77.6189],
    'yeshwanthpur': [13.0284, 77.5458],
};

/**
 * Applies a small spread offset so multiple projects in the same area remain distinct.
 * @param {string|number} id
 * @param {number} index
 * @returns {[number, number]}
 */
function getSpreadOffset(id, index) {
    const seedStr = String(id ?? index);
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
        hash = (hash * 31 + seedStr.charCodeAt(i)) % 100000;
    }
    const angle = ((hash + index * 37) % 360) * (Math.PI / 180);
    const radius = 0.002 + ((hash % 10) * 0.00035); // ~220m to 550m
    return [Math.sin(angle) * radius, Math.cos(angle) * radius];
}

/**
 * Resolves [lat, lng] for a project even if DB latitude/longitude are absent or 0.
 * @param {any} project
 * @param {number} index
 * @returns {{ coords: [number, number], matchedLabel: string }}
 */
export function resolveProjectCoordinates(project, index = 0) {
    const rawLat = Number(project?.latitude ?? project?.lat);
    const rawLng = Number(project?.longitude ?? project?.lng);

    if (
        Number.isFinite(rawLat) &&
        Number.isFinite(rawLng) &&
        rawLat >= 12.70 &&
        rawLat <= 13.25 &&
        rawLng >= 77.35 &&
        rawLng <= 77.85
    ) {
        return { coords: [rawLat, rawLng], matchedLabel: 'GPS Coordinates' };
    }

    const combinedText = [
        project?.area,
        project?.location,
        project?.ward,
        project?.title,
        project?.description,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    for (const [key, baseCoords] of Object.entries(LOCALITY_COORDS)) {
        if (combinedText.includes(key)) {
            const [dLat, dLng] = getSpreadOffset(project?.id, index);
            return {
                coords: [baseCoords[0] + dLat, baseCoords[1] + dLng],
                matchedLabel: `Area Match: ${key.replace(/\b\w/g, (c) => c.toUpperCase())}`,
            };
        }
    }

    const [dLat, dLng] = getSpreadOffset(project?.id, index);
    return {
        coords: [BENGALURU_CENTER[0] + dLat, BENGALURU_CENTER[1] + dLng],
        matchedLabel: 'Bengaluru Center Fallback',
    };
}

/**
 * Determines marker icon symbol and color for a project based on category/title.
 * @param {any} project
 */
export function getProjectSymbolMeta(project) {
    const text = `${project?.category || ''} ${project?.title || ''} ${project?.agency || ''}`.toLowerCase();

    if (text.includes('metro') || text.includes('rail')) {
        return { symbol: '🚇', color: '#8e44ad', label: 'Transit / Metro' };
    }
    if (text.includes('road') || text.includes('flyover') || text.includes('corridor') || text.includes('bridge') || text.includes('widening')) {
        return { symbol: '🛣️', color: '#e67e22', label: 'Road / Flyover' };
    }
    if (text.includes('water') || text.includes('swd') || text.includes('drain') || text.includes('bwssb') || text.includes('sanitation')) {
        return { symbol: '💧', color: '#0284c7', label: 'Water / Drainage' };
    }
    if (text.includes('park') || text.includes('lake') || text.includes('env') || text.includes('green') || text.includes('tree')) {
        return { symbol: '🌳', color: '#16a34a', label: 'Park / Environment' };
    }
    return { symbol: '🏗️', color: '#2563eb', label: 'Building / Infrastructure' };
}