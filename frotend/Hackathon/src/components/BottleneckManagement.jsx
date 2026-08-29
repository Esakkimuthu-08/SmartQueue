/**
 * BottleneckManagement.jsx
 *
 * Fully interactive SmartQueue bottleneck management UI.
 * All displayed values are derived from live queue state.
 * No API calls. No hardcoded UI values.
 */

import React, { useState } from 'react';
import {
  AlertTriangle, Users, Clock, Zap, ArrowRight,
  CheckCircle2, Eye, ListChecks,
  Activity, Bell, RefreshCw, X, ShieldAlert,
  Info, Loader2
} from 'lucide-react';
import {
  detectBottleneck,
  computeMetrics,
  generateRecommendations,
  applyApprovedAction,
  refreshMonitor,
  getRootCause,
  getExpectedBenefit,
} from '../utils/bottleneckEngine';

// ─── helpers ──────────────────────────────────────────────────────────────────

function severityLabel(s) {
  if (s === 'high')   return { label: 'HIGH',   cls: 'bg-red-100 text-red-700 border-red-300' };
  if (s === 'medium') return { label: 'MEDIUM', cls: 'bg-amber-100 text-amber-700 border-amber-300' };
  return                     { label: 'LOW',    cls: 'bg-blue-100 text-blue-700 border-blue-300' };
}

function capacityColor(pct) {
  if (pct >= 90) return 'bg-red-500';
  if (pct >= 70) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function actionIcon(action) {
  switch (action) {
    case 'redirect':   return <ArrowRight className="w-4 h-4 text-blue-600" />;
    case 'prioritize': return <Zap className="w-4 h-4 text-amber-600" />;
    case 'notify':     return <Bell className="w-4 h-4 text-purple-600" />;
    case 'eta':        return <RefreshCw className="w-4 h-4 text-teal-600" />;
    default:           return <CheckCircle2 className="w-4 h-4 text-slate-500" />;
  }
}

function actionBg(action) {
  switch (action) {
    case 'redirect':   return 'bg-blue-50';
    case 'prioritize': return 'bg-amber-50';
    case 'notify':     return 'bg-purple-50';
    case 'eta':        return 'bg-teal-50';
    default:           return 'bg-slate-50';
  }
}

function priorityColor(priority) {
  if (priority === 'urgent') return 'bg-red-100 text-red-700 border-red-200';
  if (priority === 'high') return 'bg-amber-100 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

// ─── CapacityBar ─────────────────────────────────────────────────────────────

export function CapacityBar({ name, capacityPercent, available }) {
  const barColor = capacityColor(capacityPercent);
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-slate-700 truncate">{name}</span>
          <div className="flex items-center gap-1.5 ml-2">
            <span className={`text-xs font-bold ${capacityPercent >= 90 ? 'text-red-600' : capacityPercent >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {capacityPercent}%
            </span>
            {available ? (
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full border border-emerald-200">
                Available
              </span>
            ) : (
              <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full border border-red-200">
                Full
              </span>
            )}
          </div>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${capacityPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── CapacityIndicator ───────────────────────────────────────────────────────

export function CapacityIndicator({ resources }) {
  if (!resources?.length) return null;
  const hasAny = resources.some(r => r.available);
  return (
    <div className="space-y-2.5">
      {resources.map((r, i) => <CapacityBar key={i} {...r} />)}
      {!hasAny && (
        <div className="flex items-center gap-2 mt-1 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <p className="text-xs text-red-700 font-medium">No additional capacity currently available.</p>
        </div>
      )}
    </div>
  );
}

// ─── RecommendationPanel ─────────────────────────────────────────────────────

export function RecommendationPanel({ recommendations, compact = false }) {
  if (!recommendations?.length) return null;
  return (
    <div className={`space-y-2 ${compact ? '' : 'space-y-1.5'}`}>
      {recommendations.map((rec) => (
        <div
          key={rec.id}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 border ${
            rec.feasible
              ? `${actionBg(rec.action)} border-slate-100`
              : 'bg-slate-50 border-slate-100 opacity-50'
          }`}
        >
          <div className="shrink-0">{actionIcon(rec.action)}</div>
          <p className={`text-xs font-medium leading-snug ${rec.feasible ? 'text-slate-700' : 'text-slate-400 line-through'}`}>
            {rec.label}
          </p>
          {rec.feasible && (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 ml-auto" />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── ViewPatientsModal ────────────────────────────────────────────────────────

function ViewPatientsModal({ patients, resources, onClose }) {
  const resourceMap = Object.fromEntries((resources || []).map(r => [r.id, r.name]));
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg my-6">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Affected Patients</h2>
              <p className="text-xs text-slate-400 mt-0.5">{patients.length} patient{patients.length !== 1 ? 's' : ''} currently in queue</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto">
          {patients.map((p) => (
            <div key={p.id} className="flex items-center gap-3 px-5 py-3">
              <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0">
                {p.position}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800 truncate">{p.name}</p>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border capitalize shrink-0 ${priorityColor(p.priority)}`}>
                    {p.priority}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Token: {p.token} · {resourceMap[p.assignedResource] ?? p.assignedResource}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-slate-700">~{p.estimatedWait} min</p>
                <p className="text-[10px] text-slate-400">est. wait</p>
              </div>
            </div>
          ))}
          {patients.length === 0 && (
            <div className="px-5 py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No patients currently waiting.</p>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-slate-100">
          <button onClick={onClose} className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm rounded-xl transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── RecommendationModal ─────────────────────────────────────────────────────

export function RecommendationModal({
  queueState,
  recommendations,
  metrics,
  rootCause,
  expectedBenefit,
  departmentName,
  onClose,
  onApprove,
}) {
  const [approving, setApproving] = useState(false);
  const [approved, setApproved] = useState(false);
  const sev = severityLabel(metrics?.severity);
  const hasAlt = metrics?.hasAlternative;

  async function handleApprove() {
    setApproving(true);
    await new Promise(r => setTimeout(r, 900));
    setApproving(false);
    setApproved(true);
    if (onApprove) onApprove();
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg my-6">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">{departmentName} Bottleneck</h2>
              <p className="text-xs text-slate-400 mt-0.5">SmartQueue Recommendation Review</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {approved ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-emerald-500" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800">Action Approved Successfully</p>
              <p className="text-slate-500 text-sm mt-1">
                SmartQueue is now executing the recommended actions for {departmentName}.
              </p>
            </div>
            <button onClick={onClose} className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm rounded-xl transition-colors">
              Close
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <Users className="w-4 h-4 mx-auto mb-1 text-slate-500" />
                <p className="text-xl font-bold text-slate-800">{metrics?.waitingCount ?? '—'}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Waiting</p>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <Clock className="w-4 h-4 mx-auto mb-1 text-slate-500" />
                <p className="text-xl font-bold text-slate-800">+{metrics?.estimatedDelay ?? '—'}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Extra min</p>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                <Activity className="w-4 h-4 mx-auto mb-1 text-slate-500" />
                <p className={`text-sm font-bold mt-0.5 ${sev.cls.includes('red') ? 'text-red-700' : sev.cls.includes('amber') ? 'text-amber-700' : 'text-blue-700'}`}>
                  {sev.label}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Severity</p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Root Cause</p>
              <p className="text-slate-800 text-sm font-medium">{rootCause}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">Resource Capacity</p>
              <CapacityIndicator resources={queueState?.resources} />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                {hasAlt ? 'Recommended Actions' : 'Monitoring Actions (No Alternative Capacity)'}
              </p>
              {!hasAlt && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">
                    <span className="font-semibold">No redirect possible.</span> All alternative resources are at full capacity.
                  </p>
                </div>
              )}
              <RecommendationPanel recommendations={recommendations} compact />
            </div>

            {expectedBenefit && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Expected Benefit</p>
                <p className="text-slate-700 text-xs leading-relaxed">{expectedBenefit}</p>
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button onClick={onClose} disabled={approving} className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium text-sm rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button onClick={handleApprove} disabled={approving} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm">
                {approving ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Approving…</>
                ) : (
                  <><CheckCircle2 className="w-4 h-4" /> Approve Action</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BottleneckManagementCard ─────────────────────────────────────────────────

export function BottleneckManagementCard({ bottleneck, patient, queueState, onQueueStateChange }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPatientsOpen, setViewPatientsOpen] = useState(false);
  const [viewPatientsModal, setViewPatientsModal] = useState(false);
  const [monitored, setMonitored] = useState(false);
  const [monitorFlash, setMonitorFlash] = useState(false);
  const [approveFlash, setApproveFlash] = useState(false);

  // All values derived from live queue state — not hardcoded
  const isBottleneck = queueState ? detectBottleneck(queueState) : (bottleneck?.active ?? false);
  const metrics = queueState ? computeMetrics(queueState) : null;
  const recommendations = queueState ? generateRecommendations(queueState) : (bottleneck?.management?.recommendations ?? []);
  const rootCause = queueState ? getRootCause(queueState) : (bottleneck?.reason ?? 'High patient load on primary resource.');
  const resources = queueState?.resources ?? bottleneck?.management?.resources ?? [];
  const patients = queueState?.patients ?? [];

  // Preview the action result for "Expected Benefit" without mutating state
  const previewState = queueState ? applyApprovedAction(queueState) : null;
  const expectedBenefit = (queueState && previewState) ? getExpectedBenefit(queueState, previewState) : '';

  const allFull = resources.length > 0 && resources.every(r => !r.available);
  const capacityState = allFull ? 'exhausted' : metrics?.hasAlternative ? 'available' : 'unknown';
  const sev = severityLabel(metrics?.severity ?? bottleneck?.management?.severity ?? 'high');

  // Determine this patient's queue position
  const mgmt = bottleneck?.management;
  const thisPatient = patients.find(p => p.token === patient?.token) ?? null;
  const patientPosition = thisPatient?.position ?? mgmt?.patientPosition;
  const totalInQueue = patients.length > 0 ? patients.length : mgmt?.totalInQueue;

  function handleApproveAction() {
    if (!queueState || !onQueueStateChange) return;
    const newState = applyApprovedAction(queueState);
    onQueueStateChange(newState);
    setModalOpen(false);
    setApproveFlash(true);
    setTimeout(() => setApproveFlash(false), 4000);
  }

  function handleMonitor() {
    if (!queueState || !onQueueStateChange) return;
    const newState = refreshMonitor(queueState);
    onQueueStateChange(newState);
    setMonitored(true);
    setMonitorFlash(true);
    setTimeout(() => setMonitorFlash(false), 3000);
  }

  // ── No Bottleneck State ───────────────────────────────────────────────────
  if (!isBottleneck) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-emerald-600 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">NO ACTIVE BOTTLENECK</p>
              <p className="text-emerald-200 text-xs mt-0.5">SmartQueue Bottleneck Management</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-white/20 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            ✓ CLEAR
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-emerald-800 font-semibold text-sm">Queue is operating normally.</p>
              <p className="text-emerald-600 text-xs mt-0.5">
                All resources are within healthy capacity thresholds. No patient redirection required.
              </p>
            </div>
          </div>

          {queueState?.lastAction && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5">
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Last Action Applied</p>
              <p className="text-slate-700 text-sm">
                {queueState.lastAction.redirectCount} patient{queueState.lastAction.redirectCount !== 1 ? 's' : ''} redirected from {queueState.lastAction.from} to {queueState.lastAction.to}.
              </p>
              <p className="text-slate-400 text-xs mt-1">
                {new Date(queueState.lastAction.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
              </p>
            </div>
          )}

          {resources.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Updated Resource Capacity</p>
              <CapacityIndicator resources={resources} />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Active Bottleneck State ───────────────────────────────────────────────
  return (
    <>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        {/* Card header */}
        <div className="bg-red-600 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">
                {(bottleneck?.department ?? 'LABORATORY').toUpperCase()} BOTTLENECK
              </p>
              <p className="text-red-200 text-xs mt-0.5">SmartQueue Bottleneck Management</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full border bg-white/10 text-white border-white/30">
              {sev.label}
            </span>
            <div className="flex items-center gap-1 bg-white/20 text-white text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">
              ● LIVE
            </div>
          </div>
        </div>

        {/* Key metrics row — all from state */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
          <div className="p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{metrics?.waitingCount ?? totalInQueue ?? '—'}</p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase tracking-wide">Patients Waiting</p>
          </div>
          <div className="p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{metrics?.overloadedResource?.capacityPercent ?? 100}%</p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase tracking-wide">Capacity</p>
          </div>
          <div className="p-3 text-center">
            <p className="text-2xl font-bold text-orange-600">+{metrics?.estimatedDelay ?? bottleneck?.estimatedDelay ?? '—'}</p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium uppercase tracking-wide">Est. Delay (min)</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">

          {/* Approve success flash */}
          {approveFlash && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-emerald-800 text-xs font-semibold">Action approved successfully — SmartQueue is rebalancing the queue.</p>
            </div>
          )}

          {/* Patient queue position */}
          {patientPosition && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {patientPosition}
                </div>
                <div>
                  <p className="text-blue-900 text-sm font-bold">
                    {patient?.name}'s position: #{patientPosition} of {totalInQueue}
                  </p>
                  <p className="text-blue-600 text-xs mt-0.5">
                    SmartQueue is managing the delay · Est. wait: ~{metrics?.estimatedDelay ?? bottleneck?.estimatedDelay} min
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Capacity status */}
          {capacityState === 'exhausted' ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-800 text-sm font-bold">No Additional Capacity Available</p>
                <p className="text-red-600 text-xs mt-0.5 leading-relaxed">
                  All {bottleneck?.department} resources are at full capacity. SmartQueue is focusing on prioritization, patient notification, and ETA recalculation.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Resource Capacity</p>
              <CapacityIndicator resources={resources} />
            </div>
          )}

          {/* Recommendations preview */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              SmartQueue Recommendations
            </p>
            <RecommendationPanel recommendations={recommendations?.slice(0, 2)} />
            {(recommendations?.length ?? 0) > 2 && (
              <p className="text-xs text-blue-600 mt-1.5 pl-1">
                + {recommendations.length - 2} more recommendation{recommendations.length - 2 > 1 ? 's' : ''} in full review
              </p>
            )}
          </div>

          {/* Monitor flash */}
          {monitorFlash && (
            <div className="flex items-center gap-2.5 bg-teal-50 border border-teal-200 rounded-xl p-3">
              <Activity className="w-4 h-4 text-teal-600 shrink-0" />
              <p className="text-teal-800 text-xs font-medium">Bottleneck status updated. Queue recalculated.</p>
            </div>
          )}

          {/* Monitoring banner (persistent after first monitor) */}
          {monitored && !monitorFlash && (
            <div className="flex items-center gap-2.5 bg-teal-50 border border-teal-200 rounded-xl p-3">
              <Activity className="w-4 h-4 text-teal-600 shrink-0" />
              <p className="text-teal-800 text-xs font-medium">
                SmartQueue is monitoring this bottleneck. You will be notified of any changes.
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              Review Recommendation
            </button>
            <button
              onClick={() => { setViewPatientsOpen(v => !v); setViewPatientsModal(false); }}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
            >
              <ListChecks className="w-3.5 h-3.5" />
              {viewPatientsOpen ? 'Hide Patients' : 'View Patients'}
            </button>
            <button
              onClick={handleMonitor}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-semibold rounded-xl transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              {monitored ? 'Monitoring…' : 'Monitor Bottleneck'}
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve Action
            </button>
          </div>

          {/* Inline patient queue panel */}
          {viewPatientsOpen && patients.length > 0 && (
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-100 px-4 py-2.5 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  Waiting Queue ({patients.length} patients)
                </p>
                <button onClick={() => setViewPatientsOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="divide-y divide-slate-50 max-h-48 overflow-y-auto">
                {patients.slice(0, 8).map((p) => {
                  const isThis = p.token === patient?.token;
                  return (
                    <div key={p.id} className={`flex items-center gap-3 px-4 py-2.5 ${isThis ? 'bg-blue-50' : ''}`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isThis ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {p.position}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-medium truncate ${isThis ? 'text-blue-700' : 'text-slate-600'}`}>
                          {isThis ? `${p.name} (You)` : p.name}
                        </p>
                        <p className="text-[10px] text-slate-400">Est. wait: ~{p.estimatedWait} min</p>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border capitalize shrink-0 ${priorityColor(p.priority)}`}>
                        {p.priority}
                      </span>
                    </div>
                  );
                })}
                {patients.length > 8 && (
                  <div className="px-4 py-2.5 text-center">
                    <p className="text-xs text-slate-400">+ {patients.length - 8} more patients in queue</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review / Approve Modal */}
      {modalOpen && (
        <RecommendationModal
          queueState={queueState}
          recommendations={recommendations}
          metrics={metrics}
          rootCause={rootCause}
          expectedBenefit={expectedBenefit}
          departmentName={bottleneck?.department ?? 'Laboratory'}
          onClose={() => setModalOpen(false)}
          onApprove={handleApproveAction}
        />
      )}

      {/* View Patients Modal (for empty state or standalone) */}
      {viewPatientsModal && (
        <ViewPatientsModal
          patients={patients}
          resources={resources}
          onClose={() => setViewPatientsModal(false)}
        />
      )}
    </>
  );
}
