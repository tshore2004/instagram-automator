const Topic = require('../models/Topic');
const Post = require('../models/Post');
const Settings = require('../models/Settings');
const claudeService = require('./claudeService');
const higgsfieldService = require('./higgsfieldService');
const instagramService = require('./instagramService');

async function processPost(post, topic) {
  try {
    await Post.findByIdAndUpdate(post._id, { status: 'generating' });

    const { script, caption, hashtags } = await claudeService.generateContent(topic.title, topic.niche);
    await Post.findByIdAndUpdate(post._id, { script, caption, hashtags });

    const videoPrompt = `Create a ${topic.niche} video about: ${topic.title}. ${script.slice(0, 300)}`;
    const { jobId, videoUrl } = await higgsfieldService.generateVideo(videoPrompt);
    await Post.findByIdAndUpdate(post._id, {
      higgsfieldJobId: jobId,
      videoUrl,
      status: 'uploading',
    });

    const fullCaption = `${caption}\n\n${hashtags.map(h => `#${h}`).join(' ')}`;
    const { containerId, mediaId } = await instagramService.publishReel(videoUrl, fullCaption);

    await Post.findByIdAndUpdate(post._id, {
      instagramContainerId: containerId,
      instagramMediaId: mediaId,
      status: 'published',
      publishedAt: new Date(),
    });

    console.log(`Post ${post._id} published as Instagram media ${mediaId}`);
  } catch (err) {
    console.error(`Post ${post._id} failed:`, err.message);
    await Post.findByIdAndUpdate(post._id, {
      status: 'failed',
      errorMessage: err.message,
    });
  }
}

async function runPipeline() {
  console.log('Pipeline run started at', new Date().toISOString());

  const settings = await Settings.findOne() || await Settings.create({});
  const { postsPerRun, defaultNiche } = settings;

  const topics = await Topic.find({ active: true }).lean();
  if (!topics.length) {
    console.log('No active topics — skipping pipeline run');
    return;
  }

  const shuffled = topics.sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, postsPerRun);

  for (const topic of selected) {
    const post = await Post.create({
      topic: topic._id,
      status: 'pending',
      scheduledAt: new Date(),
    });
    await processPost(post, topic);
  }

  console.log('Pipeline run completed at', new Date().toISOString());
}

module.exports = { runPipeline };
