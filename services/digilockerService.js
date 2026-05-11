const axios = require('axios');
const qs = require('querystring');

class DigiLockerService {
	constructor() {
		this.baseUrl = process.env.DIGILOCKER_BASE_URL;
		this.clientId = process.env.DIGILOCKER_CLIENT_ID;
		this.clientSecret = process.env.DIGILOCKER_CLIENT_SECRET;
		this.redirectUri = process.env.DIGILOCKER_REDIRECT_URI;
		this.enabled = process.env.DIGILOCKER_ENABLED === 'true';
	}

	/**
	 * Authenticate with DigiLocker using authorization code
	 */
	async getAccessToken(authCode) {
		if (!this.enabled) throw new Error('DigiLocker not enabled');
		if (!authCode) throw new Error('authCode required');

		const body = qs.stringify({
			grant_type: 'authorization_code',
			code: authCode,
			client_id: this.clientId,
			client_secret: this.clientSecret,
			redirect_uri: this.redirectUri
		});

		const res = await axios.post(`${this.baseUrl}/oauth/token`, body, {
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
		});
		return res.data.access_token;
	}

	/**
	 * Fetch documents for buyer (Aadhaar or PAN)
	 */
	async getBuyerDocuments(accessToken, documentType = 'aadhaar') {
		if (!this.enabled) throw new Error('DigiLocker not enabled');
		const res = await axios.get(`${this.baseUrl}/documents`, {
			headers: { Authorization: `Bearer ${accessToken}` },
			params: { doc_type: documentType }
		});
		return { success: true, documents: res.data.documents || [], message: 'Buyer documents fetched' };
	}

	/**
	 * Fetch documents for seller (Aadhaar, PAN, Property docs)
	 */
	async getSellerDocuments(accessToken, documentTypes = ['aadhaar', 'pan']) {
		if (!this.enabled) throw new Error('DigiLocker not enabled');
		const documents = {};
		for (const t of documentTypes) {
			const r = await axios.get(`${this.baseUrl}/documents`, {
				headers: { Authorization: `Bearer ${accessToken}` },
				params: { doc_type: t }
			});
			documents[t] = r.data.documents || [];
		}
		return { success: true, documents, message: 'Seller documents fetched' };
	}

	/**
	 * Verify document authenticity
	 */
	async verifyDocument(accessToken, documentId) {
		if (!this.enabled) throw new Error('DigiLocker not enabled');
		const res = await axios.post(`${this.baseUrl}/documents/${documentId}/verify`, {}, {
			headers: { Authorization: `Bearer ${accessToken}` }
		});
		return { success: true, verified: res.data.verified, message: 'Document verification completed' };
	}
}

module.exports = new DigiLockerService();
