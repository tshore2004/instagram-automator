import React, { useEffect, useState } from 'react';
import { getPosts } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['', 'pending', 'generating', 'uploading', 'published', 'failed'];

const s = {
  heading: { fontSize: 22, fontWeight: 700, marginBottom: 20 },
  toolbar: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 },
  select: { padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#6b7280', borderBottom: '1px solid #f3f4f6', background: '#fafafa' },
  td: { padding: '12px 16px', fontSize: 14, borderBottom: '1px solid #f3f4f6', verticalAlign: 'top' },
  expandBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 14 },
  detail: { background: '#fafafa', padding: '16px', borderRadius: 8, marginTop: 8 },
  detailLabel: { fontSize: 12, color: '#6b7280', fontWeight: 600, marginTop: 10, marginBottom: 2 },
};

export default function History() {
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('');
  const [expanded, setExpanded] = useState(new Set());

  useEffect(() => {
    getPosts(filter ? { status: filter } : {}).then(setPosts);
  }, [filter]);

  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div>
      <h1 style={s.heading}>History</h1>
      <div style={s.toolbar}>
        <label style={{ fontSize: 14, color: '#6b7280' }}>Filter by status:</label>
        <select style={s.select} value={filter} onChange={e => setFilter(e.target.value)}>
          {STATUSES.map(st => (
            <option key={st} value={st}>{st || 'All'}</option>
          ))}
        </select>
        <span style={{ fontSize: 13, color: '#9ca3af' }}>{posts.length} posts</span>
      </div>

      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}></th>
            <th style={s.th}>Topic</th>
            <th style={s.th}>Status</th>
            <th style={s.th}>Published</th>
            <th style={s.th}>Created</th>
          </tr>
        </thead>
        <tbody>
          {posts.map(post => (
            <React.Fragment key={post._id}>
              <tr>
                <td style={s.td}>
                  <button style={s.expandBtn} onClick={() => toggle(post._id)}>
                    {expanded.has(post._id) ? '▾' : '▸'}
                  </button>
                </td>
                <td style={s.td}>{post.topic?.title || '—'}</td>
                <td style={s.td}><StatusBadge status={post.status} /></td>
                <td style={s.td}>{post.publishedAt ? new Date(post.publishedAt).toLocaleString() : '—'}</td>
                <td style={s.td}>{new Date(post.createdAt).toLocaleString()}</td>
              </tr>
              {expanded.has(post._id) && (
                <tr>
                  <td colSpan={5} style={{ ...s.td, padding: '0 16px 16px' }}>
                    <div style={s.detail}>
                      {post.errorMessage && (
                        <>
                          <div style={s.detailLabel}>Error</div>
                          <div style={{ color: '#b91c1c' }}>{post.errorMessage}</div>
                        </>
                      )}
                      {post.script && (
                        <>
                          <div style={s.detailLabel}>Script</div>
                          <div style={{ whiteSpace: 'pre-wrap' }}>{post.script}</div>
                        </>
                      )}
                      {post.caption && (
                        <>
                          <div style={s.detailLabel}>Caption</div>
                          <div>{post.caption}</div>
                        </>
                      )}
                      {post.hashtags?.length > 0 && (
                        <>
                          <div style={s.detailLabel}>Hashtags</div>
                          <div style={{ color: '#1d4ed8' }}>{post.hashtags.map(h => `#${h}`).join(' ')}</div>
                        </>
                      )}
                      {post.videoUrl && (
                        <>
                          <div style={s.detailLabel}>Video URL</div>
                          <a href={post.videoUrl} target="_blank" rel="noreferrer" style={{ color: '#1d4ed8', wordBreak: 'break-all' }}>
                            {post.videoUrl}
                          </a>
                        </>
                      )}
                      {post.instagramMediaId && (
                        <>
                          <div style={s.detailLabel}>Instagram Media ID</div>
                          <div>{post.instagramMediaId}</div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
          {!posts.length && (
            <tr><td style={s.td} colSpan={5}>No posts found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
