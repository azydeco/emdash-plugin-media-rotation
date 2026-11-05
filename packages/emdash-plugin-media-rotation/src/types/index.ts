export type TargetType = 'image' | 'pdf' | 'any';
export type RecurrenceType = 'none' | 'annual';

export interface MediaRotationRule {
  id: string;
  name: string;
  enabled: boolean;
  priority: number; // Higher numbers override lower numbers during conflicts
  
  // Target Media Configuration
  targetMedia: {
    id?: string;             // Emdash Media Library ID (if applicable)
    url: string;             // Canonical path or absolute URL of source asset
    type: TargetType;        // 'image' | 'pdf'
    scope: 'all' | 'content' | 'theme'; // Target application scope
  };

  // Schedule Configuration
  schedule: {
    startDate: string;       // ISO 8601 string in UTC (e.g. 2026-12-01T00:00:00Z)
    endDate: string;         // ISO 8601 string in UTC (e.g. 2026-12-31T23:59:59Z)
    recurrence: RecurrenceType; // 'annual' re-evaluates MM-DD continuously
    timezone: string;        // Source display timezone (e.g. "Europe/London")
  };

  // Replacement Asset Configuration
  replacementMedia: {
    id?: string;             // Emdash Media Library ID
    url: string;             // Target asset replacement path
    altText?: string;        // Optional accessible alt text override
  };

  createdAt: string;
  updatedAt: string;
}
