import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { GIS } from './pages/GIS';
import { Watersheds } from './pages/Watersheds';
import { WatershedDetails } from './pages/WatershedDetails';
import { Projects } from './pages/Projects';
import { ProjectDetails } from './pages/ProjectDetails';
import { Evidence } from './pages/Evidence';
import { SatellitePage } from './pages/Satellite';
import { VerificationPage } from './pages/Verification';
import { AlertsPage } from './pages/Alerts';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="gis" element={<GIS />} />
          <Route path="watersheds" element={<Watersheds />} />
          <Route path="watersheds/:watershedId" element={<WatershedDetails />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:projectId" element={<ProjectDetails />} />
          <Route path="evidence" element={<Evidence />} />
          <Route path="satellite" element={<SatellitePage />} />
          <Route path="verification" element={<VerificationPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
