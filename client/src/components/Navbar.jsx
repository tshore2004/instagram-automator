import React from 'react';
import { NavLink } from 'react-router-dom';

const styles = {
  nav: {
    background: '#1a1a2e',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    height: 56,
  },
  brand: {
    color: '#e94560',
    fontWeight: 700,
    fontSize: 18,
    marginRight: 24,
    textDecoration: 'none',
  },
  link: {
    color: '#aaa',
    textDecoration: 'none',
    padding: '6px 14px',
    borderRadius: 6,
    fontSize: 14,
    transition: 'background 0.15s',
  },
  active: {
    color: '#fff',
    background: 'rgba(255,255,255,0.1)',
  },
};

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/topics', label: 'Topics' },
  { to: '/history', label: 'History' },
  { to: '/settings', label: 'Settings' },
];

export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <a href="/" style={styles.brand}>📱 IG Pipeline</a>
      {links.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.active : {}) })}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
