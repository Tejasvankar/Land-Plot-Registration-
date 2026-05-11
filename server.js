require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const ipfs = require('./services/ipfsService');

const upload = multer();
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// IPFS helpers
app.get('/api/ipfs/url', (req, res) => {
	const { cid, path = '' } = req.query;
	if (!cid) return res.status(400).json({ success: false, message: 'cid is required' });
	try {
		const url = ipfs.buildGatewayUrl(cid, path);
		res.json({ success: true, url });
	} catch (err) {
		res.status(400).json({ success: false, message: err.message });
	}
});

app.get('/api/ipfs/fetch', async (req, res) => {
	const { cid, path = '' } = req.query;
	if (!cid) return res.status(400).json({ success: false, message: 'cid is required' });
	try {
		const result = await ipfs.fetchFileViaGateway(cid, path, { responseType: 'arraybuffer' });
		const sample = result.data ? Buffer.from(result.data).slice(0, 200).toString('hex') : null;
		res.json({
			success: true,
			status: result.status,
			headers: result.headers,
			url: result.url,
			sampleHex: sample
		});
	} catch (err) {
		res.status(500).json({ success: false, message: err.message });
	}
});

// Stream/proxy a gateway response so you can inspect raw behavior (status + headers + body)
app.get('/api/ipfs/proxy', async (req, res) => {
	const { cid, path = '', gateway } = req.query;
	if (!cid) return res.status(400).json({ success: false, message: 'cid is required' });

	const target = (gateway || process.env.IPFS_GATEWAY_URL || 'https://gateway.pinata.cloud').replace(/\/$/, '');
	const url = `${target}/ipfs/${cid}${path ? `/${path.replace(/^\//, '')}` : ''}`;

	try {
		const r = await axios.get(url, { responseType: 'stream', validateStatus: () => true, timeout: 15000 });
		// If gateway returned success, stream it
		if (r.status >= 200 && r.status < 300) {
			// forward key headers and status
			Object.entries(r.headers || {}).forEach(([k, v]) => res.setHeader(k, v));
			return res.status(r.status).send(r.data.pipe ? r.data : r.data);
		}
		// non-2xx: read small chunk of body and return diagnostics
		let bodyPreview = '';
		if (r.data && r.data.on) {
			// read up to 2000 bytes then destroy
			await new Promise((resolve) => {
				let bufs = [];
				let len = 0;
				r.data.on('data', chunk => {
					bufs.push(chunk);
					len += chunk.length;
					if (len > 2000) {
						r.data.destroy();
					}
				});
				r.data.on('end', () => {
					bodyPreview = Buffer.concat(bufs).slice(0, 2000).toString('utf8');
					resolve();
				});
				r.data.on('error', () => resolve());
			});
		}
		return res.status(502).json({
			success: false,
			message: `Gateway returned ${r.status}`,
			url,
			status: r.status,
			headers: r.headers,
			bodyPreview
		});
	} catch (err) {
		return res.status(502).json({ success: false, message: err.message || String(err), url });
	}
});

// Diagnostics endpoint: compare configured gateway with public gateways
app.get('/api/ipfs/diagnostics', async (req, res) => {
	const { cid, path = '', extraGateways } = req.query;
	if (!cid) return res.status(400).json({ success: false, message: 'cid is required' });
	try {
		const extras = extraGateways ? extraGateways.split(',').map(s => s.trim()).filter(Boolean) : [];
		const diags = await ipfs.getGatewayDiagnostics(cid, path, extras);
		res.json({ success: true, diagnostics: diags });
	} catch (err) {
		res.status(500).json({ success: false, message: err.message });
	}
});

// POST /api/ipfs/upload (multipart/form-data; field 'file', optional 'filename')
app.post('/api/ipfs/upload', upload.single('file'), async (req, res) => {
	const file = req.file;
	const filename = req.body.filename || (file && file.originalname) || 'file';
	if (!file || !file.buffer) return res.status(400).json({ success: false, message: "file is required (field name: 'file')" });
	console.log('Upload request received:', { filename, size: file.size, mimetype: file.mimetype });
	try {
		const result = await ipfs.addFile(file.buffer, filename);
		// result contains cid, size, name, gatewayUrl
		return res.json({ success: true, ...result });
	} catch (err) {
		// Collect helpful debug info (do not include secrets)
		const debug = {};
		if (err.response) {
			debug.status = err.response.status;
			debug.headers = err.response.headers;
			const data = err.response.data;
			debug.bodyPreview = typeof data === 'string'
				? data.slice(0, 2000)
				: (Buffer.isBuffer(data) ? Buffer.from(data).slice(0, 2000).toString('utf8') : JSON.stringify(data).slice(0, 2000));
		} else if (err.body) {
			debug.bodyPreview = String(err.body).slice(0, 2000);
		}
		console.error('IPFS upload failed:', err.message, debug);
		return res.status(500).json({ success: false, message: 'IPFS upload failed', error: err.message, debug });
	}
});

// Simple endpoint to verify file upload is reaching the server (no Infura call)
app.post('/api/ipfs/upload-test', upload.single('file'), (req, res) => {
	const file = req.file;
	if (!file) return res.status(400).json({ success: false, message: "file required (field 'file')" });
	console.log('Upload-test received:', { filename: file.originalname, size: file.size, mimetype: file.mimetype });
	res.json({ success: true, message: 'file received', filename: file.originalname, size: file.size, mimetype: file.mimetype });
});

// Try gateways in order and redirect browser to the first working gateway URL.
// Query params: cid (required), path (optional)
app.get('/api/ipfs/open', async (req, res) => {
	const { cid, path = '' } = req.query;
	if (!cid) return res.status(400).json({ success: false, message: 'cid is required' });

	const gatewaysToTry = [
		(process.env.IPFS_GATEWAY_URL || '').replace(/\/$/, ''),
		'https://gateway.pinata.cloud',
		'https://ipfs.io'
	].filter(Boolean);

	for (const g of gatewaysToTry) {
		try {
			// use fetchFileViaGateway to test status (returns status + url)
			const result = await ipfs.fetchFileViaGateway(cid, path, { responseType: 'arraybuffer', gateway: g, timeout: 10000 });
			if (result.status >= 200 && result.status < 300) {
				// Redirect the browser directly to gateway URL so clicking "Here" opens file in browser
				return res.redirect(result.url);
			}
			// Continue trying other gateways on non-2xx
		} catch (err) {
			// ignore and try next gateway
		}
	}

	// All gateways failed — return diagnostics so you can inspect headers/body
	try {
		const diagnostics = await ipfs.getGatewayDiagnostics(cid, path, []);
		return res.status(502).json({ success: false, message: 'No gateway returned file', diagnostics });
	} catch (err) {
		return res.status(502).json({ success: false, message: 'No gateway returned file and diagnostics failed', error: err.message });
	}
});

// Check Pinata API authentication - confirms connectivity / auth
app.get('/api/ipfs/pinata-test', async (req, res) => {
	try {
		const status = await ipfs.pinataStatus();
		res.json({ success: true, status });
	} catch (err) {
		res.status(502).json({ success: false, message: err.message });
	}
});

// Optional test add to Pinata: performs a tiny add and returns response (only when ?add=true)
app.get('/api/ipfs/pinata-add-test', async (req, res) => {
	try {
		if (req.query.add !== 'true') return res.json({ success: true, message: "Call with ?add=true to actually upload a tiny test file" });
		const buf = Buffer.from(`pinata-test ${Date.now()}`, 'utf8');
		const result = await ipfs.addFile(buf, `pinata-test-${Date.now()}.txt`);
		// returns CID + pinata response info (status/timestamp)
		res.json({ success: true, result });
	} catch (err) {
		res.status(502).json({ success: false, message: err.message, debug: err.response ? { status: err.response.status, headers: err.response.headers, bodyPreview: String(err.response.data).slice(0, 1000) } : undefined });
	}
});

// Start server
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
	console.log(`IPFS gateway: ${process.env.IPFS_GATEWAY_URL || 'https://gateway.pinata.cloud'}`);
});

