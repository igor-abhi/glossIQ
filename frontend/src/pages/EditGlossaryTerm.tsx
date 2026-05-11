import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { glossaryAPI } from '../services/api';

interface TermFormData {
  name: string;
  definition: string;
  businessOwner: string;
  domain: string;
  dataSourceTableColumn: string;
  synonyms: string;
  acronyms: string;
  kpiFormula: string;
  sqlLogic: string;
}

const emptyForm: TermFormData = {
  name: '',
  definition: '',
  businessOwner: '',
  domain: '',
  dataSourceTableColumn: '',
  synonyms: '',
  acronyms: '',
  kpiFormula: '',
  sqlLogic: ''
};

interface TreeNodeData {
  label: string;
  value?: string;
  children?: TreeNodeData[];
}

function parseDataSourcePath(rawPath: string) {
  const fallback = {
    schema: 'unmapped',
    table: 'unmapped',
    column: 'unmapped'
  };

  if (!rawPath) {
    return fallback;
  }

  const pieces = rawPath.split('.').map((piece) => piece.trim()).filter(Boolean);
  if (pieces.length >= 3) {
    return {
      schema: pieces[0],
      table: pieces[1],
      column: pieces.slice(2).join('.')
    };
  }

  if (pieces.length === 2) {
    return {
      schema: pieces[0],
      table: pieces[1],
      column: 'unmapped'
    };
  }

  return {
    schema: 'unmapped',
    table: pieces[0] || 'unmapped',
    column: 'unmapped'
  };
}

function splitList(raw: string) {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const TreeNode: React.FC<{ node: TreeNodeData; depth?: number; isLast?: boolean }> = ({
  node,
  depth = 0,
  isLast = false
}) => {
  const hasChildren = !!node.children && node.children.length > 0;

  return (
    <div className={depth > 0 ? 'ml-5 pl-4 border-l border-slate-200' : ''}>
      <div className={`py-1 ${isLast ? 'pb-2' : ''}`}>
        <p className="text-sm text-slate-700">
          <span className="font-semibold text-slate-900">{node.label}</span>
          {node.value ? <span className="text-slate-600">: {node.value}</span> : null}
        </p>
      </div>
      {hasChildren
        ? node.children!.map((child, index) => (
            <TreeNode
              key={`${child.label}-${index}`}
              node={child}
              depth={depth + 1}
              isLast={index === node.children!.length - 1}
            />
          ))
        : null}
    </div>
  );
};

const EditGlossaryTerm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formData, setFormData] = useState<TermFormData>(emptyForm);

  const dataSource = parseDataSourcePath(formData.dataSourceTableColumn);
  const synonyms = splitList(formData.synonyms);
  const acronyms = splitList(formData.acronyms);

  const hierarchyTree: TreeNodeData[] = [
    {
      label: 'Business Context',
      children: [
        { label: 'Domain', value: formData.domain || 'Unassigned' },
        { label: 'Term Name', value: formData.name || 'Untitled term' },
        { label: 'Business Owner', value: formData.businessOwner || 'Not specified' }
      ]
    },
    {
      label: 'Data Lineage',
      children: [
        { label: 'Schema', value: dataSource.schema },
        { label: 'Table', value: dataSource.table },
        { label: 'Column', value: dataSource.column }
      ]
    },
    {
      label: 'Semantic Layer',
      children: [
        {
          label: 'Synonyms',
          children:
            synonyms.length > 0
              ? synonyms.map((item) => ({ label: item }))
              : [{ label: 'None configured' }]
        },
        {
          label: 'Acronyms',
          children:
            acronyms.length > 0
              ? acronyms.map((item) => ({ label: item }))
              : [{ label: 'None configured' }]
        }
      ]
    },
    {
      label: 'Governance Rules',
      children: [
        { label: 'KPI Formula', value: formData.kpiFormula || 'Not defined' },
        { label: 'SQL Logic', value: formData.sqlLogic || 'Not defined' }
      ]
    }
  ];

  useEffect(() => {
    const loadTerm = async () => {
      if (!id) {
        setError('Missing term id');
        setLoading(false);
        return;
      }

      try {
        const response = await glossaryAPI.getTermById(id);
        const term = response.data.data;

        setFormData({
          name: term.name || '',
          definition: term.definition || '',
          businessOwner: term.business_owner || '',
          domain: term.domain || '',
          dataSourceTableColumn: term.data_source_table_column || '',
          synonyms: Array.isArray(term.synonyms) ? term.synonyms.join(', ') : '',
          acronyms: Array.isArray(term.acronyms) ? term.acronyms.join(', ') : '',
          kpiFormula: term.kpi_formula || '',
          sqlLogic: term.sql_logic || ''
        });
      } catch (loadError) {
        setError('Failed to load glossary term');
      } finally {
        setLoading(false);
      }
    };

    loadTerm();
  }, [id]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id) {
      return;
    }

    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      await glossaryAPI.updateTerm(id, {
        name: formData.name,
        definition: formData.definition,
        businessOwner: formData.businessOwner,
        domain: formData.domain,
        dataSourceTableColumn: formData.dataSourceTableColumn,
        synonyms: formData.synonyms
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        acronyms: formData.acronyms
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        kpiFormula: formData.kpiFormula,
        sqlLogic: formData.sqlLogic
      });

      setSuccessMessage('Term updated successfully. Redirecting to glossary...');
      setTimeout(() => navigate('/glossary'), 700);
    } catch (saveError) {
      setError('Failed to save glossary term');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading glossary term...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Glossary Term</h1>
          <p className="text-gray-600 mt-1">
            Update the term and review its hierarchy in business, data, and semantic layers.
          </p>
        </div>
        <Link to="/glossary" className="btn btn-secondary">
          Back to Glossary
        </Link>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-red-800">{error}</div>}
      {successMessage && (
        <div className="mb-4 rounded-lg bg-green-100 px-4 py-3 text-green-800">{successMessage}</div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="card space-y-5 xl:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term Name</label>
              <input
                className="input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Domain</label>
              <input
                className="input"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Definition</label>
            <textarea
              className="input"
              rows={5}
              value={formData.definition}
              onChange={(e) => setFormData({ ...formData, definition: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Owner</label>
              <input
                className="input"
                value={formData.businessOwner}
                onChange={(e) => setFormData({ ...formData, businessOwner: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Data Source/Table/Column</label>
              <input
                className="input"
                value={formData.dataSourceTableColumn}
                onChange={(e) =>
                  setFormData({ ...formData, dataSourceTableColumn: e.target.value })
                }
                placeholder="schema.table.column"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Synonyms</label>
              <input
                className="input"
                value={formData.synonyms}
                onChange={(e) => setFormData({ ...formData, synonyms: e.target.value })}
                placeholder="Comma-separated"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Acronyms</label>
              <input
                className="input"
                value={formData.acronyms}
                onChange={(e) => setFormData({ ...formData, acronyms: e.target.value })}
                placeholder="Comma-separated"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">KPI Formula</label>
            <textarea
              className="input"
              rows={3}
              value={formData.kpiFormula}
              onChange={(e) => setFormData({ ...formData, kpiFormula: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SQL Logic</label>
            <textarea
              className="input font-mono"
              rows={4}
              value={formData.sqlLogic}
              onChange={(e) => setFormData({ ...formData, sqlLogic: e.target.value })}
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/glossary')}
            >
              Cancel
            </button>
          </div>
        </form>

        <aside className="card xl:col-span-1 bg-slate-50 border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Hierarchy View</h2>
          <p className="text-xs text-slate-600 mb-4">
            Live structure of this glossary term for governance and NL-to-SQL context.
          </p>
          <div className="rounded-lg bg-white border border-slate-200 p-4 max-h-[70vh] overflow-auto">
            {hierarchyTree.map((node, index) => (
              <TreeNode
                key={`${node.label}-${index}`}
                node={node}
                isLast={index === hierarchyTree.length - 1}
              />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default EditGlossaryTerm;
