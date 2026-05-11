import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import GlossaryTerms from './pages/GlossaryTerms';
import EditGlossaryTerm from './pages/EditGlossaryTerm';
import UploadGlossary from './pages/UploadGlossary';
import ConflictDetection from './pages/ConflictDetection';
import ReviewQueue from './pages/ReviewQueue';
import AuditTrail from './pages/AuditTrail';
import NLtoSQLContext from './pages/NLtoSQLContext';
import SettingsAIConfiguration from './pages/SettingsAIConfiguration';
import './styles/globals.css';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-gray-100">
        <Navigation />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/glossary" element={<GlossaryTerms />} />
            <Route path="/glossary/:id/edit" element={<EditGlossaryTerm />} />
            <Route path="/upload" element={<UploadGlossary />} />
            <Route path="/conflicts" element={<ConflictDetection />} />
            <Route path="/review-queue" element={<ReviewQueue />} />
            <Route path="/audit-trail" element={<AuditTrail />} />
            <Route path="/nl-to-sql" element={<NLtoSQLContext />} />
            <Route path="/settings" element={<SettingsAIConfiguration />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
