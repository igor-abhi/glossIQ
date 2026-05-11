import React, { useState, useEffect } from 'react';
import { glossaryAPI, conflictAPI } from '../services/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Stats {
  totalTerms: number;
  duplicateCount: number;
  conflictCount: number;
  pendingApprovals: number;
  approvedChanges: number;
  glossaryHealthScore: number;
}

function formatActionLabel(action: string) {
  return action.replace(/_/g, ' ');
}

function getEntityLabel(event: any) {
  if (event.entity_type === 'term' && event.after_value?.name) {
    return event.after_value.name;
  }

  if (event.entity_type === 'recommendation' && event.after_value?.preferred_term) {
    return event.after_value.preferred_term;
  }

  if (event.entity_type === 'glossary') {
    return 'Glossary Import';
  }

  if (event.entity_type === 'conflict') {
    const detailsMatch = /between (.+)$/.exec(event.details || '');
    if (detailsMatch?.[1]) {
      return detailsMatch[1];
    }

    if (event.after_value?.conflict_type) {
      return event.after_value.conflict_type.replace(/_/g, ' ');
    }
  }

  return event.details || event.entity_id || event.entity_type;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [auditEvents, setAuditEvents] = useState<any[]>([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, auditRes] = await Promise.all([
          glossaryAPI.getStats(),
          glossaryAPI.getAuditTrail(10)
        ]);
        setStats(statsRes.data.data);
        setAuditEvents(auditRes.data.data);
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <div className="p-8">Loading dashboard...</div>;
  }

  const healthData = [
    { name: 'Healthy', value: stats?.glossaryHealthScore || 0, fill: '#10b981' },
    { name: 'At Risk', value: 100 - (stats?.glossaryHealthScore || 0), fill: '#f59e0b' }
  ];

  const conflictData = [
    { name: 'Duplicates', value: stats?.duplicateCount || 0 },
    { name: 'Other Conflicts', value: (stats?.conflictCount || 0) - (stats?.duplicateCount || 0) }
  ];

  const approvalData = [
    { name: 'Pending', value: stats?.pendingApprovals || 0, fill: '#f59e0b' },
    { name: 'Approved', value: stats?.approvedChanges || 0, fill: '#10b981' }
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Enterprise Glossary Health & AI Readiness</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Total Terms" value={stats?.totalTerms || 0} icon="📖" color="blue" />
        <StatCard
          label="Duplicate Count"
          value={stats?.duplicateCount || 0}
          icon="🔄"
          color="red"
        />
        <StatCard
          label="Conflict Count"
          value={stats?.conflictCount || 0}
          icon="⚠️"
          color="yellow"
        />
        <StatCard
          label="Pending Approvals"
          value={stats?.pendingApprovals || 0}
          icon="⏳"
          color="purple"
        />
      </div>

      {/* Health Score & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Glossary Health Score */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Glossary Health</h2>
          <div className="flex items-center justify-between">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={healthData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  dataKey="value"
                >
                  {healthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="text-right">
              <div className="text-4xl font-bold text-green-600">
                {stats?.glossaryHealthScore || 0}%
              </div>
              <p className="text-sm text-gray-600 mt-2">Current Health Score</p>
              <p className="text-xs text-gray-500 mt-4">
                {stats?.glossaryHealthScore && stats.glossaryHealthScore >= 80
                  ? '✅ Excellent'
                  : stats?.glossaryHealthScore && stats.glossaryHealthScore >= 60
                    ? '⚠️ Good'
                    : '❌ Needs Attention'}
              </p>
            </div>
          </div>
        </div>

        {/* Conflicts Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Conflict Breakdown</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={conflictData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Approval Status */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Approval Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={approvalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4 text-gray-900">Recent Activity</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Entity</th>
                <th>User</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {auditEvents.map((event) => (
                <tr key={event.id}>
                  <td>
                    <span className="badge badge-primary text-xs">
                      {formatActionLabel(event.action)}
                    </span>
                  </td>
                  <td>{getEntityLabel(event)}</td>
                  <td>{event.user_id || 'system'}</td>
                  <td>{new Date(event.timestamp).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: number;
  icon: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200'
  };

  return (
    <div className={`card border-2 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  );
};

export default Dashboard;
