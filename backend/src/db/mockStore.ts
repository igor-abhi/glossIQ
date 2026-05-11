import { v4 as uuidv4 } from 'uuid';
import glossaryDataset from './glossaryDataset.json';
import { ExternalGlossaryTerm, normalizeGlossaryTerm } from '../utils/glossaryNormalizer';

export interface GlossaryRow {
  id: string;
  name: string;
  definition: string;
  business_owner: string;
  domain: string;
  data_source_table_column: string;
  synonyms: string[];
  acronyms: string[];
  kpi_formula: string | null;
  sql_logic: string | null;
  status: 'draft' | 'active' | 'archived' | 'deprecated';
  created_at: Date;
  updated_at: Date;
  created_by: string;
  version: number;
}

export interface ConflictRow {
  id: string;
  conflict_type: string;
  primary_term_id: string;
  secondary_term_id: string;
  confidence_score: number;
  explanation: string;
  risk_level: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'merged';
  created_at: Date;
  updated_at: Date;
}

export interface RecommendationRow {
  id: string;
  conflict_id: string;
  preferred_term: string;
  merged_definition: string;
  recommended_business_owner: string;
  suggested_sql_logic: string | null;
  confidence_score: number;
  explanation: string;
  risk_level: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'applied';
  created_at: Date;
  reviewed_at: Date | null;
  reviewed_by: string | null;
}

export interface AuditRow {
  id: string;
  action: string;
  entity_type: 'term' | 'conflict' | 'recommendation' | 'glossary';
  entity_id: string;
  before_value: any;
  after_value: any;
  user_id: string;
  timestamp: Date;
  details: string;
}

export const mockStore: {
  terms: GlossaryRow[];
  conflicts: ConflictRow[];
  recommendations: RecommendationRow[];
  audit: AuditRow[];
} = {
  terms: [],
  conflicts: [],
  recommendations: [],
  audit: []
};

export function addAudit(entry: Omit<AuditRow, 'id' | 'timestamp'>) {
  mockStore.audit.push({
    id: uuidv4(),
    timestamp: new Date(),
    ...entry
  });
}

export function initializeMockStore() {
  if (mockStore.terms.length > 0) {
    return;
  }

  for (const rawTerm of glossaryDataset as ExternalGlossaryTerm[]) {
    const term = normalizeGlossaryTerm(rawTerm);
    mockStore.terms.push({
      id: uuidv4(),
      name: term.name,
      definition: term.definition,
      business_owner: term.businessOwner,
      domain: term.domain,
      data_source_table_column: term.dataSourceTableColumn,
      synonyms: term.synonyms,
      acronyms: term.acronyms,
      kpi_formula: term.kpiFormula,
      sql_logic: term.sqlLogic,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
      created_by: 'system',
      version: 1
    });
  }

  addAudit({
    action: 'glossary_imported',
    entity_type: 'glossary',
    entity_id: uuidv4(),
    before_value: null,
    after_value: { count: mockStore.terms.length },
    user_id: 'system',
    details: `Loaded ${mockStore.terms.length} terms from glossaryDataset.json`
  });
}
