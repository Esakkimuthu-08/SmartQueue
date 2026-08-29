
export const patients = [
  {
    id: 'P001',
    token: 'T-042',
    name: 'Arjun Mehta',
    age: 54,
    gender: 'Male',
    condition: 'Chest pain evaluation',
    registeredAt: '09:15 AM',
    currentStage: 'laboratory',
    stages: {
      registration: { status: 'completed', time: '09:15 AM', duration: 8 },
      doctor: { status: 'completed', time: '09:48 AM', duration: 22 },
      laboratory: { status: 'current', time: '10:10 AM', duration: null, waiting: 42 },
      pharmacy: { status: 'pending', time: null, duration: null },
    },
    bottleneck: {
      active: true,
      department: 'Laboratory',
      reason: 'High patient load — two machines under maintenance',
      estimatedDelay: 42,
      affectedPatients: 18,
      // bottleneckManagement: replace this object with the real API response when available
      management: {
        severity: 'high',           // 'high' | 'medium' | 'low'
        capacityPercent: 100,       // current department load %
        patientPosition: 8,         // this patient's position in queue
        totalInQueue: 18,
        hasAlternativeCapacity: true,
        resources: [
          { name: 'Laboratory A', capacityPercent: 100, available: false },
          { name: 'Laboratory B', capacityPercent: 60,  available: true  },
        ],
        recommendations: [
          { id: 'r1', action: 'redirect',  label: 'Redirect eligible patients to Laboratory B', feasible: true },
          { id: 'r2', action: 'prioritize', label: 'Prioritize urgent/high-risk patients in queue', feasible: true },
          { id: 'r3', action: 'notify',    label: 'Notify all affected patients about the delay', feasible: true },
          { id: 'r4', action: 'eta',       label: 'Recalculate ETA for downstream stages', feasible: true },
        ],
      },
    },
  },
  {
    id: 'P002',
    token: 'T-037',
    name: 'Priya Sharma',
    age: 34,
    gender: 'Female',
    condition: 'Routine blood work',
    registeredAt: '08:45 AM',
    currentStage: 'pharmacy',
    stages: {
      registration: { status: 'completed', time: '08:45 AM', duration: 6 },
      doctor: { status: 'completed', time: '09:10 AM', duration: 18 },
      laboratory: { status: 'completed', time: '09:40 AM', duration: 35 },
      pharmacy: { status: 'current', time: '10:15 AM', duration: null, waiting: 12 },
    },
    bottleneck: null,
  },
  {
    id: 'P003',
    token: 'T-051',
    name: 'Rajesh Kumar',
    age: 67,
    gender: 'Male',
    condition: 'Diabetes follow-up',
    registeredAt: '09:30 AM',
    currentStage: 'doctor',
    stages: {
      registration: { status: 'completed', time: '09:30 AM', duration: 5 },
      doctor: { status: 'current', time: '09:45 AM', duration: null, waiting: 28 },
      laboratory: { status: 'pending', time: null, duration: null },
      pharmacy: { status: 'pending', time: null, duration: null },
    },
    bottleneck: null,
  },
  {
    id: 'P004',
    token: 'T-028',
    name: 'Sunita Patel',
    age: 45,
    gender: 'Female',
    condition: 'Thyroid screening',
    registeredAt: '08:00 AM',
    currentStage: 'completed',
    stages: {
      registration: { status: 'completed', time: '08:00 AM', duration: 7 },
      doctor: { status: 'completed', time: '08:22 AM', duration: 20 },
      laboratory: { status: 'completed', time: '09:10 AM', duration: 30 },
      pharmacy: { status: 'completed', time: '09:55 AM', duration: 10 },
    },
    bottleneck: null,
  },
];

export const departments = [
  {
    id: 'registration',
    name: 'Registration',
    icon: 'ClipboardList',
    waiting: 4,
    avgWait: 7,
    capacity: 3,
    status: 'normal',
    trend: 'stable',
    staff: 3,
    bottleneck: null,
  },
  {
    id: 'doctor',
    name: 'Doctor Consultation',
    icon: 'Stethoscope',
    waiting: 11,
    avgWait: 28,
    capacity: 4,
    status: 'warning',
    trend: 'increasing',
    staff: 4,
    bottleneck: {
      id: 'BN-002',
      severity: 'medium',
      reason: 'Two doctors on lunch break',
      affectedPatients: 11,
      waitTime: 28,
      recommended: 'Recall one doctor from break or redirect non-urgent cases to Consultation Room B.',
      affectedList: ['T-051 Rajesh Kumar', 'T-053 Deepak Nair', 'T-055 Kavya Rao', 'T-057 Meena Joshi'],
    },
  },
  {
    id: 'laboratory',
    name: 'Laboratory',
    icon: 'FlaskConical',
    waiting: 18,
    avgWait: 42,
    capacity: 5,
    status: 'critical',
    trend: 'increasing',
    staff: 3,
    bottleneck: {
      id: 'BN-001',
      severity: 'high',
      reason: 'High patient load — two machines under maintenance',
      affectedPatients: 18,
      waitTime: 42,
      recommended: 'Activate backup analyzer in Lab B. Prioritize urgent samples. Notify patients of delay.',
      affectedList: [
        'T-042 Arjun Mehta', 'T-039 Fatima Khan', 'T-043 Suresh Babu',
        'T-044 Anita Desai', 'T-046 Vikram Singh', 'T-048 Rekha Pillai',
      ],
    },
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    icon: 'Pill',
    waiting: 6,
    avgWait: 12,
    capacity: 3,
    status: 'normal',
    trend: 'stable',
    staff: 2,
    bottleneck: null,
  },
];

export const stats = {
  patientsInFlow: 47,
  activeBottlenecks: 2,
  criticalDelays: 1,
  resolvedToday: 8,
};

export const resolvedBottlenecks = [
  { id: 'BN-R01', department: 'Registration', reason: 'Staff shortage', resolvedAt: '08:30 AM', savedMinutes: 20 },
  { id: 'BN-R02', department: 'Pharmacy', reason: 'Supply delay', resolvedAt: '09:10 AM', savedMinutes: 15 },
];
