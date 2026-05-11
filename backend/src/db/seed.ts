import { query } from './connection';
import { v4 as uuidv4 } from 'uuid';
import glossaryDataset from './glossaryDataset.json';
import { normalizeGlossaryTerm, ExternalGlossaryTerm } from '../utils/glossaryNormalizer';

export async function seedDatabase() {
  try {
    console.log('Seeding database with provided glossary dataset...');

    for (const rawTerm of glossaryDataset as ExternalGlossaryTerm[]) {
      const term = normalizeGlossaryTerm(rawTerm);
      const termId = uuidv4();
      await query(
        `
        INSERT INTO glossary_terms 
        (id, name, definition, business_owner, domain, data_source_table_column, synonyms, acronyms, kpi_formula, sql_logic, status, created_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `,
        [
          termId,
          term.name,
          term.definition,
          term.businessOwner,
          term.domain,
          term.dataSourceTableColumn,
          term.synonyms,
          term.acronyms,
          term.kpiFormula,
          term.sqlLogic,
          'active',
          'system'
        ]
      );
    }

    console.log(`Seeded ${glossaryDataset.length} glossary terms`);
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}
