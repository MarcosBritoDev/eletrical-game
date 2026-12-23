export type ShiftDay = 0 | 1 | 2 | 3 | 4 | 5;

export type InspectionDocumentType =
  | 'OS'
  | 'FIELD_REPORT'
  | 'NAMEPLATE'
  | 'LOTO_PERMIT'
  | 'VFD_PRINT'
  | 'NETWORK_CONFIG';

export type RuleCategory =
  | 'NR10'
  | 'MOTORS'
  | 'SENSORS'
  | 'VFD'
  | 'PLC'
  | 'PNEUMATICS'
  | 'SAFETY'
  | 'NETWORKS'
  | 'PID';

export interface DocumentField {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly highlightable?: boolean;
}

export interface InspectionDocument {
  readonly type: InspectionDocumentType;
  readonly title: string;
  readonly fields: readonly DocumentField[];
  readonly signature?: string;
  readonly date?: string;
}

export interface DiscrepancyRule {
  readonly id: string;
  readonly category: RuleCategory;
  readonly description: string;
  readonly fieldPair: readonly [string, string];
  readonly accidentReport: string;
}

export interface CatalogRule extends DiscrepancyRule {
  readonly unlockDay: ShiftDay;
  readonly title: string;
}

export interface InspectionCase {
  readonly id: string;
  readonly day: ShiftDay;
  readonly requester: string;
  readonly urgencyMessage: string;
  readonly documents: readonly InspectionDocument[];
  readonly isValid: boolean;
  readonly discrepancy?: DiscrepancyRule;
  readonly tutorialNote?: string;
  readonly seed?: number;
}

export const RULE_CATEGORY_LABELS: Readonly<Record<RuleCategory, string>> = {
  NR10: 'NR-10',
  MOTORS: 'Motores',
  SENSORS: 'Sensores',
  VFD: 'Inversor (VFD)',
  PLC: 'CLP',
  PNEUMATICS: 'Pneumática',
  SAFETY: 'NR-12',
  NETWORKS: 'Redes',
  PID: 'PID / 4–20mA',
};
