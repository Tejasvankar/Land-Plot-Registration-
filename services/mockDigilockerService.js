/**
 * Mock DigiLocker Service for Development & Testing
 */
class MockDigiLockerService {
	constructor() {
		this.mockDocuments = {
			aadhaar: [{ id: 'doc_001', name: 'Aadhaar Card', type: 'aadhaar', issuer: 'UIDAI', verified: true }],
			pan: [{ id: 'doc_002', name: 'PAN Card', type: 'pan', issuer: 'Income Tax', verified: true }],
			property_deed: [{ id: 'doc_003', name: 'Property Deed', type: 'property_deed', issuer: 'Land Registry', verified: true }]
		};
	}

	async getAccessToken(authCode) {
		return `mock_token_${Date.now()}`;
	}

	async getBuyerDocuments(accessToken, documentType = 'aadhaar') {
		return { success: true, documents: this.mockDocuments[documentType] || [], message: 'Mock buyer documents' };
	}

	async getSellerDocuments(accessToken, documentTypes = ['aadhaar', 'pan']) {
		const docs = {};
		documentTypes.forEach(t => (docs[t] = this.mockDocuments[t] || []));
		return { success: true, documents: docs, message: 'Mock seller documents' };
	}

	async verifyDocument(accessToken, documentId) {
		return { success: true, verified: true, message: 'Mock verified' };
	}
}

module.exports = new MockDigiLockerService();
