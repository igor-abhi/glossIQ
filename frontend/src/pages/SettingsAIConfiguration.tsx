import React, { useState } from 'react';

const SettingsAIConfiguration: React.FC = () => {
  const [provider, setProvider] = useState('mock');
  const [temperature, setTemperature] = useState(0.2);
  const [embeddingModel, setEmbeddingModel] = useState('text-embedding-3-small');
  const [vectorStore, setVectorStore] = useState('none');
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Prototype-only persistence in local browser storage
    localStorage.setItem(
      'glossiq_ai_config',
      JSON.stringify({ provider, temperature, embeddingModel, vectorStore, apiKey })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings / AI Configuration</h1>
      <p className="text-gray-600 mb-8">
        Configure AI providers and semantic matching parameters for GlossIQ.
      </p>

      {saved && (
        <div className="mb-6 p-3 rounded-lg bg-green-100 text-green-800 border border-green-200">
          Configuration saved.
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h2 className="text-lg font-semibold">Provider</h2>

          <label className="block text-sm font-medium text-gray-700">LLM Provider</label>
          <select className="input" value={provider} onChange={(e) => setProvider(e.target.value)}>
            <option value="mock">Mock (Prototype)</option>
            <option value="openai">OpenAI</option>
            <option value="azure-openai">Azure OpenAI</option>
            <option value="claude">Claude</option>
          </select>

          <label className="block text-sm font-medium text-gray-700">API Key</label>
          <input
            type="password"
            className="input"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter provider API key"
          />

          <label className="block text-sm font-medium text-gray-700">Temperature</label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-sm text-gray-600">Current: {temperature.toFixed(1)}</p>
        </div>

        <div className="card space-y-4">
          <h2 className="text-lg font-semibold">Embeddings & Vector Store</h2>

          <label className="block text-sm font-medium text-gray-700">Embedding Model</label>
          <select
            className="input"
            value={embeddingModel}
            onChange={(e) => setEmbeddingModel(e.target.value)}
          >
            <option value="text-embedding-3-small">text-embedding-3-small</option>
            <option value="text-embedding-3-large">text-embedding-3-large</option>
            <option value="voyage-3">voyage-3</option>
          </select>

          <label className="block text-sm font-medium text-gray-700">Vector Database</label>
          <select
            className="input"
            value={vectorStore}
            onChange={(e) => setVectorStore(e.target.value)}
          >
            <option value="none">None (Mock Similarity)</option>
            <option value="pgvector">PostgreSQL + pgvector</option>
            <option value="pinecone">Pinecone</option>
            <option value="weaviate">Weaviate</option>
            <option value="chroma">ChromaDB</option>
          </select>

          <div className="p-4 rounded-lg bg-blue-50 text-blue-800 text-sm">
            Current prototype uses deterministic mock semantic scoring. Switch providers later
            without changing the UI workflow.
          </div>
        </div>

        <div className="lg:col-span-2">
          <button type="submit" className="btn btn-primary">
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsAIConfiguration;
