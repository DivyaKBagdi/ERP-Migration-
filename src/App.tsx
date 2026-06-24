import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, 
  Terminal, 
  Activity, 
  Settings, 
  HelpCircle, 
  Layers, 
  ShieldAlert, 
  CheckCircle, 
  Network, 
  FolderSync, 
  Coins,
  Cpu
} from 'lucide-react';
import { MigrationJob, ConsoleLog } from './types';
import SchemaMapper from './components/SchemaMapper';
import ExecutionMonitor from './components/ExecutionMonitor';
import ConsoleLogs from './components/ConsoleLogs';
import MigrationAnalytics from './components/MigrationAnalytics';

export default function App() {
  // Pre-load representative jobs to avoid blank state on landing
  const [jobs, setJobs] = useState<MigrationJob[]>([
    {
      id: 'job_1',
      tableName: 'GL_JE_LINES',
      status: 'idle',
      totalRows: 1850000,
      migratedRows: 0,
      errorsCount: 0,
      avgSpeed: 18500,
    },
    {
      id: 'job_2',
      tableName: 'AP_INVOICES_ALL',
      status: 'completed',
      totalRows: 425000,
      migratedRows: 425000,
      errorsCount: 38,
      avgSpeed: 8200,
    },
    {
      id: 'job_3',
      tableName: 'KNA1',
      status: 'paused',
      totalRows: 124000,
      migratedRows: 62000,
      errorsCount: 0,
      avgSpeed: 4500,
    }
  ]);

  // Pre-load default console audit logs with realistic timestamps
  const [logs, setLogs] = useState<ConsoleLog[]>([
    {
      id: 'log_0',
      timestamp: '15:01:02',
      level: 'info',
      message: 'System initialization command accepted. Reading local gateway secure endpoints.'
    },
    {
      id: 'log_1',
      timestamp: '15:01:05',
      level: 'info',
      message: 'Initializing local secure tunnel via SSH-TLS gateway over port 5432.'
    },
    {
      id: 'log_2',
      timestamp: '15:01:08',
      level: 'success',
      message: 'Secure channel handshake complete. Remote Google Cloud SQL Node status: Healthy.'
    },
    {
      id: 'log_3',
      timestamp: '15:01:10',
      level: 'info',
      message: 'Default schema templates initialized for Oracle 19c, SAP ABAP and MS SQL.'
    },
    {
      id: 'log_4',
      timestamp: '15:01:15',
      level: 'warning',
      message: 'Migration target includes columns with nullable triggers. Ensure constraints are aligned.'
    }
  ]);

  // Push new log helper
  const addConsoleLog = (message: string, level: ConsoleLog['level']) => {
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newLog: ConsoleLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
      level,
      message
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Add committed schema mapper output to active jobs list
  const handleCommitJob = (tableName: string, estimatedRows: number) => {
    // Prevent duplicated table job in list
    if (jobs.some(j => j.tableName.toUpperCase() === tableName.toUpperCase())) {
      addConsoleLog(`Duplicate warning: Table ${tableName.toUpperCase()} already defined inside pipeline. Use Custom toggle to map distinct elements.`, 'warning');
      return;
    }

    const newJob: MigrationJob = {
      id: `job_${Date.now()}`,
      tableName: tableName.toUpperCase(),
      status: 'idle',
      totalRows: estimatedRows,
      migratedRows: 0,
      errorsCount: 0,
      avgSpeed: Math.floor(Math.random() * 12000) + 6000
    };

    setJobs(prev => [newJob, ...prev]);
    addConsoleLog(`Instantiated target pipeline block for table: ${tableName.toUpperCase()}`, 'success');
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans relative" id="app-workspace">
      
      {/* Background radial gradient decoration typical of modern Bento layouts */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-50/40 via-transparent to-transparent pointer-events-none" />

      {/* Main Global Header Banner in Clean Bento Style */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4" id="global-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-md shadow-indigo-600/10 text-white">
            <FolderSync className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 font-sans">
                ERP Migration Studio <span className="text-indigo-600">v2.6</span>
              </h1>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100 font-bold font-mono">
                Enterprise
              </span>
            </div>
            <p className="text-xs text-slate-500">Automated SQL Translation, Schema Mapping, and Real-Time Gateway Pipeline Orchestration.</p>
          </div>
        </div>

        {/* Global connection telemetry nodes modeled as crisp bento capsules */}
        <div className="flex items-center gap-2.5 flex-wrap" id="header-telemetry">
          {/* Node 1: Target Engine */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-2xl text-xs font-mono shadow-xs text-slate-700">
            <Database className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-slate-400">Target:</span>
            <span className="text-slate-800 font-bold">Cloud SQL (PG 16.2)</span>
          </div>

          {/* Node 2: Encryption Gateway */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-2xl text-xs font-mono shadow-xs text-slate-700">
            <Cpu className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-slate-400">Security:</span>
            <span className="text-emerald-600 font-bold">SSH-SSL</span>
          </div>

          {/* Node 3: Project ID */}
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-2xl text-xs font-mono shadow-xs text-slate-700">
            <Network className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-slate-400 font-medium">Node:</span>
            <span className="text-indigo-600 font-bold">ERP-MIG-X9</span>
          </div>
        </div>
      </header>

      {/* Main responsive grid layout modeled after Bento spacing */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6" id="main-content-grid">
        
        {/* Left Side: Schema Translation workstation (~58% space allocation) */}
        <section className="col-span-1 md:col-span-8 flex flex-col h-full" id="left-workspace-panel">
          <SchemaMapper onCommitJob={handleCommitJob} addConsoleLog={addConsoleLog} />
        </section>

        {/* Right Side: Audit and Analytics visual widget (~42% space allocation) */}
        <section className="col-span-1 md:col-span-4 flex flex-col h-full" id="right-workspace-panel">
          <MigrationAnalytics jobs={jobs} />
        </section>

        {/* Bottom Left: Orchestrator Pipeline monitor */}
        <section className="col-span-1 md:col-span-7 flex flex-col" id="bottom-left-panel">
          <ExecutionMonitor jobs={jobs} setJobs={setJobs} addConsoleLog={addConsoleLog} />
        </section>

        {/* Bottom Right: UNIX Live Telemetry logger */}
        <section className="col-span-1 md:col-span-5 flex flex-col" id="bottom-right-panel">
          <ConsoleLogs logs={logs} onClearLogs={handleClearLogs} />
        </section>

      </main>

      {/* Humble modern light footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-4 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 font-sans" id="app-footer">
        <div>
          <span>&copy; 2026 Google AI Studio Build. All standards validated by enterprise database engineering boards.</span>
        </div>
        <div className="flex items-center gap-4 mt-2 md:mt-0 font-semibold text-slate-550">
          <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> ISO 27001 Certified Gateway</span>
          <span className="text-slate-350">|</span>
          <span className="text-slate-600">Security Protocol v3.9</span>
        </div>
      </footer>

    </div>
  );
}
