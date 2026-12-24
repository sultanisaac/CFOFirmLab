import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPage } from './pages/AdminPage';
import { BookCallPage } from './pages/BookCallPage';
import { HomePage } from './pages/HomePage';
import { PortalLoginPage } from './pages/PortalLoginPage';
import { PortalPage } from './pages/PortalPage';
import { RetainerPage } from './pages/RetainerPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookCallPage />} />
        <Route path="/retainer" element={<RetainerPage />} />
        <Route path="/portal/login" element={<PortalLoginPage />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
