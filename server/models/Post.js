const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  script: String,
  caption: String,
  hashtags: [String],
  videoUrl: String,
  higgsfieldJobId: String,
  instagramContainerId: String,
  instagramMediaId: String,
  status: {
    type: String,
    enum: ['pending', 'generating', 'uploading', 'published', 'failed'],
    default: 'pending',
  },
  errorMessage: String,
  scheduledAt: Date,
  publishedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
