const express = require('express');
const router = express.Router();
const gatewayRoutes = require('./gatewayRoutes');
const cacheRoutes = require('./cacheRoutes');
const HealthController = require('../controllers/healthController');

router.get('/health', HealthController.check);
router.get('/health/detailed', HealthController.detailed);
router.get('/ready', HealthController.readiness);
router.get('/live', HealthController.liveness);

router.use('/api/gateway', gatewayRoutes);
router.use('/api/cache', cacheRoutes);

module.exports = router;
