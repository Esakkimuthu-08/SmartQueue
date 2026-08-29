import React from 'react';
import {
  Users, AlertTriangle, Clock, CheckCircle2,
  TrendingUp, TrendingDown, Minus,
  ClipboardList, Stethoscope, FlaskConical, Pill,
  ChevronRight, Activity, Loader2, WifiOff,
  RefreshCw
} from 'lucide-react';


const ICON_MAP = {
  ClipboardList, Stethoscope, FlaskConical, Pill,
};

const DEPT_CONFIG = {
  Registration: {
    id: 'registration',
    name: 'Registration',
    icon: 'ClipboardList',
    staff: 3,
  },
  Doctor: {
    id: 'doctor',
    name: 'Doctor Consultation',
    icon: 'Stethoscope',
    staff: 4,
  },
  Laboratory: {
    id: 'laboratory',
    name: 'Laboratory',
    icon: 'FlaskConical',
    staff: 3,
  },
  Pharmacy: {
    id: 'pharmacy',
    name: 'Pharmacy',
    icon: 'Pill',
    staff: 2,
  },
};

function toSeverityKey(severity) {
  if (!severity) return 'normal';
  const s = severity.toLowerCase();
  if (s === 'critical') return 'critical';
  if (s === 'warning') return 'warning';
  return 'normal';
}


function StatusBadge({ status }) {
  const cfg = {
    critical: { label: 'Critical', cls: 'bg-red-100 text-red-700 border-red-200' },
    warning: { label: 'Warning', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    normal: { label: 'Normal', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  };
  const { label, cls } = cfg[status] || cfg.normal;
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cls}`}>
      {label}
    </span>
  );
}

function TrendIcon({ trend }) {
  if (trend === 'increasing') return <TrendingUp className="w-3.5 h-3.5 text-red-500" />;
  if (trend === 'decreasing') return <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />;
  return <Minus className="w-3.5 h-3.5 text-slate-400" />;
}

function StatCard({ icon: Icon, label, value, color, loading }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        {loading ? (
          <div className="w-8 h-7 bg-slate-100 rounded animate-pulse mb-1" />
        ) : (
          <p className="text-2xl font-bold text-slate-800">{value}</p>
        )}
        <p className="text-slate-500 text-sm">{label}</p>
      </div>
    </div>
  );
}


function DepartmentCard({ dept, onViewBottleneck }) {
  const Icon = ICON_MAP[dept.icon];
  const isCritical = dept.status === 'critical';
  const isWarning = dept.status === 'warning';

  const barPct = Math.min(100, Math.round((dept.waiting / 20) * 100));
  const barColor = isCritical ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm p-5 transition-all duration-200 ${isCritical
          ? 'border-red-200 ring-1 ring-red-100'
          : isWarning
            ? 'border-amber-200 ring-1 ring-amber-100'
            : 'border-slate-100'
        }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${isCritical ? 'bg-red-50' : isWarning ? 'bg-amber-50' : 'bg-blue-50'
              }`}
          >
            {Icon && (
              <Icon
                className={`w-5 h-5 ${isCritical ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-blue-600'
                  }`}
              />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{dept.name}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{dept.staff} staff on duty</p>
          </div>
        </div>
        <StatusBadge status={dept.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-xs text-slate-400 mb-0.5">Waiting</p>
          <div className="flex items-center gap-1">
            <p
              className={`font-bold text-lg leading-none ${isCritical ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-slate-700'
                }`}
            >
              {dept.waiting}
            </p>
            <TrendIcon trend={dept.trend} />
          </div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-xs text-slate-400 mb-0.5">In Progress</p>
          <p
            className={`font-bold text-lg leading-none ${isCritical ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-slate-700'
              }`}
          >
            {dept.inProgress}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-slate-400">Load</span>
          <span className="text-xs font-medium text-slate-600">{barPct}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${barPct}%` }}
          />
        </div>
      </div>

      {dept.bottleneck ? (
        <button
          onClick={() => onViewBottleneck(dept)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isCritical
              ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
            }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>View Bottleneck</span>
          </div>
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span className="text-emerald-700 text-sm font-medium">No bottleneck</span>
        </div>
      )}
    </div>
  );
}


function DepartmentCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100" />
          <div>
            <div className="w-28 h-4 bg-slate-100 rounded mb-1.5" />
            <div className="w-20 h-3 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="w-16 h-5 bg-slate-100 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-50 rounded-lg p-2.5 h-14" />
        <div className="bg-slate-50 rounded-lg p-2.5 h-14" />
      </div>
      <div className="mb-4">
        <div className="w-full bg-slate-100 rounded-full h-2" />
      </div>
      <div className="w-full h-10 bg-slate-50 rounded-xl border border-slate-100" />
    </div>
  );
}


export default function StaffDashboard({
  bottlenecks = [],
  flowData = [],
  loading = false,
  error = null,
  onViewBottleneck,
  onRetry,
}) {
  const activeBottlenecksCount = bottlenecks.length;
  const criticalCount = bottlenecks.filter(
    (b) => toSeverityKey(b.severity) === 'critical'
  ).length;
  const patientsInFlow = flowData.reduce(
    (sum, d) => sum + (d.waitingPatients || 0) + (d.inProgress || 0),
    0
  );

  const departments = flowData.map((flow) => {
    const config = DEPT_CONFIG[flow.department] || {
      id: flow.department.toLowerCase(),
      name: flow.department,
      icon: 'ClipboardList',
      staff: 2,
    };

    const matchedBn = bottlenecks.find(
      (b) => b.department.toLowerCase() === flow.department.toLowerCase()
    );

    const severityKey = matchedBn ? toSeverityKey(matchedBn.severity) : 'normal';
    const trend =
      matchedBn
        ? severityKey === 'critical'
          ? 'increasing'
          : 'stable'
        : 'stable';

    return {
      ...config,
      waiting: flow.waitingPatients,
      inProgress: flow.inProgress,
      status: severityKey,
      trend,
      bottleneck: matchedBn || null,
    };
  });

  const bannerItems = bottlenecks.map((b) => {
    const cfg = DEPT_CONFIG[b.department];
    const name = cfg ? cfg.name : b.department;
    const sev = toSeverityKey(b.severity);
    return `${name} (${sev === 'critical' ? 'Critical' : 'Warning'})`;
  });

  if (error && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <WifiOff className="w-7 h-7 text-red-400" />
        </div>
        <h3 className="text-slate-700 font-semibold mb-1">Unable to load dashboard data</h3>
        <p className="text-slate-400 text-sm mb-5 max-w-xs">
          {error} Please check your connection and try again.
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Activity}
          label="Patients in Flow"
          value={patientsInFlow}
          color="bg-blue-50 text-blue-600"
          loading={loading}
        />
        <StatCard
          icon={AlertTriangle}
          label="Active Bottlenecks"
          value={activeBottlenecksCount}
          color="bg-red-50 text-red-600"
          loading={loading}
        />
        <StatCard
          icon={Clock}
          label="Critical Delays"
          value={criticalCount}
          color="bg-amber-50 text-amber-600"
          loading={loading}
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved Today"
          value="—"
          color="bg-emerald-50 text-emerald-600"
          loading={loading}
        />
      </div>

      {!loading && activeBottlenecksCount > 0 && (
        <div className="bg-red-600 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-bold">
                {activeBottlenecksCount} Active Bottleneck{activeBottlenecksCount > 1 ? 's' : ''} Detected
              </p>
              <p className="text-red-200 text-sm">
                {bannerItems.join(' · ')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse">
            ● Live
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Department Flow
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <DepartmentCardSkeleton key={i} />)
            : departments.length === 0
              ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <Users className="w-8 h-8 text-slate-300 mb-3" />
                  <p className="text-slate-400 text-sm">No department flow data available.</p>
                </div>
              )
              : departments.map((dept) => (
                <DepartmentCard
                  key={dept.id}
                  dept={dept}
                  onViewBottleneck={onViewBottleneck}
                />
              ))
          }
        </div>
      </div>

      {!loading && activeBottlenecksCount === 0 && departments.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <p className="text-emerald-800 text-sm font-medium">
            All departments are flowing normally. No bottlenecks detected.
          </p>
        </div>
      )}

      {loading && departments.length === 0 && (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
        </div>
      )}

    </div>
  );
}
