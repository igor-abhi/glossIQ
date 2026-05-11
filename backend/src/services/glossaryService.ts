import { v4 as uuidv4 } from 'uuid';
import { ExternalGlossaryTerm, normalizeGlossaryTerm } from '../utils/glossaryNormalizer';
import { addAudit, initializeMockStore, mockStore } from '../db/mockStore';

initializeMockStore();

export async function getAllTerms() {
  return [...mockStore.terms]
    .filter((term) => term.status === 'active')
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTermById(termId: string) {
  return mockStore.terms.find((term) => term.id === termId);
}

export async function createTerm(termData: any, userId: string) {
  const normalized = normalizeGlossaryTerm(termData);

  const existing = mockStore.terms.find(
    (term) => term.name.toLowerCase() === normalized.name.toLowerCase()
  );
  if (existing) {
    throw new Error(`Term already exists: ${normalized.name}`);
  }

  const row = {
    id: uuidv4(),
    name: normalized.name,
    definition: normalized.definition,
    business_owner: normalized.businessOwner,
    domain: normalized.domain,
    data_source_table_column: normalized.dataSourceTableColumn,
    synonyms: normalized.synonyms,
    acronyms: normalized.acronyms,
    kpi_formula: normalized.kpiFormula,
    sql_logic: normalized.sqlLogic,
    status: 'active' as const,
    created_at: new Date(),
    updated_at: new Date(),
    created_by: userId,
    version: 1
  };

  mockStore.terms.push(row);

  addAudit({
    action: 'term_created',
    entity_type: 'term',
    entity_id: row.id,
    before_value: null,
    after_value: row,
    user_id: userId,
    details: `Created glossary term: ${row.name}`
  });

  return row;
}

export async function importGlossaryTerms(termDataList: ExternalGlossaryTerm[], userId: string) {
  let inserted = 0;
  let updated = 0;

  for (const rawTerm of termDataList) {
    const normalized = normalizeGlossaryTerm(rawTerm);
    const existing = mockStore.terms.find(
      (term) => term.name.toLowerCase() === normalized.name.toLowerCase()
    );

    if (existing) {
      const before = { ...existing };
      existing.definition = normalized.definition;
      existing.business_owner = normalized.businessOwner;
      existing.domain = normalized.domain;
      existing.data_source_table_column = normalized.dataSourceTableColumn;
      existing.synonyms = normalized.synonyms;
      existing.acronyms = normalized.acronyms;
      existing.kpi_formula = normalized.kpiFormula;
      existing.sql_logic = normalized.sqlLogic;
      existing.updated_at = new Date();
      existing.version += 1;
      updated += 1;

      addAudit({
        action: 'term_updated',
        entity_type: 'term',
        entity_id: existing.id,
        before_value: before,
        after_value: existing,
        user_id: userId,
        details: `Updated glossary term via import: ${existing.name}`
      });
    } else {
      await createTerm(normalized, userId);
      inserted += 1;
    }
  }

  addAudit({
    action: 'glossary_imported',
    entity_type: 'glossary',
    entity_id: uuidv4(),
    before_value: null,
    after_value: { count: termDataList.length, inserted, updated },
    user_id: userId,
    details: `Imported ${termDataList.length} glossary terms`
  });

  return { inserted, updated, count: termDataList.length };
}

export async function updateTerm(termId: string, termData: any, userId: string) {
  const term = mockStore.terms.find((item) => item.id === termId);
  if (!term) {
    throw new Error('Term not found');
  }

  const before = { ...term };
  const normalized = normalizeGlossaryTerm(termData);

  term.name = normalized.name;
  term.definition = normalized.definition;
  term.business_owner = normalized.businessOwner;
  term.domain = normalized.domain;
  term.data_source_table_column = normalized.dataSourceTableColumn;
  term.synonyms = normalized.synonyms;
  term.acronyms = normalized.acronyms;
  term.kpi_formula = normalized.kpiFormula;
  term.sql_logic = normalized.sqlLogic;
  term.updated_at = new Date();
  term.version += 1;

  addAudit({
    action: 'term_updated',
    entity_type: 'term',
    entity_id: term.id,
    before_value: before,
    after_value: term,
    user_id: userId,
    details: `Updated glossary term: ${term.name}`
  });

  return term;
}

export async function getGlossaryStats() {
  const totalTerms = mockStore.terms.filter((term) => term.status === 'active').length;
  const duplicateCount = mockStore.conflicts.filter(
    (conflict) => conflict.status === 'pending' && conflict.conflict_type === 'duplicate_term'
  ).length;
  const conflictCount = mockStore.conflicts.filter((conflict) => conflict.status === 'pending').length;
  const pendingApprovals = mockStore.recommendations.filter(
    (recommendation) => recommendation.status === 'pending'
  ).length;
  const approvedChanges = mockStore.recommendations.filter(
    (recommendation) => recommendation.status === 'approved' || recommendation.status === 'applied'
  ).length;

  const healthScore = Math.max(0, 100 - (conflictCount / Math.max(totalTerms, 1)) * 50);

  return {
    totalTerms,
    duplicateCount,
    conflictCount,
    pendingApprovals,
    approvedChanges,
    glossaryHealthScore: Math.round(healthScore)
  };
}

export async function getAuditTrail(limit = 50) {
  return [...mockStore.audit]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, limit);
}
