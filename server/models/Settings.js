const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  cronSchedule: { type: String, default: '0 9 * * 1,3,5' },
  postsPerRun: { type: Number, default: 1, min: 1, max: 10 },
  defaultNiche: { type: String, default: 'lifestyle' },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
