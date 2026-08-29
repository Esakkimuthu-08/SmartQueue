import React, { useState } from 'react';
import {
  AlertTriangle, Users, Clock, CheckCircle2,
  ArrowLeft, Lightbulb, Zap, ShieldAlert,
  Loader2, AlertCircle, X
} from 'lucide-react';
import { resolveBottleneck } from '../services/bottleneckService';

const SEVERITY_CFG = {
  critical: {
    label: 'Critical',
    labelCls: 'bg-red-100 text-red-700 border-red-300',
    badgeCls: 'bg-red-600',
    banner: 'bg-red-50 border-red-200',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    btn: 'bg-red-600 hover:bg-red-700',
  },
  warning: {
    label: 'Warning',
    labelCls: 'bg-amber-100 text-amber-700 border-amber-300',
    badgeCls: 'bg-amber-500',
    banner: 'bg-amber-50 border-amber-200',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    btn: 'bg-amber-500 hover:bg-amber-600',
  },
  normal: {
    label: 'Normal',
    labelCls: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    badgeCls: 'bg-emerald-500',
    banner: 'bg-emerald-50 border-emerald-200',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    btn: 'bg-emerald-600 hover:bg-emerald-700',
  },
};

function toSeverityKey(severity) {
  if (!severity) return 'normal';
  const s = severity.toLowerCase();
  if (s === 'critical') return 'critical';
  if (s === 'warning') return 'warning';
  return 'normal';
}

function formatTime(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return isoString;
  }
}

export default function BottleneckDetail({ dept, bottleneck: bnProp, onBack, onBottleneckResolved }) {
  const bn = bnProp || (dept && dept.bottleneck) || null;

  const [showConfirm, setShowConfirm] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isResolved, setIsResolved] = useState(false);
  const [resolvedInfo, setResolvedInfo] = useState(null);
  const [resolveError, setResolveError] = useState('');

  if (!bn) {
    return (
      <div className="space-y-5">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm font-medium mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <p className="text-emerald-800 font-medium">No bottleneck data available for this department.</p>
        </div>
      </div>
    );
  }

  const severityKey = toSeverityKey(bn.severity);
  const cfg = SEVERITY_CFG[severityKey] || SEVERITY_CFG.normal;

  const patientCount = bn.patientCount ?? bn.affectedPatients ?? '—';
  const avgWaitMinutes = bn.averageWaitMinutes ?? bn.waitTime ?? '—';
  const reason = bn.reason ?? '—';
  const recommendedAction = bn.recommendedAction ?? bn.recommended ?? '—';
  const detectedAt = bn.detectedAt ? formatTime(bn.detectedAt) : '—';
  const departmentName = dept?.name || bn.department || 'Department';
  const bottleneckId = bn.id ?? null;

  async function handleResolveConfirm() {
    if (!bottleneckId) {
      setResolveError('Bottleneck ID not found. Unable to resolve.');
      setShowConfirm(false);
      return;
    }

    setIsResolving(true);
    setResolveError('');

    try {
      const result = await resolveBottleneck(bottleneckId);
      setIsResolved(true);
      setResolvedInfo({
        resolvedAt: new Date().toISOString(),
        message: typeof result === 'string' ? result : result?.message || 'Bottleneck successfully resolved.',
      });
      setShowConfirm(false);
      if (onBottleneckResolved) {
        onBottleneckResolved(bottleneckId);
      }
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        (typeof err?.response?.data === 'string' ? err.response.data : null) ||
        'Failed to resolve bottleneck. Please try again.';
      setResolveError(errMsg);
      setShowConfirm(false);
    } finally {
      setIsResolving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm font-medium mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${cfg.labelCls}`}>
                {cfg.label} Severity
              </span>
              {bottleneckId && (
                <span className="bg-slate-100 text-slate-600 text-xs font-mono px-2 py-0.5 rounded">
                  #{bottleneckId}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-800">{departmentName} Bottleneck</h2>
          </div>

          {isResolved ? (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700 text-sm font-semibold">Resolved</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-700 text-sm font-semibold">Active</span>
            </div>
          )}
        </div>
      </div>

      {isResolved && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-emerald-900 font-bold text-base">Bottleneck Resolved</p>
            <p className="text-emerald-700 text-sm mt-0.5">
              {resolvedInfo?.message || 'The bottleneck has been marked as resolved.'} Flow is being restored in {departmentName}.
            </p>
            {resolvedInfo?.resolvedAt && (
              <p className="text-emerald-600 text-xs mt-1.5 font-medium">
                Resolved at {formatTime(resolvedInfo.resolvedAt)}
              </p>
            )}
          </div>
        </div>
      )}

      {resolveError && (
        <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 rounded-2xl p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-red-800 text-sm font-semibold">Resolution Failed</p>
              <p className="text-red-700 text-xs mt-0.5">{resolveError}</p>
            </div>
          </div>
          <button
            onClick={() => setResolveError('')}
            className="text-red-400 hover:text-red-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <Users className={`w-5 h-5 mx-auto mb-2 ${isResolved ? 'text-emerald-600' : cfg.iconColor}`} />
          <p className="text-2xl font-bold text-slate-800">{patientCount}</p>
          <p className="text-slate-500 text-xs mt-0.5">Waiting Patients</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <Clock className={`w-5 h-5 mx-auto mb-2 ${isResolved ? 'text-emerald-600' : cfg.iconColor}`} />
          <p className="text-2xl font-bold text-slate-800">
            {avgWaitMinutes}
            <span className="text-sm font-normal text-slate-400 ml-0.5">min</span>
          </p>
          <p className="text-slate-500 text-xs mt-0.5">Avg Wait Time</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 text-center">
          <ShieldAlert className={`w-5 h-5 mx-auto mb-2 ${isResolved ? 'text-emerald-600' : cfg.iconColor}`} />
          <p className="text-2xl font-bold text-slate-800 capitalize">
            {isResolved ? 'Resolved' : cfg.label}
          </p>
          <p className="text-slate-500 text-xs mt-0.5">Status</p>
        </div>
      </div>

      <div className={`rounded-2xl border p-5 ${isResolved ? 'bg-slate-50 border-slate-200' : cfg.banner}`}>
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${isResolved ? 'bg-slate-200' : cfg.iconBg} shrink-0`}>
            <AlertTriangle className={`w-5 h-5 ${isResolved ? 'text-slate-600' : cfg.iconColor}`} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Root Cause</p>
            <p className="text-slate-800 font-semibold text-base">{reason}</p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="bg-blue-100 p-2 rounded-lg shrink-0">
            <Lightbulb className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-blue-500 uppercase tracking-wide mb-1">
              Recommended Action
            </p>
            <p className="text-slate-800 font-medium text-sm leading-relaxed">{recommendedAction}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Detection Info
        </h3>
        <div className="flex items-center gap-3">
          <Zap className="w-4 h-4 text-amber-500" />
          <div>
            <p className="text-sm font-medium text-slate-700">Detected at {detectedAt}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              SmartQueue automatically detected this bottleneck and alerted staff.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2">
        {isResolved ? (
          <button
            onClick={onBack}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm rounded-2xl transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        ) : (
          <button
            onClick={() => setShowConfirm(true)}
            disabled={isResolving}
            className={`w-full flex items-center justify-center gap-2 py-3.5 text-white font-semibold text-sm rounded-2xl transition-all shadow-md active:scale-[0.99] ${cfg.btn} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Zap className="w-4 h-4" />
            Resolve Bottleneck
          </button>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full p-6 space-y-4">
            <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto text-amber-600">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-800">Resolve Bottleneck?</h3>
              <p className="text-slate-500 text-sm mt-1">
                Are you sure you want to mark the bottleneck in <span className="font-semibold text-slate-700">{departmentName}</span> as resolved?
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={isResolving}
                className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium text-sm rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResolveConfirm}
                disabled={isResolving}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {isResolving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Resolving...
                  </>
                ) : (
                  'Yes, Resolve'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
