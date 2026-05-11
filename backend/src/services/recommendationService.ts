import { v4 as uuidv4 } from 'uuid';
import { addAudit, initializeMockStore, mockStore } from '../db/mockStore';

initializeMockStore();

function combineDefinitions(def1: string, def2: string): string {
  if (def1.trim() === def2.trim()) {
    return def1;
  }

  return `${def1}. ${def2}`;
}

export async function generateRecommendations(conflictId: string) {
  const conflict = mockStore.conflicts.find((item) => item.id === conflictId);
  if (!conflict) {
    throw new Error('Conflict not found');
  }

  const existing = mockStore.recommendations.find(
    (rec) => rec.conflict_id === conflictId && rec.status === 'pending'
  );
  if (existing) {
    return existing;
  }

  const primaryTerm = mockStore.terms.find((term) => term.id === conflict.primary_term_id);
  const secondaryTerm = mockStore.terms.find((term) => term.id === conflict.secondary_term_id);

  if (!primaryTerm || !secondaryTerm) {
    throw new Error('Conflict terms not found');
  }

  let preferredTerm = primaryTerm.name;
  let mergedDefinition = combineDefinitions(primaryTerm.definition, secondaryTerm.definition);
  let recommendedOwner = primaryTerm.business_owner;
  let suggestedSqlLogic = primaryTerm.sql_logic;
  let explanation = 'Generated recommendation from detected glossary conflict.';
  let riskLevel: 'low' | 'medium' | 'high' = conflict.risk_level;

  switch (conflict.conflict_type) {
    case 'duplicate_term':
      explanation = `Recommend keeping "${primaryTerm.name}" as preferred term and merging details from "${secondaryTerm.name}".`;
      riskLevel = 'high';
      break;
    case 'near_duplicate_definition':
      explanation = 'Definitions are highly similar; recommend standardizing to one approved definition.';
      riskLevel = 'medium';
      break;
    case 'acronym_overlap':
      explanation = 'Acronym overlap detected; recommend clarifying canonical usage and aliases.';
      riskLevel = 'high';
      break;
    case 'synonym_overlap':
      explanation = 'Synonym overlap detected; recommend consolidating to a single preferred term.';
      riskLevel = 'medium';
      break;
    case 'kpi_conflict':
      suggestedSqlLogic = `Review KPI logic:\n- Primary: ${primaryTerm.kpi_formula || 'N/A'}\n- Secondary: ${secondaryTerm.kpi_formula || 'N/A'}`;
      explanation = 'Conflicting KPI logic detected; requires business owner review.';
      riskLevel = 'high';
      break;
    default:
      break;
  }

  const recommendation = {
    id: uuidv4(),
    conflict_id: conflictId,
    preferred_term: preferredTerm,
    merged_definition: mergedDefinition,
    recommended_business_owner: recommendedOwner,
    suggested_sql_logic: suggestedSqlLogic,
    confidence_score: conflict.confidence_score,
    explanation,
    risk_level: riskLevel,
    status: 'pending' as const,
    created_at: new Date(),
    reviewed_at: null,
    reviewed_by: null
  };

  mockStore.recommendations.push(recommendation);

  addAudit({
    action: 'recommendation_generated',
    entity_type: 'recommendation',
    entity_id: recommendation.id,
    before_value: null,
    after_value: recommendation,
    user_id: 'system',
    details: `Generated recommendation for conflict ${conflictId}`
  });

  return recommendation;
}

export async function getRecommendations(status = 'pending') {
  return mockStore.recommendations
    .filter((rec) => rec.status === status)
    .sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
}

export async function approveRecommendation(
  recommendationId: string,
  userId: string,
  editedDefinition?: string
) {
  const recommendation = mockStore.recommendations.find((rec) => rec.id === recommendationId);
  if (!recommendation) {
    throw new Error('Recommendation not found');
  }

  recommendation.status = 'approved';
  recommendation.reviewed_at = new Date();
  recommendation.reviewed_by = userId;

  const conflict = mockStore.conflicts.find((item) => item.id === recommendation.conflict_id);
  if (conflict) {
    conflict.status = 'approved';
    conflict.updated_at = new Date();

    const primary = mockStore.terms.find((term) => term.id === conflict.primary_term_id);
    const secondary = mockStore.terms.find((term) => term.id === conflict.secondary_term_id);

    if (primary) {
      primary.definition = editedDefinition || recommendation.merged_definition;
      primary.updated_at = new Date();
      primary.version += 1;
    }

    if (secondary) {
      secondary.status = 'archived';
      secondary.updated_at = new Date();
    }
  }

  addAudit({
    action: 'recommendation_approved',
    entity_type: 'recommendation',
    entity_id: recommendationId,
    before_value: null,
    after_value: recommendation,
    user_id: userId,
    details: `Approved recommendation for conflict ${recommendation.conflict_id}`
  });

  return { success: true };
}

export async function rejectRecommendation(
  recommendationId: string,
  userId: string,
  reason: string
) {
  const recommendation = mockStore.recommendations.find((rec) => rec.id === recommendationId);
  if (!recommendation) {
    throw new Error('Recommendation not found');
  }

  recommendation.status = 'rejected';
  recommendation.reviewed_at = new Date();
  recommendation.reviewed_by = userId;

  const conflict = mockStore.conflicts.find((item) => item.id === recommendation.conflict_id);
  if (conflict) {
    conflict.status = 'rejected';
    conflict.updated_at = new Date();
  }

  addAudit({
    action: 'recommendation_rejected',
    entity_type: 'recommendation',
    entity_id: recommendationId,
    before_value: null,
    after_value: recommendation,
    user_id: userId,
    details: `Rejected recommendation: ${reason}`
  });

  return { success: true };
}
