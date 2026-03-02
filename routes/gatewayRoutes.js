const express = require('express');
const router = express.Router();
const GatewayController = require('../controllers/gatewayController');
const apiKeyAuth = require('../middlewares/apiKeyAuth');

// GET /api/gateway/providers - List available providers
router.get('/providers', GatewayController.listProviders);

// ALL /api/gateway/:provider/* - Forward to provider
router.all('/:provider/*', apiKeyAuth, GatewayController.forwardRequest);

module.exports = router;
