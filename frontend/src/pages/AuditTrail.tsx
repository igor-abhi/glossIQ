import React, { useState, useEffect } from 'react';
import { glossaryAPI } from '../services/api';

interface AuditEvent {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  user_id: string;
  timestamp: string;
  details: string;
}

const AuditTrail: React.FC = () => {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const loadAuditTrail = async () => {
      try {
        const res = await glossaryAPI.getAuditTrail(100);
        setEvents(res.data.data);
      } catch (error) {
        console.error('Error loading audit trail:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAuditTrail();
  }, []);

  const getActionIcon = (action: string) => {
    const icons: Record<string, string> = {
      term_created: '➕',
      term_updated: '✏️',
      term_deleted: '🗑️',
      conflict_detected: '⚠️',
      recommendation_generated: '💡',
      recommendation_approved: '✅',
      recommendation_rejected: '❌',
      recommendation_applied: '🔄',
      term_merged: '🔗',
      glossary_imported: '📥'
    };
    return icons[action] || '📝';
  };

  const getActionColor = (action: string) => {
    if (action.includes('created') || action.includes('imported')) return 'text-green-600';
    if (action.includes('deleted') || action.includes('rejected')) return 'text-red-600';
    if (action.includes('approved') || action.includes('applied')) return 'text-green-600';
    if (action.includes('detected')) return 'text-yellow-600';
    return 'text-blue-600';
  };

  const filteredEvents = events.filter(
    (event) =>
      event.action.toLowerCase().includes(filter.toLowerCase()) ||
      event.entity_type.toLowerCase().includes(filter.toLowerCase()) ||
      event.details.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) {
    return <div className="p-8">Loading audit trail...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Audit Trail</h1>

      {/* Filter */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="🔍 Filter by action, entity, or details..."
          className="input"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => (
            <div key={event.id} className="flex gap-4">
              {/* Timeline connector */}
              <div className="flex flex-col items-center">
                <div className={`text-2xl ${getActionColor(event.action)}`}>
                  {getActionIcon(event.action)}
                </div>
                {index < filteredEvents.length - 1 && (
                  <div className="w-0.5 h-12 bg-gray-300 mt-2"></div>
                )}
              </div>

              {/* Event Details */}
              <div className="card flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {event.action.replace(/_/g, ' ').toUpperCase()}
                  </h3>
                  <span className="text-xs text-gray-600">
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>

                <p className="text-gray-700 mb-2">{event.details}</p>

                <div className="flex gap-4 text-sm">
                  <span className="badge badge-primary text-xs">{event.entity_type}</span>
                  {event.user_id && <span className="text-gray-600">👤 {event.user_id}</span>}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-600">No audit events found</p>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="card mt-8">
        <h2 className="text-lg font-semibold mb-4">Audit Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-600 text-sm">Total Events</p>
            <p className="text-2xl font-bold text-gray-900">{events.length}</p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Created Terms</p>
            <p className="text-2xl font-bold text-green-600">
              {events.filter((e) => e.action === 'term_created').length}
            </p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Updated Terms</p>
            <p className="text-2xl font-bold text-blue-600">
              {events.filter((e) => e.action === 'term_updated').length}
            </p>
          </div>
          <div>
            <p className="text-gray-600 text-sm">Approved Changes</p>
            <p className="text-2xl font-bold text-green-600">
              {events.filter((e) => e.action === 'recommendation_approved').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditTrail;
