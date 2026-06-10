const axios = require('axios');
const { withRetry } = require('../utils/retry');

const API_VERSION = () => process.env.META_API_VERSION || 'v19.0';
const IG_USER_ID = () => process.env.INSTAGRAM_USER_ID;
const ACCESS_TOKEN = () => process.env.INSTAGRAM_ACCESS_TOKEN;

const BASE_URL = () => `https://graph.facebook.com/${API_VERSION()}`;

const CONTAINER_POLL_INTERVAL_MS = 5000;
const CONTAINER_POLL_TIMEOUT_MS = 5 * 60 * 1000;

async function createReelContainer(videoUrl, caption) {
  const res = await withRetry(() =>
    axios.post(`${BASE_URL()}/${IG_USER_ID()}/media`, {
      media_type: 'REELS',
      video_url: videoUrl,
      caption,
      access_token: ACCESS_TOKEN(),
    })
  );
  return res.data.id;
}

async function pollContainerStatus(containerId) {
  const res = await axios.get(`${BASE_URL()}/${containerId}`, {
    params: { fields: 'status_code,status', access_token: ACCESS_TOKEN() },
  });
  return res.data;
}

async function waitForContainer(containerId) {
  const deadline = Date.now() + CONTAINER_POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, CONTAINER_POLL_INTERVAL_MS));

    const container = await withRetry(() => pollContainerStatus(containerId));

    if (container.status_code === 'FINISHED') return;

    if (container.status_code === 'ERROR' || container.status_code === 'EXPIRED') {
      throw new Error(`Instagram container ${containerId} status: ${container.status_code}`);
    }
  }

  throw new Error(`Instagram container ${containerId} timed out`);
}

async function publishContainer(containerId) {
  const res = await withRetry(() =>
    axios.post(`${BASE_URL()}/${IG_USER_ID()}/media_publish`, {
      creation_id: containerId,
      access_token: ACCESS_TOKEN(),
    })
  );
  return res.data.id;
}

async function publishReel(videoUrl, caption) {
  const containerId = await createReelContainer(videoUrl, caption);
  await waitForContainer(containerId);
  const mediaId = await publishContainer(containerId);
  return { containerId, mediaId };
}

module.exports = { publishReel };
