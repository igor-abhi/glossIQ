export interface ExternalGlossaryTerm {
  name: string;
  domain: string;
  definition: string;
  table?: string;
  column?: string;
  businessOwner?: string;
  dataSourceTableColumn?: string;
  synonyms?: string[] | string;
  acronyms?: string[] | string;
  kpiFormula?: string | null;
  sqlLogic?: string | null;
}

interface NormalizedGlossaryTerm {
  name: string;
  definition: string;
  businessOwner: string;
  domain: string;
  dataSourceTableColumn: string;
  synonyms: string[];
  acronyms: string[];
  kpiFormula: string | null;
  sqlLogic: string | null;
}

function asArray(value?: string[] | string): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function extractAcronyms(name: string): string[] {
  const match = name.match(/\(([^)]+)\)/);
  if (!match) {
    return [];
  }

  return match[1]
    .split('/')
    .map((item) => item.trim())
    .filter(Boolean);
}

function extractBaseName(name: string): string | null {
  const cleaned = name.replace(/\s*\([^)]*\)\s*/g, '').trim();
  return cleaned !== name ? cleaned : null;
}

export function normalizeGlossaryTerm(term: any): NormalizedGlossaryTerm {
  const derivedAcronyms = extractAcronyms(term.name);
  const baseName = extractBaseName(term.name);
  const synonyms = asArray(term.synonyms);

  if (baseName && !synonyms.includes(baseName)) {
    synonyms.push(baseName);
  }

  const acronyms = [...new Set([...asArray(term.acronyms), ...derivedAcronyms])];
  const dataSourceTableColumn =
    term.dataSourceTableColumn ||
    [term.table, term.column].filter(Boolean).join('.') ||
    'unmapped';

  const sqlLogic =
    term.sqlLogic ||
    (term.table && term.column ? `SELECT ${term.column} FROM ${term.table}` : null);

  const kpiFormula =
    term.kpiFormula ||
    term.kpi_formula ||
    null;

  return {
    name: term.name,
    definition: term.definition,
    businessOwner: term.businessOwner || `${term.domain} Steward`,
    domain: term.domain,
    dataSourceTableColumn,
    synonyms,
    acronyms,
    kpiFormula,
    sqlLogic
  };
}
