require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const { connectDB } = require('./config/db');
const Settings = require('./models/Settings');
const pipelineService = require('./services/pipelineService');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/topics', require('./routes/topics'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/generate', require('./routes/generate'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

let cronJob = null;

async function reschedule() {
  const settings = await Settings.findOne() || await Settings.create({});
  if (cronJob) cronJob.stop();
  cronJob = cron.schedule(settings.cronSchedule, () => {
    console.log('Cron triggered pipeline run');
    pipelineService.runPipeline().catch(err =>
      console.error('Scheduled pipeline error:', err.message)
    );
  });
  console.log(`Cron scheduled: ${settings.cronSchedule}`);
}

app.locals.reschedule = reschedule;

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => reschedule())
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Startup error:', err);
    process.exit(1);
  });
