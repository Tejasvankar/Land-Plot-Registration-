const express = require('express');
const router = express.Router();
const digilockerService = require('../services/digilockerService');
const mockService = require('../services/mockDigilockerService');

const service = process.env.NODE_ENV === 'development' ? mockService : digilockerService;

/**
 * POST /api/digilocker/auth
 * Exchange authorization code for access token
 */
router.post('/auth', async (req, res) => {
  try {
    const { authCode } = req.body;

    if (!authCode) {
      return res.status(400).json({
        success: false,
        message: 'Authorization code is required'
      });
    }

    const accessToken = await service.getAccessToken(authCode);

    res.json({
      success: true,
      accessToken,
      message: 'Authentication successful'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/digilocker/buyer-documents
 * Fetch buyer documents
 */
router.get('/buyer-documents', async (req, res) => {
  try {
    const { accessToken, documentType = 'aadhaar' } = req.query;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const result = await service.getBuyerDocuments(accessToken, documentType);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/digilocker/seller-documents
 * Fetch seller documents
 */
router.get('/seller-documents', async (req, res) => {
  try {
    const { accessToken, documentTypes = 'aadhaar,pan' } = req.query;

    if (!accessToken) {
      return res.status(400).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const types = documentTypes.split(',').map(t => t.trim());
    const result = await service.getSellerDocuments(accessToken, types);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/digilocker/verify
 * Verify document authenticity
 */
router.post('/verify', async (req, res) => {
  try {
    const { accessToken, documentId } = req.body;

    if (!accessToken || !documentId) {
      return res.status(400).json({
        success: false,
        message: 'Access token and document ID are required'
      });
    }

    const result = await service.verifyDocument(accessToken, documentId);

    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
