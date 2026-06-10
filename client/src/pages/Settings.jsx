import React, { useEffect, useState } from 'react';
import cronstrue from 'cronstrue';
import { getSettings, updateSettings } from '../api';

const s = {
  heading: { fontSize: 22, fontWeight: 700, marginBottom: 20 },
  card: { background: '#fff', borderRadius: 10, padding: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', maxWidth: 520 },
  field: { marginBottom: 20 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, width: '100%' },
  hint: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  btn: { background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, cursor: 'pointer', fontSize: 14 },
  success: { color: '#15803d', fontSize: 14, marginTop: 12 },
  error: { color: '#b91c1c', fontSize: 14, marginTop: 12 },
};

function cronDescription(expr) {
  try { return cronstrue.toString(expr); }
  catch { return 'Invalid cron expression'; }
}

export default function Settings() {
  const [form, setForm] = useState({ cronSchedule: '', postsPerRun: 1, defaultNiche: '' });
  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    getSettings().then(s => setForm({ cronSchedule: s.cronSchedule, postsPerRun: s.postsPerRun, defaultNiche: s.defaultNiche || '' }));
  }, []);

  function set(key, value) { setForm(f => ({ ...f, [key]: value })); }

  async function handleSave(e) {
    e.preventDefault();
    setMsg('');
    try {
      await updateSettings(form);
      setMsg('Settings saved successfully.'); setIsError(false);
    } catch (err) {
      const detail = err.response?.data?.error || err.message;
      setMsg('Error: ' + detail); setIsError(true);
    }
  }

  return (
    <div>
      <h1 style={s.heading}>Settings</h1>
      <form style={s.card} onSubmit={handleSave}>
        <div style={s.field}>
          <label style={s.label}>Cron Schedule</label>
          <input
            style={s.input}
            value={form.cronSchedule}
            onChange={e => set('cronSchedule', e.target.value)}
            placeholder="0 9 * * 1,3,5"
          />
          <div style={s.hint}>{cronDescription(form.cronSchedule)}</div>
          <div style={{ ...s.hint, marginTop: 2 }}>Default: <code>0 9 * * 1,3,5</code> = Mon, Wed, Fri at 9 AM</div>
        </div>

        <div style={s.field}>
          <label style={s.label}>Posts Per Run</label>
          <input
            style={{ ...s.input, width: 100 }}
            type="number"
            min={1}
            max={10}
            value={form.postsPerRun}
            onChange={e => set('postsPerRun', parseInt(e.target.value, 10))}
          />
          <div style={s.hint}>How many topics to process on each scheduled run (1–10)</div>
        </div>

        <div style={s.field}>
          <label style={s.label}>Default Niche</label>
          <input
            style={s.input}
            value={form.defaultNiche}
            onChange={e => set('defaultNiche', e.target.value)}
            placeholder="lifestyle"
          />
          <div style={s.hint}>Used as fallback niche when topics don't specify one</div>
        </div>

        <button type="submit" style={s.btn}>Save Settings</button>
        {msg && <div style={isError ? s.error : s.success}>{msg}</div>}
      </form>
    </div>
  );
}
