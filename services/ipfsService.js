const axios = require('axios');
const FormData = require('form-data');

// Pinata API configuration
const pinataApiKey = process.env.PINATA_API_KEY || '';
const pinataSecretApiKey = process.env.PINATA_SECRET_API_KEY || '';
const pinataJWT = process.env.PINATA_JWT || '';
const gateway = process.env.IPFS_GATEWAY_URL || 'https://gateway.pinata.cloud';

function buildGatewayUrl(cid, path) {
	if (!cid) throw new Error('CID is required');
	const suffix = path ? `/${path.replace(/^\//, '')}` : '';
	return `${gateway}/ipfs/${cid}${suffix}`;
}

async function addFile(bufferOrStream, filename = 'file') {
	// Check for credentials
	if (!pinataJWT && (!pinataApiKey || !pinataSecretApiKey)) {
		throw new Error('PINATA_JWT or (PINATA_API_KEY and PINATA_SECRET_API_KEY) must be set in .env');
	}

	const url = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
	const form = new FormData();
	form.append('file', bufferOrStream, { filename });

	// Pinata supports both JWT and API Key authentication
	const headers = pinataJWT
		? { Authorization: `Bearer ${pinataJWT}`, ...form.getHeaders() }
		: { pinata_api_key: pinataApiKey, pinata_secret_api_key: pinataSecretApiKey, ...form.getHeaders() };

	const res = await axios.post(url, form, {
		headers,
		maxBodyLength: Infinity,
		maxContentLength: Infinity,
		validateStatus: () => true
	});

	if (res.status < 200 || res.status >= 300) {
		const errorMsg = res.data?.error?.details || res.data?.error || res.statusText;
		throw new Error(`Pinata IPFS add failed: ${res.status} ${errorMsg}`);
	}

	const cid = res.data.IpfsHash;
	const size = res.data.PinSize;

	return {
		cid,
		size,
		name: filename,
		gatewayUrl: buildGatewayUrl(cid),
		pinata: {
			status: res.status,
			timestamp: res.data.Timestamp,
			isDuplicate: res.data.isDuplicate || false
		}
	};
}

async function fetchFileViaGateway(cid, path = '', opts = {}) {
	const targetGateway = (opts.gateway || gateway).replace(/\/$/, '');
	const url = `${targetGateway}/ipfs/${cid}${path ? `/${path.replace(/^\//, '')}` : ''}`;

	const res = await axios.get(url, {
		responseType: opts.responseType || 'arraybuffer',
		validateStatus: () => true,
		timeout: opts.timeout || 15000
	});

	if (res.status >= 200 && res.status < 300) {
		return { status: res.status, headers: res.headers, data: res.data, url };
	}

	const bodyPreview = (() => {
		try {
			if (!res.data) return null;
			if (Buffer.isBuffer(res.data)) return Buffer.from(res.data).slice(0, 2000).toString('utf8');
			if (typeof res.data === 'string') return res.data.slice(0, 2000);
			return JSON.stringify(res.data).slice(0, 2000);
		} catch (e) {
			return `<unreadable body: ${e.message}>`;
		}
	})();

	return {
		status: res.status,
		headers: res.headers,
		bodyPreview,
		url,
		message: `Gateway returned ${res.status}`
	};
}

async function getGatewayDiagnostics(cid, path = '', extraGateways = []) {
	const gateways = [
		gateway,
		'https://ipfs.io',
		'https://gateway.pinata.cloud',
		'https://cloudflare-ipfs.com',
		...extraGateways
	].map(g => g.replace(/\/$/, ''));

	const results = [];

	for (const g of gateways) {
		const url = `${g}/ipfs/${cid}${path ? `/${path.replace(/^\//, '')}` : ''}`;
		try {
			const res = await axios.get(url, {
				responseType: 'arraybuffer',
				validateStatus: () => true,
				timeout: 10000
			});
			const preview = (res.data && Buffer.isBuffer(res.data))
				? Buffer.from(res.data).slice(0, 1000).toString('utf8')
				: (typeof res.data === 'string' ? res.data.slice(0, 1000) : null);
			results.push({
				gateway: g,
				url,
				status: res.status,
				headers: res.headers,
				bodyPreview: preview
			});
		} catch (err) {
			results.push({
				gateway: g,
				url,
				error: err && err.message ? err.message : String(err)
			});
		}
	}

	return results;
}

// Check Pinata API status
async function pinataStatus() {
	const url = 'https://api.pinata.cloud/data/testAuthentication';
	const headers = pinataJWT
		? { Authorization: `Bearer ${pinataJWT}` }
		: { pinata_api_key: pinataApiKey, pinata_secret_api_key: pinataSecretApiKey };

	const res = await axios.get(url, {
		headers,
		validateStatus: () => true,
		timeout: 5000
	});

	return {
		status: res.status,
		data: res.data,
		authenticated: res.status === 200,
		message: res.data?.message || res.statusText
	};
}

module.exports = { addFile, fetchFileViaGateway, buildGatewayUrl, getGatewayDiagnostics, pinataStatus };
