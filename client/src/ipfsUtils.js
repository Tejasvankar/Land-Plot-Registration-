/**
 * IPFS Gateway URL Utilities
 * Centralized module for building IPFS gateway URLs
 */

// Primary gateway - Pinata (where files are uploaded)
const PINATA_GATEWAY = 'https://gateway.pinata.cloud';

// Fallback gateways (in case primary fails)
const FALLBACK_GATEWAYS = [
    'https://ipfs.io',
    'https://cloudflare-ipfs.com'
];

/**
 * Get the IPFS gateway URL for a given CID
 * @param {string} cid - IPFS Content Identifier (hash)
 * @param {string} path - Optional path within the CID
 * @returns {string} Full gateway URL
 */
export function getIpfsUrl(cid, path = '') {
    if (!cid || cid === '' || cid === '0' || cid === 'undefined') {
        console.warn('getIpfsUrl: Invalid or missing CID:', cid);
        return '#'; // Return hash to prevent navigation
    }

    // Remove any leading slashes from path
    const cleanPath = path ? `/${path.replace(/^\/+/, '')}` : '';

    // Use Pinata gateway (where files are actually stored)
    const url = `${PINATA_GATEWAY}/ipfs/${cid}${cleanPath}`;
    console.log('Generated IPFS URL:', url);
    return url;
}

/**
 * Get multiple gateway URLs for a CID (for fallback purposes)
 * @param {string} cid - IPFS Content Identifier
 * @param {string} path - Optional path within the CID
 * @returns {Array<string>} Array of gateway URLs
 */
export function getAllGatewayUrls(cid, path = '') {
    if (!cid) return [];

    const cleanPath = path ? `/${path.replace(/^\/+/, '')}` : '';

    return [
        `${PINATA_GATEWAY}/ipfs/${cid}${cleanPath}`,
        ...FALLBACK_GATEWAYS.map(gateway => `${gateway}/ipfs/${cid}${cleanPath}`)
    ];
}

/**
 * Extract CID from an IPFS URL
 * @param {string} url - IPFS URL
 * @returns {string|null} Extracted CID or null
 */
export function extractCidFromUrl(url) {
    if (!url) return null;

    const match = url.match(/\/ipfs\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
}

export default {
    getIpfsUrl,
    getAllGatewayUrls,
    extractCidFromUrl
};
