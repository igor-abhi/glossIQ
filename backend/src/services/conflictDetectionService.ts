import { v4 as uuidv4 } from 'uuid';
import { addAudit, initializeMockStore, mockStore } from '../db/mockStore';

initializeMockStore();

function calculateSemanticSimilarity(text1: string, text2: string): number {
  const words1 = text1.toLowerCase().split(/\s+/);
  const words2 = text2.toLowerCase().split(/\s+/);

  const set1 = new Set(words1);
  const set2 = new Set(words2);

  const intersection = [...set1].filter((word) => set2.has(word)).length;
  const union = new Set([...set1, ...set2]).size;

  return union === 0 ? 0 : intersection / union;
}

export async function detectConflicts() {
  const terms = mockStore.terms.filter((term) => term.status === 'active');
  const generated = [];

  // Replace pending conflicts with a fresh scan each run in mock mode.
  mockStore.conflicts = mockStore.conflicts.filter((conflict) => conflict.status !== 'pending');

  for (let i = 0; i < terms.length; i++) {
    for (let j = i + 1; j < terms.length; j++) {
      const term1 = terms[i];
      const term2 = terms[j];

      const nameSimilarity = calculateSemanticSimilarity(term1.name, term2.name);
      const definitionSimilarity = calculateSemanticSimilarity(term1.definition, term2.definition);
      const acronymOverlap = term1.acronyms.some((acr) => term2.acronyms.includes(acr));
      const synonymOverlap = term1.synonyms.some((syn) => term2.synonyms.includes(syn));
      const kpiConflict =
        !!term1.kpi_formula &&
        !!term2.kpi_formula &&
        term1.kpi_formula !== term2.kpi_formula &&
        term1.definition === term2.definition;

      let conflictType: string | null = null;
      let confidenceScore = 0;
      let explanation = '';
      let riskLevel: 'low' | 'medium' | 'high' = 'low';

      if (nameSimilarity > 0.7) {
        conflictType = 'duplicate_term';
        confidenceScore = nameSimilarity;
        explanation = `Names are ${(confidenceScore * 100).toFixed(1)}% similar`;
        riskLevel = 'high';
      } else if (definitionSimilarity > 0.6) {
        conflictType = 'near_duplicate_definition';
        confidenceScore = definitionSimilarity;
        explanation = `Definitions are ${(confidenceScore * 100).toFixed(1)}% similar`;
        riskLevel = 'medium';
      } else if (acronymOverlap) {
        conflictType = 'acronym_overlap';
        confidenceScore = 0.9;
        explanation = 'Both terms share the same acronym';
        riskLevel = 'high';
      } else if (synonymOverlap) {
        conflictType = 'synonym_overlap';
        confidenceScore = 0.8;
        explanation = 'Both terms share synonyms';
        riskLevel = 'medium';
      } else if (kpiConflict) {
        conflictType = 'kpi_conflict';
        confidenceScore = 0.85;
        explanation = 'Both terms have different KPI formulas but same definition';
        riskLevel = 'high';
      }

      if (!conflictType) {
        continue;
      }

      const row = {
        id: uuidv4(),
        conflict_type: conflictType,
        primary_term_id: term1.id,
        secondary_term_id: term2.id,
        confidence_score: confidenceScore,
        explanation,
        risk_level: riskLevel,
        status: 'pending' as const,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockStore.conflicts.push(row);
      generated.push(row);

      addAudit({
        action: 'conflict_detected',
        entity_type: 'conflict',
        entity_id: row.id,
        before_value: null,
        after_value: row,
        user_id: 'system',
        details: `Detected ${conflictType} between ${term1.name} and ${term2.name}`
      });
    }
  }

  return generated.map((conflict) => {
    const primary = terms.find((term) => term.id === conflict.primary_term_id);
    const secondary = terms.find((term) => term.id === conflict.secondary_term_id);

    return {
      ...conflict,
      primary_name: primary?.name || '',
      secondary_name: secondary?.name || '',
      primary_def: primary?.definition || '',
      secondary_def: secondary?.definition || ''
    };
  });
}

export async function getConflicts() {
  return mockStore.conflicts
    .filter((conflict) => conflict.status === 'pending')
    .sort((a, b) => b.confidence_score - a.confidence_score)
    .map((conflict) => {
      const primary = mockStore.terms.find((term) => term.id === conflict.primary_term_id);
      const secondary = mockStore.terms.find((term) => term.id === conflict.secondary_term_id);

      return {
        ...conflict,
        primary_id: primary?.id || '',
        primary_name: primary?.name || '',
        primary_def: primary?.definition || '',
        secondary_id: secondary?.id || '',
        secondary_name: secondary?.name || '',
        secondary_def: secondary?.definition || ''
      };
    });
}

export async function getConflictById(conflictId: string) {
  const conflict = mockStore.conflicts.find((item) => item.id === conflictId);
  if (!conflict) {
    return null;
  }

  const primary = mockStore.terms.find((term) => term.id === conflict.primary_term_id);
  const secondary = mockStore.terms.find((term) => term.id === conflict.secondary_term_id);

  return {
    ...conflict,
    primary_id: primary?.id || '',
    primary_name: primary?.name || '',
    primary_definition: primary?.definition || '',
    secondary_id: secondary?.id || '',
    secondary_name: secondary?.name || '',
    secondary_definition: secondary?.definition || ''
  };
}
