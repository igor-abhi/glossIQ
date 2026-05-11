// Shared Type Definitions

export interface GlossaryTerm {
  id: string;
  name: string;
  definition: string;
  businessOwner: string;
  domain: string;
  dataSourceTableColumn: string;
  synonyms: string[];
  acronyms: string[];
  kpiFormula: string | null;
  sqlLogic: string | null;
  status: 'draft' | 'active' | 'archived' | 'deprecated';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  version: number;
}

export interface ConflictDetectionResult {
  id: string;
  conflictType:
    | 'duplicate_term'
    | 'near_duplicate_definition'
    | 'conflicting_meaning'
    | 'acronym_overlap'
    | 'synonym_overlap'
    | 'kpi_conflict';
  primaryTermId: string;
  secondaryTermId: string;
  primaryTerm: GlossaryTerm;
  secondaryTerm: GlossaryTerm;
  confidenceScore: number;
  explanation: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'merged';
  createdAt: Date;
  updatedAt: Date;
}

export interface Recommendation {
  id: string;
  conflictId: string;
  preferredTerm: string;
  mergedDefinition: string;
  recommendedBusinessOwner: string;
  suggestedSqlLogic: string | null;
  confidenceScore: number;
  explanation: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'applied';
  createdAt: Date;
  reviewedAt: Date | null;
  reviewedBy: string | null;
}

export interface AuditTrailEntry {
  id: string;
  action:
    | 'term_created'
    | 'term_updated'
    | 'term_deleted'
    | 'conflict_detected'
    | 'recommendation_generated'
    | 'recommendation_approved'
    | 'recommendation_rejected'
    | 'recommendation_applied'
    | 'term_merged'
    | 'glossary_imported';
  entityType: 'term' | 'conflict' | 'recommendation' | 'glossary';
  entityId: string;
  beforeValue: any;
  afterValue: any;
  userId: string;
  timestamp: Date;
  details: string;
}

export interface Dashboard {
  totalTerms: number;
  duplicateCount: number;
  conflictCount: number;
  pendingApprovals: number;
  approvedChanges: number;
  glossaryHealthScore: number;
  recentActivity: AuditTrailEntry[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}
