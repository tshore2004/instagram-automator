const express = require('express');
const router = express.Router();
const cron = require('node-cron');
const Settings = require('../models/Settings');

router.get('/', async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json(settings);
});

router.put('/', async (req, res) => {
  const { cronSchedule, postsPerRun, defaultNiche } = req.body;

  if (cronSchedule && !cron.validate(cronSchedule)) {
    return res.status(400).json({ error: 'Invalid cron expression' });
  }

  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});

  if (cronSchedule !== undefined) settings.cronSchedule = cronSchedule;
  if (postsPerRun !== undefined) settings.postsPerRun = postsPerRun;
  if (defaultNiche !== undefined) settings.defaultNiche = defaultNiche;

  await settings.save();

  req.app.locals.reschedule && req.app.locals.reschedule();

  res.json(settings);
});

module.exports = router;
