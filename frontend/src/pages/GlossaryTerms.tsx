import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { glossaryAPI } from '../services/api';

interface Term {
  id: string;
  name: string;
  definition: string;
  business_owner: string;
  domain: string;
  synonyms: string[];
  acronyms: string[];
  kpi_formula: string;
  sql_logic: string;
}

const GlossaryTerms: React.FC = () => {
  const navigate = useNavigate();
  const [terms, setTerms] = useState<Term[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    definition: '',
    businessOwner: '',
    domain: '',
    dataSourceTableColumn: '',
    synonyms: '',
    acronyms: '',
    kpiFormula: '',
    sqlLogic: ''
  });

  useEffect(() => {
    const loadTerms = async () => {
      try {
        const res = await glossaryAPI.getAllTerms();
        setTerms(res.data.data);
      } catch (error) {
        console.error('Error loading terms:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTerms();
  }, []);

  const handleCreateTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await glossaryAPI.createTerm({
        name: formData.name,
        definition: formData.definition,
        businessOwner: formData.businessOwner,
        domain: formData.domain,
        dataSourceTableColumn: formData.dataSourceTableColumn,
        synonyms: formData.synonyms.split(',').map((s) => s.trim()),
        acronyms: formData.acronyms.split(',').map((a) => a.trim()),
        kpiFormula: formData.kpiFormula,
        sqlLogic: formData.sqlLogic
      });

      // Reload terms
      const res = await glossaryAPI.getAllTerms();
      setTerms(res.data.data);
      setShowForm(false);
      setFormData({
        name: '',
        definition: '',
        businessOwner: '',
        domain: '',
        dataSourceTableColumn: '',
        synonyms: '',
        acronyms: '',
        kpiFormula: '',
        sqlLogic: ''
      });
    } catch (error) {
      console.error('Error creating term:', error);
    }
  };

  const filteredTerms = terms.filter((term) =>
    term.name.toLowerCase().includes(filter.toLowerCase()) ||
    term.definition.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) {
    return <div className="p-8">Loading glossary terms...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Glossary Terms</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? '✕ Cancel' : '+ Add Term'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 bg-blue-50">
          <h2 className="text-xl font-semibold mb-4">New Glossary Term</h2>
          <form onSubmit={handleCreateTerm} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Term Name *"
                className="input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Domain"
                className="input"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              />
            </div>
            <textarea
              placeholder="Definition *"
              className="input"
              rows={3}
              value={formData.definition}
              onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Business Owner"
                className="input"
                value={formData.businessOwner}
                onChange={(e) => setFormData({ ...formData, businessOwner: e.target.value })}
              />
              <input
                type="text"
                placeholder="Data Source/Table/Column"
                className="input"
                value={formData.dataSourceTableColumn}
                onChange={(e) =>
                  setFormData({ ...formData, dataSourceTableColumn: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Synonyms (comma-separated)"
                className="input"
                value={formData.synonyms}
                onChange={(e) => setFormData({ ...formData, synonyms: e.target.value })}
              />
              <input
                type="text"
                placeholder="Acronyms (comma-separated)"
                className="input"
                value={formData.acronyms}
                onChange={(e) => setFormData({ ...formData, acronyms: e.target.value })}
              />
            </div>
            <textarea
              placeholder="KPI Formula"
              className="input"
              rows={2}
              value={formData.kpiFormula}
              onChange={(e) => setFormData({ ...formData, kpiFormula: e.target.value })}
            />
            <textarea
              placeholder="SQL Logic"
              className="input"
              rows={3}
              value={formData.sqlLogic}
              onChange={(e) => setFormData({ ...formData, sqlLogic: e.target.value })}
            />
            <button type="submit" className="btn btn-primary w-full">
              Create Term
            </button>
          </form>
        </div>
      )}

      {/* Filter */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="🔍 Search terms..."
          className="input"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {/* Terms Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((term) => (
            <button
              key={term.id}
              type="button"
              className="card-hover w-full text-left"
              onClick={() => navigate(`/glossary/${term.id}/edit`)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{term.name}</h3>
                <span className="badge badge-primary text-xs">{term.domain}</span>
              </div>
              <p className="text-gray-700 mb-3">{term.definition}</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Business Owner</p>
                  <p className="font-medium">{term.business_owner}</p>
                </div>
                {term.synonyms && term.synonyms.length > 0 && (
                  <div>
                    <p className="text-gray-600">Synonyms</p>
                    <p className="font-medium">{term.synonyms.join(', ')}</p>
                  </div>
                )}
              </div>
              {term.kpi_formula && (
                <div className="mt-3 p-2 bg-gray-100 rounded text-xs">
                  <p className="text-gray-600">KPI Formula</p>
                  <p className="font-mono">{term.kpi_formula}</p>
                </div>
              )}
            </button>
          ))
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-600">No terms found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlossaryTerms;
