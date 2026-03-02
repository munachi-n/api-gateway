const express = require('express');
const router = express.Router();
const CacheController = require('../controllers/cacheController');

router.get('/stats', CacheController.getStats);
router.post('/clear', CacheController.clearCache);
router.post('/cleanup', CacheController.cleanupExpired);

module.exports = router;
