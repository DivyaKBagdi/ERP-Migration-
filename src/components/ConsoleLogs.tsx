import React, { useState } from 'react';
import { Terminal, ShieldCheck, Trash2, Filter } from 'lucide-react';
import { ConsoleLog } from '../types';

interface ConsoleLogsProps {
  logs: ConsoleLog[];
  onClearLogs: () => void;
}

export default function ConsoleLogs({ logs, onClearLogs }: ConsoleLogsProps) {
  const [filterLevel, setFilterLevel] = useState<ConsoleLog['level'] | 'all'>('all');

  const filteredLogs = logs.filter(log => {
    if (filterLevel === 'all') return true;
    return log.level === filterLevel;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col h-[280px] shadow-sm relative overflow-hidden" id="console-logs-root">
      
      {/* Header section of Terminal */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-650" />
          <h2 className="text-xs font-bold text-slate-900 tracking-wider uppercase font-mono">Live Transaction Audit Protocol</h2>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </div>

        {/* Filter controls + Clear logs button */}
        <div className="flex items-center gap-1.5 font-mono">
          <div className="flex items-center bg-slate-50 border border-slate-100 px-2 py-1 rounded-xl gap-1">
            <Filter className="w-3 h-3 text-slate-400" />
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as any)}
              className="bg-transparent border-none text-[10px] text-slate-600 focus:outline-none cursor-pointer pr-1 font-bold"
            >
              <option value="all">ALL VERBOSE</option>
              <option value="info">INFO</option>
              <option value="success">SUCCESS</option>
              <option value="warning">WARNING</option>
              <option value="error">CRITICAL</option>
            </select>
          </div>

          <button
            onClick={onClearLogs}
            className="flex items-center justify-center p-2 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl text-slate-500 hover:text-rose-600 cursor-pointer transition-colors"
            title="Clear Log Console"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal log window with dark premium look typical of bento-term blocks */}
      <div className="flex-1 bg-slate-900 rounded-2xl p-4 overflow-y-auto space-y-1.5 scrollbar-thin select-text text-slate-300 border border-slate-950 shadow-inner">
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-xs font-mono">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 mr-2" /> Static Buffer. Raw transaction socket online.
          </div>
        ) : (
          filteredLogs.map(log => {
            const levelColor = 
              log.level === 'success' ? 'text-emerald-400 font-bold' :
              log.level === 'warning' ? 'text-amber-400 font-bold' :
              log.level === 'error' ? 'text-rose-400 font-bold' :
              'text-indigo-300 font-semibold';

            const levelBadge = 
              log.level === 'success' ? '[ OK ]' :
              log.level === 'warning' ? '[WARN]' :
              log.level === 'error' ? '[WARN]' :
              '[INFO]';

            return (
              <div key={log.id} className="text-[10px] font-mono leading-relaxed hover:bg-slate-800/60 p-1 rounded transition-colors flex items-start gap-1.5">
                <span className="text-slate-500 font-medium shrink-0">
                  {log.timestamp}
                </span>
                
                <span className={`shrink-0 ${levelColor}`}>
                  {levelBadge}
                </span>

                <span className="text-slate-200">
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Footer system details */}
      <div className="mt-3 pt-2 border-t border-slate-100 text-[9px] text-slate-400 font-mono font-bold flex items-center justify-between">
        <span>Connection Endpoint: CLOUD-GATEWAY-TLS-v1.3</span>
        <span>Checksum Integrity Index: 0x9AF804D</span>
      </div>

    </div>
  );
}
