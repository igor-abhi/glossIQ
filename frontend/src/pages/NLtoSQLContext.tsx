import React, { useState, useEffect } from 'react';
import { glossaryAPI } from '../services/api';

interface Term {
  id: string;
  name: string;
  definition: string;
  sql_logic: string;
  data_source_table_column: string;
}

const NLtoSQLContext: React.FC = () => {
  const [terms, setTerms] = useState<Term[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [nlQuery, setNlQuery] = useState('');

  useEffect(() => {
    const loadTerms = async () => {
      try {
        const res = await glossaryAPI.getAllTerms();
        setTerms(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedTerm(res.data.data[0]);
        }
      } catch (error) {
        console.error('Error loading terms:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTerms();
  }, []);

  if (loading) {
    return <div className="p-8">Loading NL-to-SQL context...</div>;
  }

  // Mock AI-generated SQL from natural language
  const generateContextualSQL = (query: string): string => {
    // In production, this would call an LLM API
    const baseSQL = selectedTerm?.sql_logic || '';
    if (query.toLowerCase().includes('revenue')) {
      return `SELECT date, ${selectedTerm?.name || 'metric'} FROM analytics
WHERE date >= CURRENT_DATE - INTERVAL 30 DAY
ORDER BY date DESC;`;
    }
    if (query.toLowerCase().includes('customer')) {
      return `SELECT customer_id, COUNT(*) as count FROM ${selectedTerm?.data_source_table_column || 'customers'}
WHERE active = true
GROUP BY customer_id;`;
    }
    return baseSQL;
  };

  const generatedSQL = nlQuery ? generateContextualSQL(nlQuery) : '';

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">NL-to-SQL Context Preview</h1>
      <p className="text-gray-600 mb-8">
        See how cleaned glossary terms improve AI understanding for Natural Language to SQL
        translation.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Glossary Selection */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Glossary Term</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {terms.map((term) => (
              <button
                key={term.id}
                onClick={() => {
                  setSelectedTerm(term);
                  setNlQuery('');
                }}
                className={`w-full p-4 rounded-lg text-left transition ${
                  selectedTerm?.id === term.id
                    ? 'bg-blue-100 border-2 border-blue-500'
                    : 'bg-white border border-gray-200 hover:border-blue-300'
                }`}
              >
                <h3 className="font-semibold text-gray-900">{term.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{term.definition}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Context Preview */}
        <div className="space-y-6">
          {selectedTerm && (
            <>
              <div className="card">
                <h3 className="text-lg font-semibold mb-3">Term Definition</h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="font-semibold text-blue-900 mb-2">{selectedTerm.name}</p>
                  <p className="text-blue-800">{selectedTerm.definition}</p>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-semibold mb-3">Data Source Mapping</h3>
                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                  {selectedTerm.data_source_table_column}
                </div>
              </div>

              {selectedTerm.sql_logic && (
                <div className="card">
                  <h3 className="text-lg font-semibold mb-3">Base SQL Logic</h3>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    {selectedTerm.sql_logic}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* NL Query Demo */}
      <div className="mt-8 card">
        <h2 className="text-xl font-semibold mb-4">Demo: Natural Language to SQL</h2>
        <p className="text-gray-600 mb-4">
          Enter a natural language query. GlossIQ uses cleaned glossary terms to generate
          contextually accurate SQL.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Natural Language Query
            </label>
            <textarea
              value={nlQuery}
              onChange={(e) => setNlQuery(e.target.value)}
              placeholder="e.g., 'Show me the active customers by region for the last 30 days'"
              className="input"
              rows={3}
            />
          </div>

          {nlQuery && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Without GlossIQ */}
              <div className="card bg-red-50 border border-red-200">
                <h3 className="font-semibold text-red-900 mb-2">❌ Without GlossIQ</h3>
                <p className="text-red-800 text-sm mb-3">
                  AI struggles with ambiguous term definitions and may generate incorrect SQL:
                </p>
                <div className="bg-red-100 p-3 rounded font-mono text-xs text-red-900">
                  SELECT * FROM customers WHERE status LIKE '%active%'
                </div>
                <p className="text-xs text-red-700 mt-2">⚠️ Ambiguous - which definition of "active"?</p>
              </div>

              {/* With GlossIQ */}
              <div className="card bg-green-50 border border-green-200">
                <h3 className="font-semibold text-green-900 mb-2">✅ With GlossIQ</h3>
                <p className="text-green-800 text-sm mb-3">
                  Cleaned glossary provides context for accurate SQL generation:
                </p>
                <div className="bg-green-100 p-3 rounded font-mono text-xs text-green-900 overflow-x-auto">
                  {generatedSQL}
                </div>
                <p className="text-xs text-green-700 mt-2">✓ Precise with business context</p>
              </div>
            </div>
          )}
        </div>

        {/* Key Benefits */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-blue-900 font-semibold mb-1">🎯 Accuracy</p>
            <p className="text-sm text-blue-800">AI generates SQL that matches business intent</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-purple-900 font-semibold mb-1">🔒 Trust</p>
            <p className="text-sm text-purple-800">Governance layer ensures term consistency</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-green-900 font-semibold mb-1">⚡ Performance</p>
            <p className="text-sm text-green-800">Optimized queries reduce analysis time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NLtoSQLContext;
