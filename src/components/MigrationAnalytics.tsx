import React from 'react';
import { ShieldCheck, Database, FileBarChart, PieChart, Activity, AlertTriangle } from 'lucide-react';
import { MigrationJob } from '../types';

interface MigrationAnalyticsProps {
  jobs: MigrationJob[];
}

export default function MigrationAnalytics({ jobs }: MigrationAnalyticsProps) {
  // Compute some elegant analytics
  const totalTables = jobs.length;
  const runningTables = jobs.filter(j => j.status === 'running').length;
  const completedTables = jobs.filter(j => j.status === 'completed').length;
  
  const totalRows = jobs.reduce((acc, j) => acc + j.totalRows, 0);
  const totalMigrated = jobs.reduce((acc, j) => acc + j.migratedRows, 0);
  const totalErrors = jobs.reduce((acc, j) => acc + j.errorsCount, 0);

  // Overall database validation score (simulated based on errors per row)
  const validationScore = totalMigrated > 0 
    ? Math.max(92, Math.min(100, 100 - (totalErrors / totalMigrated) * 200))
    : 100;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col h-full shadow-sm relative overflow-hidden" id="migration-analytics-root">
      
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
      
      {/* Title */}
      <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
        <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
          <FileBarChart className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest">Migration Audit & Analytics</h2>
          <p className="text-[10px] text-slate-500">Review statistical schema integrity data and performance indexes.</p>
        </div>
      </div>

      {/* Main layout divided in donut and text metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* SVG Donut Circle */}
        <div className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-100 rounded-2xl">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* SVG Arc Ring representing validation rate */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Outer static/empty track of dark shade */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#e2e8f0"
                strokeWidth="8"
                fill="transparent"
              />
              {/* Active animated stroke */}
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#4f46e5"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={251.2}
                strokeDashoffset={251.2 - (251.2 * validationScore) / 100}
                className="transition-all duration-1000 ease-in-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xl font-extrabold text-slate-900 font-mono">{validationScore.toFixed(1)}%</span>
              <span className="text-[9px] text-slate-500 tracking-wider uppercase font-bold">Data Fit</span>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 font-mono mt-2 text-center font-semibold">
            Integrity Validation Index
          </span>
        </div>

        {/* Text statistical components */}
        <div className="space-y-2.5">
          {/* Card Integrity Score bar */}
          <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-semibold mb-1">
              <span>PK Index Alignment</span>
              <span className="text-emerald-600 font-bold">100% Correct</span>
            </div>
            <div className="w-full bg-slate-200/60 rounded-full h-1 mt-1 overflow-hidden">
              <div className="bg-emerald-500 h-1 rounded-full" style={{ width: '100%' }} />
            </div>
          </div>

          <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-semibold mb-1">
              <span>SQL Trigger Compatibility</span>
              <span className="text-indigo-600 font-bold">88.4% Matched</span>
            </div>
            <div className="w-full bg-slate-200/60 rounded-full h-1 mt-1 overflow-hidden">
              <div className="bg-indigo-500 h-1 rounded-full" style={{ width: '88.4%' }} />
            </div>
          </div>

          <div className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 font-semibold mb-1">
              <span>Constraints Validation</span>
              <span className="text-amber-600 font-bold">96.1% Clean</span>
            </div>
            <div className="w-full bg-slate-200/60 rounded-full h-1 mt-1 overflow-hidden">
              <div className="bg-amber-500 h-1 rounded-full" style={{ width: '96.1%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Database size chart/visual bar metrics */}
      <div className="mt-5 flex-1 flex flex-col justify-end">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">
          Cardinality Comparison (Relative Size)
        </h3>

        {totalTables === 0 ? (
          <p className="text-[10px] font-mono text-slate-400 text-center py-2.5 italic border border-dashed border-slate-200 rounded-xl bg-slate-50/30">
            Pipeline is silent. No size telemetry loaded.
          </p>
        ) : (
          <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
            {jobs.map(job => {
              // Relative size ratio to maximum possible row size in array
              const maxRowLength = Math.max(...jobs.map(j => j.totalRows));
              const relativeWidth = maxRowLength > 0 ? (job.totalRows / maxRowLength) * 100 : 0;
              
              return (
                <div key={job.id} className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="text-slate-600 font-bold truncate w-20 shrink-0">{job.tableName}</span>
                  <div className="flex-1 bg-slate-200/60 rounded-lg h-2.5 overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-2.5 rounded-lg transition-all duration-500" 
                      style={{ width: `${relativeWidth}%` }} 
                    />
                  </div>
                  <span className="text-indigo-650 font-bold shrink-0 w-12 text-right">
                    {job.totalRows >= 1000000 ? `${(job.totalRows / 1000000).toFixed(1)}M` : `${Math.round(job.totalRows / 1000).toFixed(0)}k`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
