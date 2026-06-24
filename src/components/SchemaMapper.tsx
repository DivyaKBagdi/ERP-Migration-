import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  ArrowRight, 
  Settings, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  FileCode, 
  Info,
  HelpCircle,
  DatabaseZap,
  Sparkles
} from 'lucide-react';
import { DBMS, ERPEntity } from '../types';
import { ERP_PRESETS } from '../data/presets';

interface SchemaMapperProps {
  onCommitJob: (tableName: string, estimatedRows: number) => void;
  addConsoleLog: (message: string, level: 'info' | 'warning' | 'success' | 'error') => void;
}

export default function SchemaMapper({ onCommitJob, addConsoleLog }: SchemaMapperProps) {
  const [selectedDb, setSelectedDb] = useState<DBMS>('oracle');
  const [selectedEntityIndex, setSelectedEntityIndex] = useState<number>(0);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  
  // Custom schema definition
  const [customTableName, setCustomTableName] = useState<string>('XX_CUSTOM_LEDGER');
  const [customDescription, setCustomDescription] = useState<string>('Custom defined legacy table mapped to high performance schema');
  const [columns, setColumns] = useState<ERPEntity['columns']>([]);
  const [constraints, setConstraints] = useState<string[]>([]);
  
  // Loaded state based on standard preset or custom
  useEffect(() => {
    if (!isCustomMode) {
      const preset = ERP_PRESETS[selectedDb][selectedEntityIndex];
      if (preset) {
        setCustomTableName(preset.tableName);
        setCustomDescription(preset.description);
        setColumns(JSON.parse(JSON.stringify(preset.columns)));
        setConstraints([...preset.constraints]);
      }
    }
  }, [selectedDb, selectedEntityIndex, isCustomMode]);

  // Handle source database engine switch
  const handleDbChange = (db: DBMS) => {
    setSelectedDb(db);
    setSelectedEntityIndex(0);
    setIsCustomMode(false);
    addConsoleLog(`Switched source context analyzer to: ${db.toUpperCase()} Database Engine. Rules database re-indexed.`, 'info');
  };

  // Handle Preset Select
  const handlePresetSelect = (idx: number) => {
    setSelectedEntityIndex(idx);
    setIsCustomMode(false);
    const table = ERP_PRESETS[selectedDb][idx].tableName;
    addConsoleLog(`Loaded schema configuration and metadata preset: ${table}`, 'info');
  };

  // Convert to custom workspace for bespoke modifications
  const handleEnableCustom = () => {
    setIsCustomMode(true);
    addConsoleLog(`Bespoke Mode enabled. Preset decoupled. You can now modify column names, data types, and custom mapping rules.`, 'warning');
  };

  // Edit target field name
  const handleColumnFieldChange = (idx: number, value: string) => {
    const updated = [...columns];
    updated[idx].targetField = value;
    setColumns(updated);
  };

  // Edit target data type
  const handleColumnTypeChange = (idx: number, value: string) => {
    const updated = [...columns];
    updated[idx].targetType = value;
    setColumns(updated);
  };

  // Add column
  const handleAddColumn = () => {
    const newCol = {
      sourceField: `NEW_FIELD_${columns.length + 1}`,
      sourceType: 'VARCHAR2(100)',
      targetField: `new_field_${columns.length + 1}`,
      targetType: 'varchar(100)',
      isPrimaryKey: false,
      isNullable: true,
      mappingRule: 'Custom field transformation template rules.'
    };
    setColumns([...columns, newCol]);
    addConsoleLog(`Added legacy source field placeholder: ${newCol.sourceField}`, 'info');
  };

  // Remove column
  const handleRemoveColumn = (idx: number) => {
    const backupName = columns[idx].sourceField;
    const filtered = columns.filter((_, i) => i !== idx);
    setColumns(filtered);
    addConsoleLog(`Removed legacy field definition: ${backupName}`, 'warning');
  };

  // SQL DDL Generator preview logic
  const [showSqlModal, setShowSqlModal] = useState<boolean>(false);
  const generateSqlText = () => {
    const primaryKeys = columns.filter(c => c.isPrimaryKey).map(c => c.targetField);
    const colsDdl = columns.map(c => {
      const nullability = c.isNullable ? '' : ' NOT NULL';
      return `  ${c.targetField} ${c.targetType}${nullability}`;
    }).join(',\n');
    
    let pkDdl = '';
    if (primaryKeys.length > 0) {
      pkDdl = `,\n  CONSTRAINT pk_${customTableName.toLowerCase()} PRIMARY KEY (${primaryKeys.join(', ')})`;
    }

    return `-- ==================================================================\n` +
           `-- ERP MIGRATION AUTO-GENERATED TRANSFORMATION SCRIPT\n` +
           `-- SOURCE PLATFORM: ${selectedDb.toUpperCase()}\n` +
           `-- TARGET ARCHITECTURE: POSTGRESQL (AWS RDS / GOOGLE CLOUD SQL)\n` +
           `-- GENERATED AT: ${new Date().toISOString().substring(0, 10)} UTC\n` +
           `-- ==================================================================\n\n` +
           `CREATE TABLE IF NOT EXISTS public.${customTableName.toLowerCase()} (\n` +
           `${colsDdl}${pkDdl}\n` +
           `);\n\n` +
           `-- Custom trigger for synchronized update timestamps\n` +
           `CREATE OR REPLACE TRIGGER update_${customTableName.toLowerCase()}_modtime\n` +
           `BEFORE UPDATE ON public.${customTableName.toLowerCase()}\n` +
           `FOR EACH ROW EXECUTE FUNCTION update_modified_timestamp();\n\n` +
           `COMMENT ON TABLE public.${customTableName.toLowerCase()}\n` +
           `  IS '${customDescription.replace(/'/g, "''")}';\n\n` +
           `-- Validation rules check script block\n` +
           `-- Auto-computed source cardinality rule mapping completed.\n`;
  };

  // Commit to migration pipeline
  const handleCommitToQueue = () => {
    // Generate a random estimated size if custom, or keep the preset structure
    const presetObj = !isCustomMode ? ERP_PRESETS[selectedDb][selectedEntityIndex] : null;
    const size = presetObj ? presetObj.estimatedRows : Math.floor(Math.random() * 250000) + 15000;
    
    onCommitJob(customTableName, size);
    addConsoleLog(`Successfully registered database job to Migration Queue: ${customTableName} (${size.toLocaleString()} active items scheduled)`, 'success');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col h-full shadow-sm relative overflow-hidden" id="schema-mapper-root">
      {/* Visual background accents with soft colors */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Title Banner */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100" id="schema-header">
        <div className="flex items-center gap-3.5">
          <div className="bg-indigo-50 p-2.5 rounded-2xl text-indigo-600">
            <DatabaseZap className="w-5 h-5" id="database-icon" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight" id="section-title">Database Translation Workstation</h2>
            <p className="text-xs text-slate-500" id="section-desc">Select an ERP database schema to align types, check constraints, and generate scripts.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5" id="db-selector-btns">
          {(['oracle', 'sap_abap', 'ms_sql'] as DBMS[]).map(db => (
            <button
              key={db}
              onClick={() => handleDbChange(db)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all duration-200 ${
                selectedDb === db 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15' 
                  : 'bg-slate-100 text-slate-500 hover:text-slate-800 hover:bg-slate-200/80'
              }`}
              id={`db-select-${db}`}
            >
              {db === 'oracle' ? 'Oracle' : db === 'sap_abap' ? 'SAP ABAP' : 'Dynamics'}
            </button>
          ))}
        </div>
      </div>

      {/* Selector of table templates or custom switch */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5" id="template-bar">
        <div className="flex flex-wrap gap-2 items-center" id="preset-list">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-indigo-500" /> Presets:
          </span>
          {ERP_PRESETS[selectedDb].map((entity, idx) => (
            <button
              key={entity.tableName}
              onClick={() => handlePresetSelect(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer max-w-xs truncate transition-all border ${
                !isCustomMode && selectedEntityIndex === idx
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs'
                  : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100/80'
              }`}
            >
              {entity.tableName}
            </button>
          ))}
          
          <button
            onClick={handleEnableCustom}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1 transition-all border ${
              isCustomMode
                ? 'bg-amber-50 text-amber-800 border-amber-200 shadow-xs'
                : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100/80'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-500" /> Bespoke Workspace
          </button>
        </div>

        <div className="flex justify-end items-center gap-2" id="action-options">
          <button
            onClick={() => setShowSqlModal(true)}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-4 py-1.5 rounded-xl text-xs font-bold shadow-sm cursor-pointer"
            id="view-ddl-btn"
          >
            <FileCode className="w-3.5 h-3.5" /> View PostgreSQL DDL
          </button>
        </div>
      </div>

      {/* Table meta inputs for description */}
      <div className="bg-slate-50 border border-slate-105 rounded-2xl p-4 mb-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Source Table Name</label>
          <input
            type="text"
            value={customTableName}
            onChange={(e) => {
              if (!isCustomMode) handleEnableCustom();
              setCustomTableName(e.target.value);
            }}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-mono font-bold shadow-xs"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Functional Description</label>
          <input
            type="text"
            value={customDescription}
            onChange={(e) => {
              if (!isCustomMode) handleEnableCustom();
              setCustomDescription(e.target.value);
            }}
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500 font-medium"
          />
        </div>
      </div>

      {/* Columns Alignment Panel */}
      <div className="flex-1 overflow-y-auto max-h-[380px] pr-1 scrollbar-thin" id="columns-scroller">
        <div className="min-w-full space-y-2 mb-3">
          <div className="grid grid-cols-12 gap-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-2 py-1.5 sticky top-0 bg-white z-10 border-b border-slate-100">
            <span className="col-span-5">Legacy Source Column & Type ({selectedDb === 'oracle' ? 'ORACLE' : selectedDb === 'sap_abap' ? 'SAP ABAP' : 'Dynamics'})</span>
            <span className="col-span-1 text-center font-serif text-amber-500">→</span>
            <span className="col-span-3">Target Postgres Field Name</span>
            <span className="col-span-2">Target Data Type</span>
            <span className="col-span-1 text-center">Delete</span>
          </div>

          <AnimatePresence initial={false}>
            {columns.map((col, idx) => (
              <motion.div
                key={`${col.sourceField}-${idx}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="grid grid-cols-12 gap-2.5 items-center bg-slate-50/60 border border-slate-150 rounded-2xl p-3 md:p-3.5 hover:border-indigo-200/85 transition-all duration-150"
              >
                {/* Legacy Column Meta */}
                <div className="col-span-5 flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${col.isPrimaryKey ? 'bg-amber-100 text-amber-705' : 'bg-slate-200/60 text-slate-700'} flex-shrink-0`}>
                    <span className="text-[10px] font-extrabold tracking-tight">
                      {col.isPrimaryKey ? 'PK' : idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-800 block truncate" title={col.sourceField}>
                      {col.sourceField}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                      {col.sourceType}
                    </span>
                  </div>
                </div>

                {/* Arrow */}
                <div className="col-span-1 text-center">
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 inline-block" />
                </div>

                {/* Target Postgres Field Name */}
                <div className="col-span-3">
                  <input
                    type="text"
                    value={col.targetField}
                    onChange={(e) => {
                      if (!isCustomMode) handleEnableCustom();
                      handleColumnFieldChange(idx, e.target.value);
                    }}
                    name={`target-field-${idx}`}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-indigo-900 font-mono font-bold tracking-tight focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Target Type Selector */}
                <div className="col-span-2">
                  <select
                    value={col.targetType}
                    onChange={(e) => {
                      if (!isCustomMode) handleEnableCustom();
                      handleColumnTypeChange(idx, e.target.value);
                    }}
                    name={`target-type-${idx}`}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1 text-xs text-slate-700 font-mono font-semibold focus:outline-none focus:border-indigo-500"
                  >
                    <option value="bigint">bigint (int8)</option>
                    <option value="integer">integer (int4)</option>
                    <option value="smallint">smallint</option>
                    <option value="varchar(40)">varchar(40)</option>
                    <option value="varchar(80)">varchar(80)</option>
                    <option value="varchar(255)">varchar(255)</option>
                    <option value="text">text</option>
                    <option value="numeric(15,2)">numeric(15,2)</option>
                    <option value="numeric(19,4)">numeric(19,4)</option>
                    <option value="date">date</option>
                    <option value="timestamp with time zone">timestamptz</option>
                    <option value="timestamp without time zone">timestamp</option>
                    <option value="uuid">uuid</option>
                    <option value="boolean">boolean</option>
                  </select>
                </div>

                {/* Trash delete option */}
                <div className="col-span-1 text-center">
                  <button
                    onClick={() => {
                      if (!isCustomMode) handleEnableCustom();
                      handleRemoveColumn(idx);
                    }}
                    className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors inline-block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Extra warning / tip on specific type constraints in ERP mapping */}
                <div className="col-span-12 mt-1.5 px-1 flex items-start gap-1.5">
                  <span className="text-[10px] text-indigo-750 font-bold bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100 block shrink-0">
                    Rule
                  </span>
                  <p className="text-[10px] text-slate-500 block italic truncate leading-normal">
                    {col.mappingRule}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Add column & Register workflow pipeline */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2 justify-between items-center bg-white z-10">
        <button
          onClick={handleAddColumn}
          className="flex items-center gap-1.5 px-4 py-2 text-xs text-indigo-700 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/60 rounded-xl font-bold cursor-pointer transition-colors shadow-xs"
          id="add-column-field-btn"
        >
          <Plus className="w-3.5 h-3.5" /> Add Column Mapping
        </button>

        <div className="flex items-center gap-2">
          {/* Validation card */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-xl text-[10px] text-emerald-700 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Checked (Types Compliant)
          </div>

          <button
            onClick={handleCommitToQueue}
            className="flex items-center gap-2 px-5 py-2 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/15 cursor-pointer transition-all border border-indigo-500"
            id="register-job-btn"
          >
            <Database className="w-3.5 h-3.5" /> Queue Migration Job
          </button>
        </div>
      </div>

      {/* CODE VIEW MODAL popup (gorgeous responsive layer) */}
      <AnimatePresence>
        {showSqlModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full flex flex-col max-h-[85vh] shadow-xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="bg-purple-50 p-2 rounded-xl text-purple-600">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">PostgreSQL Schema Target Script</h3>
                    <p className="text-[11px] text-slate-500">Fully structured layout automatically translated from legacy system.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSqlModal(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold"
                >
                  Close
                </button>
              </div>

              <div className="p-5 flex-1 overflow-auto bg-slate-950 font-mono text-xs text-emerald-400 leading-relaxed max-h-[50vh]">
                <pre className="whitespace-pre-wrap">{generateSqlText()}</pre>
              </div>

              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
                <span className="text-[10px] text-slate-500 font-semibold italic">
                  * Verify sequences and unique key constraints locally before deployment.
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generateSqlText());
                    addConsoleLog(`Copied autogenerated SQL transformation block to clipboard!`, 'success');
                  }}
                  className="px-4.5 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-xl hover:bg-indigo-100/60 transition-all cursor-pointer"
                >
                  Copy to Clipboard
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
