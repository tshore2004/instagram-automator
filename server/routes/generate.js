const express = require('express');
const router = express.Router();
const pipelineService = require('../services/pipelineService');

router.post('/', async (req, res) => {
  res.json({ started: true, startedAt: new Date().toISOString() });
  pipelineService.runPipeline().catch(err =>
    console.error('Pipeline error:', err.message)
  );
});

module.exports = router;
