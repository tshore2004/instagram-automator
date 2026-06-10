const axios = require('axios');
const { withRetry } = require('../utils/retry');

const BASE_URL = process.env.HIGGSFIELD_API_URL || 'https://api.higgsfield.ai';
const API_KEY = () => process.env.HIGGSFIELD_API_KEY;

const POLL_INTERVAL_MS = 5000;
const POLL_TIMEOUT_MS = 10 * 60 * 1000;

function headers() {
  return { Authorization: `Bearer ${API_KEY()}`, 'Content-Type': 'application/json' };
}

async function createVideoJob(prompt) {
  const res = await withRetry(() =>
    axios.post(
      `${BASE_URL}/v1/videos`,
      { text: prompt, aspect_ratio: '9:16' },
      { headers: headers() }
    )
  );
  return res.data.id || res.data.job_id;
}

async function pollJobStatus(jobId) {
  const res = await axios.get(`${BASE_URL}/v1/videos/${jobId}`, { headers: headers() });
  return res.data;
}

async function generateVideo(prompt) {
  const jobId = await createVideoJob(prompt);
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));

    const job = await withRetry(() => pollJobStatus(jobId));
    const status = (job.status || '').toLowerCase();

    if (status === 'completed' || status === 'succeeded' || status === 'done') {
      const videoUrl = job.video_url || job.output_url || job.url;
      if (!videoUrl) throw new Error(`Higgsfield job ${jobId} completed but no video URL returned`);
      return { jobId, videoUrl };
    }

    if (status === 'failed' || status === 'error') {
      throw new Error(`Higgsfield job ${jobId} failed: ${job.error || job.message || 'unknown error'}`);
    }
  }

  throw new Error(`Higgsfield job ${jobId} timed out after ${POLL_TIMEOUT_MS / 1000}s`);
}

module.exports = { generateVideo, createVideoJob, pollJobStatus };
