import React, { useEffect, useState, useRef } from 'react';
import { getTopics, createTopic, updateTopic, deleteTopic, bulkCreateTopics } from '../api';

const s = {
  heading: { fontSize: 22, fontWeight: 700, marginBottom: 20 },
  row: { display: 'flex', gap: 12, alignItems: 'flex-end', marginBottom: 24, flexWrap: 'wrap' },
  label: { display: 'block', fontSize: 13, color: '#6b7280', marginBottom: 4 },
  input: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, width: 200 },
  btn: { padding: '8px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 14, border: 'none' },
  btnPrimary: { background: '#1a1a2e', color: '#fff' },
  btnDanger: { background: '#fee2e2', color: '#b91c1c' },
  btnGhost: { background: '#f3f4f6', color: '#374151' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#6b7280', borderBottom: '1px solid #f3f4f6', background: '#fafafa' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f3f4f6' },
};

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [title, setTitle] = useState('');
  const [niche, setNiche] = useState('');
  const [editing, setEditing] = useState(null);
  const fileRef = useRef();

  const load = () => getTopics().then(setTopics);
  useEffect(() => { load(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title || !niche) return;
    await createTopic({ title, niche });
    setTitle(''); setNiche('');
    load();
  }

  async function handleToggle(topic) {
    await updateTopic(topic._id, { active: !topic.active });
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this topic?')) return;
    await deleteTopic(id);
    load();
  }

  async function handleEdit(topic) {
    const t = window.prompt('New title:', topic.title);
    if (t === null) return;
    const n = window.prompt('New niche:', topic.niche);
    if (n === null) return;
    await updateTopic(topic._id, { title: t, niche: n });
    load();
  }

  async function handleCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.trim().split('\n').slice(1);
    const parsed = lines.map(line => {
      const [t, n] = line.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
      return { title: t, niche: n || 'general' };
    }).filter(x => x.title);
    if (!parsed.length) return alert('No valid rows found');
    await bulkCreateTopics(parsed);
    load();
    e.target.value = '';
  }

  return (
    <div>
      <h1 style={s.heading}>Topics</h1>

      <form onSubmit={handleAdd} style={s.row}>
        <div>
          <label style={s.label}>Title</label>
          <input style={s.input} value={title} onChange={e => setTitle(e.target.value)} placeholder="Morning routine tips" />
        </div>
        <div>
          <label style={s.label}>Niche</label>
          <input style={s.input} value={niche} onChange={e => setNiche(e.target.value)} placeholder="fitness" />
        </div>
        <button type="submit" style={{ ...s.btn, ...s.btnPrimary }}>Add Topic</button>
        <button type="button" style={{ ...s.btn, ...s.btnGhost }} onClick={() => fileRef.current.click()}>
          Import CSV
        </button>
        <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleCSV} />
      </form>

      <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 16 }}>
        CSV format: <code>title,niche</code> (first row treated as header)
      </p>

      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Title</th>
            <th style={s.th}>Niche</th>
            <th style={s.th}>Active</th>
            <th style={s.th}>Created</th>
            <th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {topics.map(topic => (
            <tr key={topic._id}>
              <td style={s.td}>{topic.title}</td>
              <td style={s.td}>{topic.niche}</td>
              <td style={s.td}>
                <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={topic.active}
                    onChange={() => handleToggle(topic)}
                  />
                  {topic.active ? 'Yes' : 'No'}
                </label>
              </td>
              <td style={s.td}>{new Date(topic.createdAt).toLocaleDateString()}</td>
              <td style={s.td}>
                <span style={{ display: 'flex', gap: 8 }}>
                  <button style={{ ...s.btn, ...s.btnGhost, padding: '4px 12px' }} onClick={() => handleEdit(topic)}>Edit</button>
                  <button style={{ ...s.btn, ...s.btnDanger, padding: '4px 12px' }} onClick={() => handleDelete(topic._id)}>Delete</button>
                </span>
              </td>
            </tr>
          ))}
          {!topics.length && (
            <tr><td style={s.td} colSpan={5}>No topics yet. Add one above or import a CSV.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
