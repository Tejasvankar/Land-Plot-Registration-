// IPFS client wrapper that uses the backend API
// This replaces the old direct IPFS connection with backend API calls

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

/**
 * Upload a file to IPFS via the backend API
 * @param {Buffer|Uint8Array} buffer - File data as buffer
 * @param {Function} callback - Callback function (error, result)
 * @returns {Promise}
 */
async function add(buffer, callback) {
    try {
        // Convert buffer to Blob for FormData
        const blob = new Blob([buffer]);
        const formData = new FormData();
        formData.append('file', blob, 'file');

        const response = await fetch(`${API_BASE_URL}/api/ipfs/upload`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            const error = new Error(data.message || data.error || 'Upload failed');
            if (callback) {
                callback(error, null);
            }
            throw error;
        }

        // Format response to match old IPFS API format
        const result = [{
            hash: data.cid,
            path: data.name,
            size: data.size
        }];

        if (callback) {
            callback(null, result);
        }

        return result;
    } catch (error) {
        console.error('IPFS upload error:', error);
        if (callback) {
            callback(error, null);
        }
        throw error;
    }
}

/**
 * Get gateway URL for a CID
 * @param {string} cid - IPFS CID
 * @param {string} path - Optional path within the CID
 * @returns {Promise<string>}
 */
async function getGatewayUrl(cid, path = '') {
    try {
        const params = new URLSearchParams({ cid });
        if (path) params.append('path', path);

        const response = await fetch(`${API_BASE_URL}/api/ipfs/url?${params}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Failed to get gateway URL');
        }

        return data.url;
    } catch (error) {
        console.error('Error getting gateway URL:', error);
        // Fallback to default gateway
        return `https://gateway.pinata.cloud/ipfs/${cid}${path ? '/' + path : ''}`;
    }
}

// Export object that mimics the old IPFS API structure
const ipfs = {
    files: {
        add: add
    },
    add: add,
    getGatewayUrl: getGatewayUrl
};

export default ipfs;
