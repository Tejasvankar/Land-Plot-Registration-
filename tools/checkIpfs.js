require('dotenv').config();
const ipfs = require('../services/ipfsService');

async function main() {
	const args = process.argv.slice(2);
	if (args.length === 0) {
		console.error('Usage: node tools/checkIpfs.js <CID> [path] [--diagnostics] [--extra <comma,separated,gateways>]');
		process.exit(1);
	}
	const cid = args[0];
	const path = args[1] && !args[1].startsWith('--') ? args[1] : '';
	const diagnostics = args.includes('--diagnostics');
	// parse extra gateways flag
	const extraFlagIndex = args.findIndex(a => a === '--extra' || a === '--extra-gateways');
	let extraGateways = [];
	if (extraFlagIndex >= 0 && args[extraFlagIndex + 1]) {
		extraGateways = args[extraFlagIndex + 1].split(',').map(s => s.trim()).filter(Boolean);
	}

	try {
		if (diagnostics) {
			const diags = await ipfs.getGatewayDiagnostics(cid, path, extraGateways);
			console.log('Gateway diagnostics:');
			for (const d of diags) {
				console.log('---');
				console.log('Gateway:', d.gateway);
				console.log('URL:', d.url);
				if (d.error) {
					console.log('Error:', d.error);
				} else {
					console.log('Status:', d.status);
					console.log('Content-Type:', d.headers && d.headers['content-type']);
					console.log('Preview (truncated):', d.bodyPreview ? d.bodyPreview.slice(0, 2000) : '<no body>');
				}
			}
			return;
		}

		const res = await ipfs.fetchFileViaGateway(cid, path);
		console.log('Result:', res.status, res.url);
		if (res.status >= 200 && res.status < 300) {
			console.log('Success. Content-Type:', res.headers['content-type'] || 'unknown');
			console.log('First 200 bytes (hex):', Buffer.from(res.data).slice(0, 200).toString('hex'));
		} else {
			console.error('Gateway error:', res.status);
			console.error('Headers:', res.headers);
			console.error('Body preview:', res.bodyPreview || '<no preview>');
			console.error('Try: node tools/checkIpfs.js', cid, path, '--diagnostics');
		}
	} catch (err) {
		console.error('Error:', err.message || err);
	}
}

main();
