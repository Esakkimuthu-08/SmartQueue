import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';
import { BottleneckManagementCard } from './BottleneckManagement';

const STAGE_ORDER = ['registration', 'doctor', 'laboratory', 'pharmacy'];
const STAGE_LABELS = {
  registration: 'Registration',
  doctor: 'Doctor',
  laboratory: 'Laboratory',
  pharmacy: 'Pharmacy',
};

// ─── Initial Queue State ──────────────────────────────────────────────────────
// This is the single source of truth for the bottleneck demo.
// All displayed values are derived from this state — nothing is hardcoded in the UI.

function buildInitialQueueState(bottleneck) {
  if (!bottleneck?.management) return null;
  const mgmt = bottleneck.management;
  return {
    resources: (mgmt.resources ?? []).map(r => ({
      ...r,
      id: r.name.toLowerCase().replace(/\s+/g, '-'),
      maxSlots: 10,
      usedSlots: Math.round((r.capacityPercent / 100) * 10),
    })),
    patients: [
      { id: 'q1',  token: 'T-039', name: 'Fatima Khan',    priority: 'urgent',  assignedResource: 'laboratory-a', position: 1,  estimatedWait: 10 },
      { id: 'q2',  token: 'T-043', name: 'Suresh Babu',    priority: 'standard', assignedResource: 'laboratory-a', position: 2,  estimatedWait: 32 },
      { id: 'q3',  token: 'T-044', name: 'Anita Desai',    priority: 'standard', assignedResource: 'laboratory-a', position: 3,  estimatedWait: 34 },
      { id: 'q4',  token: 'T-046', name: 'Vikram Singh',   priority: 'high',    assignedResource: 'laboratory-a', position: 4,  estimatedWait: 36 },
      { id: 'q5',  token: 'T-048', name: 'Rekha Pillai',   priority: 'standard', assignedResource: 'laboratory-a', position: 5,  estimatedWait: 38 },
      { id: 'q6',  token: 'T-049', name: 'Deepak Nair',    priority: 'standard', assignedResource: 'laboratory-a', position: 6,  estimatedWait: 40 },
      { id: 'q7',  token: 'T-051', name: 'Pooja Iyer',     priority: 'urgent',  assignedResource: 'laboratory-a', position: 7,  estimatedWait: 12 },
      { id: 'q8',  token: 'T-042', name: 'Arjun Mehta',    priority: 'high',    assignedResource: 'laboratory-a', position: 8,  estimatedWait: 42 },
      { id: 'q9',  token: 'T-052', name: 'Kavya Rao',      priority: 'standard', assignedResource: 'laboratory-a', position: 9,  estimatedWait: 44 },
      { id: 'q10', token: 'T-053', name: 'Meena Joshi',    priority: 'standard', assignedResource: 'laboratory-a', position: 10, estimatedWait: 46 },
      { id: 'q11', token: 'T-054', name: 'Ramesh Gupta',   priority: 'standard', assignedResource: 'laboratory-a', position: 11, estimatedWait: 48 },
      { id: 'q12', token: 'T-055', name: 'Geeta Sharma',   priority: 'standard', assignedResource: 'laboratory-a', position: 12, estimatedWait: 50 },
      { id: 'q13', token: 'T-056', name: 'Anil Kapoor',    priority: 'standard', assignedResource: 'laboratory-a', position: 13, estimatedWait: 52 },
      { id: 'q14', token: 'T-057', name: 'Ravi Patel',     priority: 'standard', assignedResource: 'laboratory-a', position: 14, estimatedWait: 54 },
      { id: 'q15', token: 'T-058', name: 'Sonal Mehta',    priority: 'high',    assignedResource: 'laboratory-a', position: 15, estimatedWait: 55 },
      { id: 'q16', token: 'T-059', name: 'Dinesh Kumar',   priority: 'standard', assignedResource: 'laboratory-a', position: 16, estimatedWait: 58 },
      { id: 'q17', token: 'T-060', name: 'Hema Reddy',     priority: 'standard', assignedResource: 'laboratory-a', position: 17, estimatedWait: 62 },
      { id: 'q18', token: 'T-061', name: 'Priya Verma',    priority: 'standard', assignedResource: 'laboratory-a', position: 18, estimatedWait: 66 },
    ],
    detectedAt: new Date().toISOString(),
    lastAction: null,
  };
}

// ─── Stage components ─────────────────────────────────────────────────────────

function StageIcon({ status }) {
  if (status === 'completed') {
    return <CheckCircle2 className="w-7 h-7 text-emerald-500" />;
  }
  if (status === 'current') {
    return (
      <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center shadow-md">
        <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
      </div>
    );
  }
  return <Circle className="w-7 h-7 text-slate-300" />;
}

function ConnectorLine({ status }) {
  return (
    <div className="flex-1 h-0.5 mx-1" style={{ background: status === 'completed' ? '#10b981' : '#e2e8f0' }} />
  );
}

function StageDetailCard({ stage, s, isBottleneck, isCurrent, bottleneck, queueState }) {
  const mgmt = bottleneck?.management;
  // Use live metrics if available
  const estimatedDelay = queueState
    ? Math.round(5 + (queueState.patients?.length ?? 0) * 2 + Math.max(0, (queueState.resources?.[0]?.capacityPercent ?? 0) - 80) * 0.3)
    : bottleneck?.estimatedDelay ?? s.waiting;
  const patientPosition = mgmt?.patientPosition;
  const totalInQueue = queueState?.patients?.length ?? mgmt?.totalInQueue;

  return (
    <div
      className={`rounded-xl p-3 border text-sm ${isBottleneck
        ? 'bg-red-50 border-red-200'
        : isCurrent
          ? 'bg-blue-50 border-blue-200'
          : s.status === 'completed'
            ? 'bg-emerald-50 border-emerald-100'
            : 'bg-slate-50 border-slate-100'
        }`}
    >
      <p className={`font-semibold text-xs mb-1 ${isBottleneck ? 'text-red-700'
        : isCurrent ? 'text-blue-700'
          : s.status === 'completed' ? 'text-emerald-700'
            : 'text-slate-400'
        }`}>
        {STAGE_LABELS[stage]}{isBottleneck ? ' — Delayed' : ''}
      </p>

      {s.status === 'completed' && (
        <p className="text-slate-600 text-xs">{s.duration} min &middot; {s.time}</p>
      )}

      {isBottleneck && (
        <div className="space-y-1 mt-1">
          <p className="text-red-600 text-xs font-medium">
            Est. wait: ~{estimatedDelay} min
          </p>
          <p className="text-red-500 text-[10px] leading-snug">
            SmartQueue is managing the delay.
          </p>
          {patientPosition && (
            <p className="text-red-500 text-[10px]">
              Position: {patientPosition} of {totalInQueue}
            </p>
          )}
        </div>
      )}

      {isCurrent && !isBottleneck && s.waiting && (
        <p className="text-xs font-medium text-blue-600">~{s.waiting} min wait</p>
      )}

      {s.status === 'pending' && (
        <p className="text-slate-400 text-xs">Not started</p>
      )}
    </div>
  );
}

// ─── PatientJourneyView ───────────────────────────────────────────────────────

export default function PatientJourneyView({ patient }) {
  const { stages, bottleneck } = patient;

  // Initialize queue state from bottleneck data — this is the live state for the demo
  const [queueState, setQueueState] = useState(() => buildInitialQueueState(bottleneck));

  // isBottleneckActive is CALCULATED from state, not from the prop
  const isBottleneckActive = queueState
    ? queueState.resources.some(r => r.capacityPercent >= 90) && queueState.patients.length > 0
    : (bottleneck?.active ?? false);

  return (
    <div className="space-y-6">

      {/* ── Patient header card ────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-lg">
                {patient.token}
              </span>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${isBottleneckActive
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                }`}>
                {isBottleneckActive ? '⚠ Delayed' : '● On Track'}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-800">{patient.name}</h2>
            <p className="text-slate-500 mt-0.5 text-sm">
              {patient.age} yrs · {patient.gender} · {patient.condition}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Registered</p>
            <p className="text-slate-700 font-semibold mt-0.5">{patient.registeredAt}</p>
          </div>
        </div>
      </div>

      {/* ── Journey timeline card ──────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-6">Patient Journey</h3>

        <div className="flex items-center">
          {STAGE_ORDER.map((stage, idx) => {
            const s = stages[stage];
            return (
              <React.Fragment key={stage}>
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <StageIcon status={s.status} />
                  <span className={`text-xs font-semibold ${s.status === 'completed' ? 'text-emerald-600'
                    : s.status === 'current' ? 'text-blue-600'
                      : 'text-slate-400'
                    }`}>
                    {STAGE_LABELS[stage]}
                  </span>
                  {s.status === 'completed' && (
                    <span className="text-[10px] text-slate-400">{s.time}</span>
                  )}
                  {s.status === 'current' && (
                    <span className="text-[10px] text-blue-500 font-medium">In Progress</span>
                  )}
                  {s.status === 'pending' && (
                    <span className="text-[10px] text-slate-300">Pending</span>
                  )}
                </div>
                {idx < STAGE_ORDER.length - 1 && (
                  <ConnectorLine
                    status={stages[STAGE_ORDER[idx + 1]].status === 'pending' && stages[stage].status !== 'completed'
                      ? 'pending'
                      : stages[stage].status === 'completed' ? 'completed' : 'pending'
                    }
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
          {STAGE_ORDER.map((stage) => {
            const s = stages[stage];
            const isCurrent = s.status === 'current';
            const isBottleneck = isCurrent && isBottleneckActive;
            return (
              <StageDetailCard
                key={stage}
                stage={stage}
                s={s}
                isCurrent={isCurrent}
                isBottleneck={isBottleneck}
                bottleneck={bottleneck}
                queueState={queueState}
              />
            );
          })}
        </div>
      </div>

      {/* ── Bottleneck management card ─────────────────────────────────────── */}
      {isBottleneckActive && (
        <BottleneckManagementCard
          bottleneck={bottleneck}
          patient={patient}
          queueState={queueState}
          onQueueStateChange={setQueueState}
        />
      )}

      {/* ── No bottleneck / all clear ──────────────────────────────────────── */}
      {!isBottleneckActive && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <div>
            <p className="text-emerald-800 text-sm font-semibold">No active bottleneck detected.</p>
            <p className="text-emerald-700 text-xs mt-0.5">Patient flow is proceeding normally.</p>
          </div>
        </div>
      )}
    </div>
  );
}
