import React, { useState } from 'react';
import { glossaryAPI } from '../services/api';

const UploadGlossary: React.FC = () => {
  const [uploadStatus, setUploadStatus] = useState('');
  const [manualForm, setManualForm] = useState({
    name: '',
    definition: '',
    businessOwner: '',
    domain: ''
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus('Processing file...');

    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const rawText = await file.text();
        const parsedTerms = JSON.parse(rawText);

        if (!Array.isArray(parsedTerms)) {
          throw new Error('JSON glossary file must contain an array of terms');
        }

        const response = await glossaryAPI.importTerms(parsedTerms);
        const summary = response.data.data;
        setUploadStatus(
          `✅ Imported ${summary.count} terms (${summary.inserted} new, ${summary.updated} updated)`
        );
      } else {
        setUploadStatus('❌ Only JSON glossary import is supported in this prototype');
      }

      setTimeout(() => setUploadStatus(''), 3000);
    } catch (error) {
      setUploadStatus('❌ Error uploading file');
    }
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await glossaryAPI.createTerm(manualForm);
      setManualForm({ name: '', definition: '', businessOwner: '', domain: '' });
      setUploadStatus('✅ Term added successfully');
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (error) {
      setUploadStatus('❌ Error adding term');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload / Ingest Glossary</h1>

      {uploadStatus && (
        <div className={`mb-6 p-4 rounded-lg ${
          uploadStatus.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {uploadStatus}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* File Upload */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Upload CSV/Excel</h2>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition">
            <div className="text-4xl mb-2">📁</div>
            <input
              type="file"
              accept=".json,.csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              <p className="text-lg font-semibold text-gray-900 mb-1">
                Drop your file here or click to select
              </p>
              <p className="text-sm text-gray-600">JSON, CSV, Excel (.xlsx, .xls)</p>
            </label>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Expected JSON format:</strong> name, domain, definition, table, column.
              CSV and Excel are not wired yet in this prototype.
            </p>
          </div>
        </div>

        {/* Manual Add */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Manually Add Term</h2>
          <form onSubmit={handleManualAdd} className="space-y-4">
            <input
              type="text"
              placeholder="Term Name *"
              className="input"
              value={manualForm.name}
              onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Definition *"
              className="input"
              rows={3}
              value={manualForm.definition}
              onChange={(e) => setManualForm({ ...manualForm, definition: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Business Owner"
              className="input"
              value={manualForm.businessOwner}
              onChange={(e) => setManualForm({ ...manualForm, businessOwner: e.target.value })}
            />
            <input
              type="text"
              placeholder="Domain"
              className="input"
              value={manualForm.domain}
              onChange={(e) => setManualForm({ ...manualForm, domain: e.target.value })}
            />
            <button type="submit" className="btn btn-primary w-full">
              Add Term
            </button>
          </form>
        </div>
      </div>

      {/* Instructions */}
      <div className="card mt-8">
        <h2 className="text-xl font-semibold mb-4">Upload Instructions</h2>
        <div className="space-y-3 text-gray-700">
          <p>
            <strong>1. Prepare Your File:</strong> Use a JSON array of glossary terms with
            fields like name, domain, definition, table, and column.
          </p>
          <p>
            <strong>2. Upload:</strong> Drag and drop your file or click to select from your
            computer.
          </p>
          <p>
            <strong>3. Validation:</strong> The system will validate all entries and flag
            duplicates or conflicts automatically.
          </p>
          <p>
            <strong>4. Review:</strong> Check the Conflict Detection page to see AI-detected
            issues and recommendations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadGlossary;
