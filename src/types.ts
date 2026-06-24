export type DBMS = 'oracle' | 'sap_abap' | 'ms_sql';

export interface ERPEntity {
  tableName: string;
  description: string;
  columns: {
    sourceField: string;
    sourceType: string;
    targetField: string;
    targetType: string;
    isPrimaryKey: boolean;
    isNullable: boolean;
    mappingRule: string;
  }[];
  constraints: string[];
  estimatedRows: number;
}

export interface MigrationJob {
  id: string;
  tableName: string;
  status: 'idle' | 'running' | 'completed' | 'paused' | 'failed';
  totalRows: number;
  migratedRows: number;
  errorsCount: number;
  avgSpeed: number; // records per second
  startedAt?: string;
}

export interface ConsoleLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'success' | 'error';
  message: string;
}
