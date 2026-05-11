import { query } from './connection';

export async function initializeDatabase() {
  try {
    // Ensure UUID generation support exists in PostgreSQL
    await query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    // Create tables
    await query(`
      CREATE TABLE IF NOT EXISTS glossary_terms (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL UNIQUE,
        definition TEXT NOT NULL,
        business_owner VARCHAR(255),
        domain VARCHAR(255),
        data_source_table_column VARCHAR(255),
        synonyms TEXT[] DEFAULT ARRAY[]::TEXT[],
        acronyms TEXT[] DEFAULT ARRAY[]::TEXT[],
        kpi_formula TEXT,
        sql_logic TEXT,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by VARCHAR(255),
        version INTEGER DEFAULT 1
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS conflict_detections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conflict_type VARCHAR(50) NOT NULL,
        primary_term_id UUID NOT NULL REFERENCES glossary_terms(id),
        secondary_term_id UUID NOT NULL REFERENCES glossary_terms(id),
        confidence_score DECIMAL(5,2),
        explanation TEXT,
        risk_level VARCHAR(50),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS recommendations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conflict_id UUID NOT NULL REFERENCES conflict_detections(id),
        preferred_term VARCHAR(255),
        merged_definition TEXT,
        recommended_business_owner VARCHAR(255),
        suggested_sql_logic TEXT,
        confidence_score DECIMAL(5,2),
        explanation TEXT,
        risk_level VARCHAR(50),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP,
        reviewed_by VARCHAR(255)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS audit_trail (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        action VARCHAR(50) NOT NULL,
        entity_type VARCHAR(50) NOT NULL,
        entity_id UUID NOT NULL,
        before_value JSONB,
        after_value JSONB,
        user_id VARCHAR(255),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        details TEXT
      );
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

export async function checkDatabaseExists() {
  try {
    await query('SELECT 1');
    return true;
  } catch (error) {
    return false;
  }
}
