import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { conflictAPI, recommendationAPI } from '../services/api';

interface Conflict {
  id: string;
  conflict_type: string;
  primary_name: string;
  secondary_name: string;
  confidence_score: number;
  explanation: string;
  risk_level: string;
}

const ConflictDetection: React.FC = () => {
  const navigate = useNavigate();
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [generatingConflictId, setGeneratingConflictId] = useState<string | null>(null);
  const [recommendedConflictIds, setRecommendedConflictIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    loadConflicts();
  }, []);

  const loadConflicts = async () => {
    try {
      const [conflictsRes, recommendationsRes] = await Promise.all([
        conflictAPI.getPendingConflicts(),
        recommendationAPI.getPendingRecommendations()
      ]);
      setConflicts(conflictsRes.data.data);
      setRecommendedConflictIds(
        recommendationsRes.data.data.map((recommendation: { conflict_id: string }) => recommendation.conflict_id)
      );
    } catch (error) {
      console.error('Error loading conflicts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDetectConflicts = async () => {
    setScanning(true);
    setStatusMessage('');
    try {
      await conflictAPI.detectConflicts();
      await loadConflicts();
    } catch (error) {
      console.error('Error detecting conflicts:', error);
    } finally {
      setScanning(false);
    }
  };

  const generateRecommendation = async (conflictId: string) => {
    setGeneratingConflictId(conflictId);
    setStatusMessage('');
    try {
      await recommendationAPI.generateRecommendation(conflictId);
      setRecommendedConflictIds((current) =>
        current.includes(conflictId) ? current : [...current, conflictId]
      );
      setStatusMessage('Recommendation generated. You can review it now.');
      await loadConflicts();
      navigate(`/review-queue?conflictId=${conflictId}`);
    } catch (error) {
      console.error('Error generating recommendation:', error);
      setStatusMessage('Failed to generate recommendation.');
    } finally {
      setGeneratingConflictId(null);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConflictTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      duplicate_term: '🔄',
      near_duplicate_definition: '📝',
      conflicting_meaning: '⚡',
      acronym_overlap: '🅰️',
      synonym_overlap: '🔗',
      kpi_conflict: '📊'
    };
    return icons[type] || '⚠️';
  };

  if (loading) {
    return <div className="p-8">Loading conflicts...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">AI Conflict Detection</h1>
        <button
          onClick={handleDetectConflicts}
          disabled={scanning}
          className="btn btn-primary"
        >
          {scanning ? '🔄 Scanning...' : '🔍 Scan Glossary'}
        </button>
      </div>

      {statusMessage && (
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-blue-800">
          {statusMessage}
        </div>
      )}

      {conflicts.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-2">✅</p>
          <p className="text-lg text-gray-600">No conflicts detected!</p>
          <p className="text-sm text-gray-500 mt-2">Your glossary is looking clean.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800">
              <strong>{conflicts.length} conflicts detected.</strong> Review and approve
              recommended merges to maintain glossary consistency.
            </p>
          </div>

          {conflicts.map((conflict) => (
            <div key={conflict.id} className="card border-l-4 border-yellow-400">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{getConflictTypeIcon(conflict.conflict_type)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {conflict.primary_name} ↔ {conflict.secondary_name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {conflict.conflict_type.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className={`badge text-xs ${getRiskColor(conflict.risk_level)}`}>
                    {conflict.risk_level.toUpperCase()}
                  </span>
                  <span className="badge badge-primary text-xs">
                    {(conflict.confidence_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              <p className="text-gray-700 mb-4">{conflict.explanation}</p>

              <div className="flex gap-2">
                {recommendedConflictIds.includes(conflict.id) ? (
                  <button
                    onClick={() => navigate(`/review-queue?conflictId=${conflict.id}`)}
                    className="btn btn-secondary text-sm"
                  >
                    Open Review Queue
                  </button>
                ) : (
                  <button
                    onClick={() => generateRecommendation(conflict.id)}
                    className="btn btn-primary text-sm"
                    disabled={generatingConflictId === conflict.id}
                  >
                    {generatingConflictId === conflict.id
                      ? 'Generating...'
                      : '💡 Generate Recommendation'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConflictDetection;
