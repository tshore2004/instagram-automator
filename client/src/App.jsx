import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Topics from './pages/Topics';
import History from './pages/History';
import Settings from './pages/Settings';

const styles = {
  layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  main: { flex: 1, maxWidth: 1100, width: '100%', margin: '0 auto', padding: '24px 16px' },
};

export default function App() {
  return (
    <BrowserRouter>
      <div style={styles.layout}>
        <Navbar />
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/topics" element={<Topics />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
