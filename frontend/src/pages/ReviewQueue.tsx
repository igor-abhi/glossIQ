import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recommendationAPI } from '../services/api';

interface Recommendation {
  id: string;
  conflict_id: string;
  preferred_term: string;
  merged_definition: string;
  recommended_business_owner: string;
  suggested_sql_logic: string;
  confidence_score: number;
  explanation: string;
  risk_level: string;
  status: string;
}

const ReviewQueue: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editedDef, setEditedDef] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadRecommendations();
  }, []);

  useEffect(() => {
    const conflictId = searchParams.get('conflictId');
    if (!conflictId || recommendations.length === 0) {
      return;
    }

    const matchingRecommendation = recommendations.find((rec) => rec.conflict_id === conflictId);
    if (matchingRecommendation) {
      setSelectedId(matchingRecommendation.id);
      setEditedDef(matchingRecommendation.merged_definition);
    }
  }, [recommendations, searchParams]);

  const loadRecommendations = async () => {
    try {
      const res = await recommendationAPI.getPendingRecommendations();
      setRecommendations(res.data.data);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, editedDef?: string) => {
    try {
      await recommendationAPI.approveRecommendation(id, editedDef);
      setRecommendations(recommendations.filter((r) => r.id !== id));
      setSelectedId(null);
    } catch (error) {
      console.error('Error approving recommendation:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await recommendationAPI.rejectRecommendation(id, rejectReason);
      setRecommendations(recommendations.filter((r) => r.id !== id));
      setSelectedId(null);
      setRejectReason('');
    } catch (error) {
      console.error('Error rejecting recommendation:', error);
    }
  };

  if (loading) {
    return <div className="p-8">Loading review queue...</div>;
  }

  const selected = recommendations.find((r) => r.id === selectedId);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Review & Approval Queue</h1>

      {recommendations.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-2">✅</p>
          <p className="text-lg text-gray-600">No pending recommendations</p>
          <p className="text-sm text-gray-500 mt-2">
            All recommendations have been reviewed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Queue List */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold mb-4">Queue ({recommendations.length})</h2>
            <div className="space-y-2">
              {recommendations.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => {
                    setSelectedId(rec.id);
                    setEditedDef(rec.merged_definition);
                  }}
                  className={`w-full p-3 rounded-lg text-left transition ${
                    selectedId === rec.id
                      ? 'bg-blue-100 border-2 border-blue-500'
                      : 'bg-white border border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <p className="font-semibold text-sm">{rec.preferred_term}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {rec.confidence_score > 0.8 ? '🟢' : '🟡'} {(rec.confidence_score * 100).toFixed(0)}%
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Detail View */}
          {selected ? (
            <div className="lg:col-span-2 space-y-4">
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Recommendation Details</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Term
                    </label>
                    <div className="bg-gray-50 p-3 rounded-lg text-gray-900 font-semibold">
                      {selected.preferred_term}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Merged Definition
                    </label>
                    <textarea
                      value={editedDef}
                      onChange={(e) => setEditedDef(e.target.value)}
                      className="input"
                      rows={4}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      📝 You can edit this definition before approving
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recommended Business Owner
                    </label>
                    <div className="bg-gray-50 p-3 rounded-lg text-gray-900">
                      {selected.recommended_business_owner}
                    </div>
                  </div>

                  {selected.suggested_sql_logic && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Suggested SQL Logic
                      </label>
                      <div className="bg-gray-50 p-3 rounded-lg font-mono text-xs text-gray-900 overflow-x-auto">
                        {selected.suggested_sql_logic}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Explanation
                    </label>
                    <div className="bg-blue-50 p-3 rounded-lg text-gray-900 text-sm">
                      {selected.explanation}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <span
                      className={`badge text-xs ${
                        selected.risk_level === 'high'
                          ? 'badge-danger'
                          : selected.risk_level === 'medium'
                            ? 'badge-warning'
                            : 'badge-success'
                      }`}
                    >
                      {selected.risk_level.toUpperCase()} RISK
                    </span>
                    <span className="badge badge-primary text-xs">
                      {(selected.confidence_score * 100).toFixed(0)}% Confidence
                    </span>
                  </div>
                </div>
              </div>

              {/* Rejection Form */}
              {rejectReason && (
                <div className="card bg-red-50 border border-red-200">
                  <h3 className="font-semibold text-red-900 mb-2">Reject This Recommendation</h3>
                  <textarea
                    placeholder="Reason for rejection..."
                    className="input mb-3"
                    rows={3}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(selected.id)}
                      className="btn btn-danger flex-1"
                    >
                      ✓ Confirm Rejection
                    </button>
                    <button
                      onClick={() => setRejectReason('')}
                      className="btn btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleApprove(selected.id, editedDef)}
                  className="btn btn-success flex-1"
                >
                  ✓ Approve & Apply
                </button>
                <button
                  onClick={() => setRejectReason('Reason...')}
                  className="btn btn-danger flex-1"
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2 card text-center text-gray-500">
              <p>Select a recommendation from the queue to review</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewQueue;
