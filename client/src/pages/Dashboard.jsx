import React, { useEffect, useState, useCallback } from 'react';
import { getPosts, triggerGenerate } from '../api';
import StatusBadge from '../components/StatusBadge';

const s = {
  heading: { fontSize: 22, fontWeight: 700, marginBottom: 20 },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 32 },
  card: { background: '#fff', borderRadius: 10, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  cardLabel: { fontSize: 13, color: '#6b7280', marginBottom: 6 },
  cardValue: { fontSize: 28, fontWeight: 700 },
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  btn: {
    background: '#e94560', color: '#fff', border: 'none', borderRadius: 8,
    padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14,
  },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#6b7280', borderBottom: '1px solid #f3f4f6', background: '#fafafa' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f3f4f6' },
};

function isSameDay(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
}

function isThisWeek(date) {
  const now = new Date();
  const d = new Date(date);
  const diff = now - d;
  return diff >= 0 && diff < 7 * 24 * 60 * 60 * 1000;
}

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => getPosts().then(setPosts), []);

  useEffect(() => { load(); }, [load]);

  const today = new Date();
  const publishedToday = posts.filter(p => p.status === 'published' && isSameDay(new Date(p.publishedAt), today)).length;
  const publishedWeek = posts.filter(p => p.status === 'published' && isThisWeek(p.publishedAt)).length;
  const pending = posts.filter(p => ['pending', 'generating', 'uploading'].includes(p.status)).length;
  const failed = posts.filter(p => p.status === 'failed').length;

  async function handleRun() {
    setRunning(true);
    setMsg('');
    try {
      await triggerGenerate();
      setMsg('Pipeline started! Check History for updates.');
      setTimeout(load, 3000);
    } catch (e) {
      setMsg('Error starting pipeline: ' + e.message);
    } finally {
      setRunning(false);
    }
  }

  const recent = posts.slice(0, 10);

  return (
    <div>
      <div style={s.row}>
        <h1 style={s.heading}>Dashboard</h1>
        <button style={s.btn} onClick={handleRun} disabled={running}>
          {running ? 'Starting…' : 'Run Pipeline Now'}
        </button>
      </div>
      {msg && <p style={{ marginBottom: 16, color: msg.startsWith('Error') ? '#b91c1c' : '#15803d' }}>{msg}</p>}

      <div style={s.cards}>
        <div style={s.card}><div style={s.cardLabel}>Total Posts</div><div style={s.cardValue}>{posts.length}</div></div>
        <div style={s.card}><div style={s.cardLabel}>Published Today</div><div style={s.cardValue}>{publishedToday}</div></div>
        <div style={s.card}><div style={s.cardLabel}>Published This Week</div><div style={s.cardValue}>{publishedWeek}</div></div>
        <div style={s.card}><div style={s.cardLabel}>In Progress</div><div style={s.cardValue}>{pending}</div></div>
        <div style={s.card}><div style={s.cardLabel}>Failed</div><div style={{ ...s.cardValue, color: failed ? '#b91c1c' : '#1a1a1a' }}>{failed}</div></div>
      </div>

      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Recent Posts</h2>
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Topic</th>
            <th style={s.th}>Status</th>
            <th style={s.th}>Caption</th>
            <th style={s.th}>Created</th>
          </tr>
        </thead>
        <tbody>
          {recent.map(post => (
            <tr key={post._id}>
              <td style={s.td}>{post.topic?.title || '—'}</td>
              <td style={s.td}><StatusBadge status={post.status} /></td>
              <td style={{ ...s.td, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {post.caption || '—'}
              </td>
              <td style={s.td}>{new Date(post.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
          {!recent.length && (
            <tr><td style={s.td} colSpan={4}>No posts yet. Run the pipeline or wait for the scheduled run.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
