import React from 'react';

const config = {
  pending:    { bg: '#e5e7eb', color: '#6b7280', label: 'Pending' },
  generating: { bg: '#dbeafe', color: '#1d4ed8', label: 'Generating' },
  uploading:  { bg: '#fef9c3', color: '#b45309', label: 'Uploading' },
  published:  { bg: '#dcfce7', color: '#15803d', label: 'Published' },
  failed:     { bg: '#fee2e2', color: '#b91c1c', label: 'Failed' },
};

export default function StatusBadge({ status }) {
  const { bg, color, label } = config[status] || { bg: '#f3f4f6', color: '#374151', label: status };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: 99,
      fontSize: 12,
      fontWeight: 600,
      background: bg,
      color,
    }}>
      {label}
    </span>
  );
}
