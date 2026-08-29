import React, { useState } from 'react';
import { Stethoscope, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { registerDoctor } from '../services/doctorService';


const DEPARTMENTS = [
  { id: 1, name: 'Registration' },
  { id: 2, name: 'Doctor Consultation' },
  { id: 3, name: 'Laboratory' },
  { id: 4, name: 'Pharmacy' },
];

const INITIAL = {
  name: '', specialization: '', phone: '', email: '', departmentId: '',
};

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-red-500 text-xs mt-1">{msg}</p>;
}

function validate(form) {
  const errs = {};
  if (!form.name.trim()) errs.name = 'Doctor name is required.';
  if (!form.specialization.trim()) errs.specialization = 'Specialization is required.';
  if (!form.phone.trim()) errs.phone = 'Phone number is required.';
  else if (!/^\d{10,15}$/.test(form.phone.replace(/[\s\-+()]/g, '')))
    errs.phone = 'Enter a valid phone number (10–15 digits).';
  if (!form.email.trim()) errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errs.email = 'Enter a valid email address.';
  if (!form.departmentId) errs.departmentId = 'Please select a department.';
  return errs;
}

export default function DoctorRegistrationForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [apiError, setApiError] = useState('');
  const [doctor, setDoctor] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setStatus('loading');
    setApiError('');

    try {
      const payload = {
        name: form.name.trim(),
        specialization: form.specialization.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        departmentId: Number(form.departmentId),
      };
      const result = await registerDoctor(payload);
      setDoctor(result);
      setStatus('success');
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        'Failed to register doctor. Please try again.';
      setApiError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      setStatus('error');
    }
  }

  function handleReset() {
    setForm(INITIAL);
    setErrors({});
    setStatus('idle');
    setApiError('');
    setDoctor(null);
  }

  if (status === 'success') {
    const deptName = DEPARTMENTS.find((d) => d.id === Number(form.departmentId))?.name || '—';
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-md mx-auto text-center space-y-5">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-1">Doctor Registered!</h2>
          <p className="text-slate-500 text-sm">
            Dr. {doctor?.name || form.name} has been added to SmartQueue.
          </p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2">
          <Row label="Name" value={`Dr. ${doctor?.name || form.name}`} />
          <Row label="Specialization" value={doctor?.specialization || form.specialization} />
          <Row label="Department" value={deptName} />
          <Row label="Email" value={doctor?.email || form.email} />
        </div>
        <button
          onClick={handleReset}
          className="w-full bg-slate-100 text-slate-700 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-200 transition-colors"
        >
          Register Another Doctor
        </button>
      </div>
    );
  }

  const inputCls =
    'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';
  const labelCls =
    'block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1';

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
          <Stethoscope className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Register Doctor</h2>
          <p className="text-slate-400 text-xs mt-0.5">Add a new doctor to SmartQueue</p>
        </div>
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-red-700 text-sm">{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className={labelCls}>Doctor Name *</label>
          <input
            id="doctor-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Ravi Kumar"
            className={`${inputCls} ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.name} />
        </div>

        <div>
          <label className={labelCls}>Specialization *</label>
          <input
            id="doctor-specialization"
            name="specialization"
            type="text"
            value={form.specialization}
            onChange={handleChange}
            placeholder="e.g. Cardiologist"
            className={`${inputCls} ${errors.specialization ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.specialization} />
        </div>

        <div>
          <label className={labelCls}>Phone Number *</label>
          <input
            id="doctor-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="e.g. 9876543210"
            className={`${inputCls} ${errors.phone ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.phone} />
        </div>

        <div>
          <label className={labelCls}>Email *</label>
          <input
            id="doctor-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="e.g. ravi.kumar@hospital.com"
            className={`${inputCls} ${errors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.email} />
        </div>

        <div>
          <label className={labelCls}>Department *</label>
          <select
            id="doctor-department"
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            className={`${inputCls} cursor-pointer ${errors.departmentId ? 'border-red-400 focus:ring-red-400' : ''}`}
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <FieldError msg={errors.departmentId} />
        </div>

        <button
          type="submit"
          id="doctor-submit"
          disabled={status === 'loading'}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Registering…
            </>
          ) : (
            <>
              <Stethoscope className="w-4 h-4" />
              Register Doctor
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-slate-400 font-medium">{label}</span>
      <span className="text-sm text-slate-700 font-semibold">{value}</span>
    </div>
  );
}
