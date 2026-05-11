import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/glossary', label: 'Glossary Terms', icon: '📖' },
    { path: '/upload', label: 'Upload', icon: '📤' },
    { path: '/conflicts', label: 'Conflicts', icon: '⚠️' },
    { path: '/review-queue', label: 'Review Queue', icon: '✅' },
    { path: '/audit-trail', label: 'Audit Trail', icon: '📜' },
    { path: '/nl-to-sql', label: 'NL-to-SQL', icon: '🔍' },
    { path: '/settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-lg">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">GlossIQ</h1>
        <p className="text-sm text-gray-400">AI Glossary Management</p>
      </div>

      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block px-4 py-3 rounded-lg transition-colors ${
              location.pathname === item.path
                ? 'bg-blue-600 text-white'
                : 'hover:bg-gray-700 text-gray-100'
            }`}
          >
            <span className="mr-2">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="absolute bottom-0 w-64 p-4 border-t border-gray-700">
        <p className="text-xs text-gray-400">v1.0.0</p>
        <p className="text-xs text-gray-500">AI Powered Governance</p>
      </div>
    </div>
  );
};

export default Navigation;
