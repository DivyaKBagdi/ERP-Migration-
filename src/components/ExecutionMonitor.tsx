import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  AlertOctagon, 
  Zap, 
  CheckCircle,
  Clock, 
  Activity,
  AlertTriangle
} from 'lucide-react';
import { MigrationJob } from '../types';

interface ExecutionMonitorProps {
  jobs: MigrationJob[];
  setJobs: React.Dispatch<React.SetStateAction<MigrationJob[]>>;
  addConsoleLog: (message: string, level: 'info' | 'warning' | 'success' | 'error') => void;
}

export default function ExecutionMonitor({ jobs, setJobs, addConsoleLog }: ExecutionMonitorProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stats computation
  const totalRows = jobs.reduce((acc, job) => acc + job.totalRows, 0);
  const totalMigrated = jobs.reduce((acc, job) => acc + job.migratedRows, 0);
  const totalErrors = jobs.reduce((acc, job) => acc + job.errorsCount, 0);
  const activeJobs = jobs.filter(j => j.status === 'running').length;
  const completedJobs = jobs.filter(j => j.status === 'completed').length;
  
  // Calculate average active speed
  const averageSpeed = jobs.reduce((acc, job) => {
    return job.status === 'running' ? acc + job.avgSpeed : acc;
  }, 0);

  // Percent complete overall
  const overallPercentage = totalRows > 0 ? Math.round((totalMigrated / totalRows) * 100) : 0;

  // Manage individual job play/pause action
  const toggleJobStatus = (jobId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        if (job.status === 'running') {
          addConsoleLog(`Manual halt on database pipeline task: ${job.tableName}. Sync gateway offline.`, 'warning');
          return { ...job, status: 'paused' };
        } else if (job.status === 'paused' || job.status === 'idle') {
          addConsoleLog(`Resuming sync stream for table: ${job.tableName}. Real-time integrity validating...`, 'info');
          return { ...job, status: 'running' };
        }
      }
      return job;
    }));
  };

  // Launch overall playbook trigger
  const handleStartPlaybook = () => {
    if (jobs.length === 0) {
      addConsoleLog("Migration queue is completely empty. Map or commit legacy tables to build pipeline.", "warning");
      return;
    }
    
    // Set all idle/paused/failed jobs to running
    setJobs(prev => prev.map(j => {
      if (j.status === 'idle' || j.status === 'paused' || j.status === 'failed') {
        return { ...j, status: 'running' };
      }
      return j;
    }));
    setIsPlaying(true);
    addConsoleLog("Initiating ERP Database Migration playbook. Checkpoints established; sequence engines online.", "success");
  };

  // Stop overall playbook trigger
  const handlePausePlaybook = () => {
    setJobs(prev => prev.map(j => {
      if (j.status === 'running') {
        return { ...j, status: 'paused' };
      }
      return j;
    }));
    setIsPlaying(false);
    addConsoleLog("Migration playbook paused by security architect. Gateway buffer retained.", "warning");
  };

  // Reset overall queue
  const handleResetPlaybook = () => {
    setJobs(prev => prev.map(j => ({
      ...j,
      status: 'idle',
      migratedRows: 0,
      errorsCount: 0,
    })));
    setIsPlaying(false);
    addConsoleLog("Migration playbook reset. Clean schema buffers initialized.", "info");
  };

  // Simulation engine logic running on intervals
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setJobs(prev => {
          let hasActive = false;
          const updated = prev.map(job => {
            if (job.status !== 'running') return job;

            hasActive = true;
            // Incremental rates
            const speed = job.avgSpeed;
            const nextMigrated = Math.min(job.totalRows, job.migratedRows + speed);
            const isFinished = nextMigrated >= job.totalRows;
            
            // Randomly trigger database constraints alerts/errors
            const triggerError = Math.random() < 0.04;
            const newErrors = triggerError ? Math.floor(Math.random() * 5) + 1 : 0;
            
            if (triggerError) {
              addConsoleLog(`[COMPLIANCE CHECK WARNING] ${job.tableName}: Legacy schema key encoding mismatch or null constraint skipped in bulk load. Triggering fallback indexer.`, 'error');
            }

            if (isFinished) {
              addConsoleLog(`Successfully migrated table partition data: ${job.tableName}. Row checksums matched entirely (100% load index verified).`, 'success');
              return {
                ...job,
                migratedRows: job.totalRows,
                status: 'completed' as const,
                errorsCount: job.errorsCount + newErrors
              };
            }

            return {
              ...job,
              migratedRows: nextMigrated,
              errorsCount: job.errorsCount + newErrors
            };
          });

          // Automatically power down the orchestrator when all processes reach absolute complete
          if (!hasActive) {
            setIsPlaying(false);
          }
          return updated;
        });
      }, 800);
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, setJobs]);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col h-full shadow-sm relative overflow-hidden" id="execution-monitor-root">
      
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Title block */}
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 p-2.5 rounded-2xl text-emerald-600">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Active Migration Orchestrator</h2>
            <p className="text-xs text-slate-500">Run migrations, throttle streams, review row-level integrity alerts.</p>
          </div>
        </div>

        {/* Playbook Global Action Buttons */}
        <div className="flex items-center gap-2">
          {isPlaying ? (
            <button
              onClick={handlePausePlaybook}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-605 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-sm cursor-pointer transition-all border border-amber-550"
              id="pause-migration-playbook"
            >
              <Pause className="w-3.5 h-3.5 fill-white" /> Pause Stream
            </button>
          ) : (
            <button
              onClick={handleStartPlaybook}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4.5 py-2 rounded-xl text-xs shadow-sm cursor-pointer transition-all border border-emerald-500"
              id="start-migration-playbook"
            >
              <Play className="w-3.5 h-3.5 fill-white" /> Start Playbook
            </button>
          )}

          <button
            onClick={handleResetPlaybook}
            className="flex items-center justify-center p-2 bg-slate-105 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 cursor-pointer transition-colors"
            title="Reset Pipeline Buffers"
            id="reset-migration-playbook"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top statistics panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5" id="stats-dashboard">
        {/* Metric Card: Throughput */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Orchestrator Rate</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold font-mono text-indigo-650">
              {averageSpeed > 0 ? averageSpeed.toLocaleString() : '0'}
            </span>
            <span className="text-[10px] text-slate-500 font-semibold">recs/sec</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1 font-mono font-semibold">
            <Zap className="w-3.5 h-3.5 text-indigo-500 inline-block shrink-0 animate-bounce" /> {activeJobs} active worker gateways
          </p>
        </div>

        {/* Metric Card: Transferred */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Data Transferred</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold font-mono text-emerald-600">
              {totalMigrated.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold">/ {totalRows.toLocaleString()}</span>
          </div>
          {/* Progress bar short */}
          <div className="w-full bg-slate-200/60 rounded-full h-1.5 mt-2.5 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${overallPercentage}%` }} />
          </div>
        </div>

        {/* Metric Card: Validation Failures */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Row Validation Errors</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-xl font-bold font-mono ${totalErrors > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
              {totalErrors}
            </span>
            <span className="text-[9px] text-slate-450 font-semibold">failed records</span>
          </div>
          <p className="text-[10px] text-slate-550 mt-2 flex items-center gap-1 font-mono font-semibold">
            <AlertOctagon className={`w-3.5 h-3.5 ${totalErrors > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-400'} shrink-0`} />
            {totalErrors > 0 ? 'Integrity alert bypass active' : 'Zero checksum collisions'}
          </p>
        </div>

        {/* Metric Card: Completeness */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 block">Playbook Completeness</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold font-mono text-purple-650">
              {overallPercentage}%
            </span>
            <span className="text-[10px] text-slate-400 font-semibold">({completedJobs} / {jobs.length} tables)</span>
          </div>
          <p className="text-[10px] text-slate-550 mt-2 flex items-center gap-1 font-mono font-semibold">
            <Clock className="w-3.5 h-3.5 text-purple-500 shrink-0" />
            {isPlaying ? 'Computing live ETA...' : 'Pipeline initialized'}
          </p>
        </div>
      </div>

      {/* Table jobs pipeline tracklist */}
      <div className="flex-1 overflow-y-auto max-h-[350px] pr-1 space-y-2 scrollbar-thin" id="jobs-scroller">
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-slate-200 rounded-3xl bg-slate-50/40">
            <Clock className="w-8 h-8 text-slate-350 mb-2" />
            <p className="text-xs text-slate-605 font-bold">No Active Pipelines Engaged</p>
            <p className="text-[10px] text-slate-400 max-w-[280px] mt-1 text-center font-semibold">
              Register table representations inside the translation workstation above to compile the migration pipeline queue.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {jobs.map(job => {
              const itemPct = job.totalRows > 0 ? Math.round((job.migratedRows / job.totalRows) * 100) : 0;
              const isJobCompleted = job.status === 'completed';
              const isJobRunning = job.status === 'running';
              const isJobPaused = job.status === 'paused';

              return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-slate-50/55 border border-slate-150 rounded-2xl p-3.5 hover:border-indigo-100/90 transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-800 block truncate" title={job.tableName}>
                          {job.tableName}
                        </span>
                        
                        {/* Status chip */}
                        <span className={`text-[10px] px-2 py-0.5 rounded-lg border font-extrabold uppercase shrink-0 ${
                          isJobCompleted ? 'bg-emerald-550/10 bg-emerald-50 text-emerald-700 border-emerald-100' :
                          isJobRunning ? 'bg-indigo-50 text-indigo-700 border-indigo-150 animate-pulse' :
                          isJobPaused ? 'bg-amber-50 text-amber-700 border-amber-100' :
                          'bg-slate-100 text-slate-400 border-slate-200'
                        }`}>
                          {job.status}
                        </span>
                      </div>

                      <span className="text-[10px] text-slate-550 font-semibold block mt-0.5 font-mono">
                        {job.migratedRows.toLocaleString()} / {job.totalRows.toLocaleString()} records synced
                      </span>
                    </div>

                    {/* Controls on individual job */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-slate-400 font-mono font-bold hidden md:inline">
                        Speed: <span className="font-semibold text-slate-700">{isJobRunning ? job.avgSpeed.toLocaleString() : '0'}/s</span>
                      </span>

                      {!isJobCompleted && (
                        <button
                          onClick={() => toggleJobStatus(job.id)}
                          className={`p-1.5 rounded-xl border cursor-pointer transition-all ${
                            isJobRunning 
                              ? 'bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-100'
                              : 'bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100'
                          }`}
                          title={isJobRunning ? "Pause Task Pipeline" : "Resume Task Pipeline"}
                        >
                          {isJobRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {isJobCompleted && (
                        <span className="p-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold block">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Table Progress bar line */}
                  <div className="w-full bg-slate-200/60 rounded-full h-2 overflow-hidden flex">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isJobCompleted ? 'bg-emerald-500' :
                        isJobRunning ? 'bg-gradient-to-r from-indigo-500 to-purple-500' :
                        isJobPaused ? 'bg-amber-500' : 'bg-slate-300'
                      }`}
                      style={{ width: `${itemPct}%` }}
                    />
                  </div>

                  {/* Progress statistics and Error signals for table */}
                  <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500 font-mono font-semibold">
                    <div className="flex items-center gap-1">
                      <span>Index Integrity Check:</span>
                      <span className="text-emerald-600 font-bold">Matched (CRC32)</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-650">{itemPct}% Complete</span>
                      {job.errorsCount > 0 && (
                        <span className="text-rose-600 font-bold flex items-center gap-0.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" /> {job.errorsCount} alerts
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

    </div>
  );
}
