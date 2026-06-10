const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');

router.get('/', async (req, res) => {
  const topics = await Topic.find().sort({ createdAt: -1 });
  res.json(topics);
});

router.post('/', async (req, res) => {
  const { title, niche, active } = req.body;
  if (!title || !niche) return res.status(400).json({ error: 'title and niche are required' });
  const topic = await Topic.create({ title, niche, active: active !== false });
  res.status(201).json(topic);
});

router.post('/bulk', async (req, res) => {
  const { topics } = req.body;
  if (!Array.isArray(topics) || !topics.length) {
    return res.status(400).json({ error: 'topics array is required' });
  }
  const docs = topics.map(t => ({ title: t.title, niche: t.niche, active: t.active !== false }));
  const created = await Topic.insertMany(docs);
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!topic) return res.status(404).json({ error: 'Topic not found' });
  res.json(topic);
});

router.delete('/:id', async (req, res) => {
  const topic = await Topic.findByIdAndDelete(req.params.id);
  if (!topic) return res.status(404).json({ error: 'Topic not found' });
  res.json({ deleted: true });
});

module.exports = router;
