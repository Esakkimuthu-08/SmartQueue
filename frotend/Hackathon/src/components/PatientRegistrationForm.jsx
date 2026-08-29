import React, { useState } from 'react';
import { UserPlus, Loader2, CheckCircle2, AlertCircle, Copy, Check } from 'lucide-react';
import { registerPatient } from '../services/patientService';

const INITIAL = { name: '', phone: '', dateOfBirth: '', gender: '', address: '' };

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-red-500 text-xs mt-1">{msg}</p>;
}

function validate(form) {
  const errs = {};
  if (!form.name.trim()) errs.name = 'Name is required.';
  if (!form.phone.trim()) errs.phone = 'Phone number is required.';
  else if (!/^\d{10,15}$/.test(form.phone.replace(/[\s\-+()]/g, '')))
    errs.phone = 'Enter a valid phone number (10–15 digits).';
  if (!form.dateOfBirth) errs.dateOfBirth = 'Date of birth is required.';
  if (!form.gender) errs.gender = 'Gender is required.';
  if (!form.address.trim()) errs.address = 'Address is required.';
  return errs;
}

export default function PatientRegistrationForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [apiError, setApiError] = useState('');
  const [patient, setPatient] = useState(null);
  const [copied, setCopied] = useState(false);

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
        phone: form.phone.trim(),
        dateOfBirth: new Date(form.dateOfBirth).toISOString(),
        gender: form.gender,
        address: form.address.trim(),
      };
      const result = await registerPatient(payload);
      setPatient(result);
      setStatus('success');
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        'Failed to register patient. Please try again.';
      setApiError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      setStatus('error');
    }
  }

  function handleReset() {
    setForm(INITIAL);
    setErrors({});
    setStatus('idle');
    setApiError('');
    setPatient(null);
    setCopied(false);
  }

  function copyId() {
    if (!patient?.id) return;
    navigator.clipboard.writeText(String(patient.id));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }


  if (status === 'success' && patient) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-md mx-auto text-center space-y-5">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-1">Patient Registered!</h2>
          <p className="text-slate-500 text-sm">
            {patient.name || form.name} has been added to the system.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
          <p className="text-xs font-semibold text-blue-500 uppercase tracking-wide mb-1">Patient ID</p>
          <p className="text-4xl font-bold text-blue-700 mb-3">{patient.id}</p>
          <button
            onClick={copyId}
            className="flex items-center gap-2 mx-auto text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Patient ID'}
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
          <p className="text-amber-800 text-sm">
            <span className="font-semibold">Next step:</span> Use Patient ID{' '}
            <span className="font-bold">{patient.id}</span> in{' '}
            <span className="font-semibold">Get Token</span> to issue a queue token.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="w-full bg-slate-100 text-slate-700 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-200 transition-colors"
        >
          Register Another Patient
        </button>
      </div>
    );
  }

  const inputCls =
    'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';
  const labelCls = 'block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1';

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
          <UserPlus className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Register Patient</h2>
          <p className="text-slate-400 text-xs mt-0.5">Add a new patient to SmartQueue</p>
        </div>
      </div>

      {status === 'error' && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-red-700 text-sm">{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className={labelCls}>Full Name *</label>
          <input
            id="patient-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Arjun Mehta"
            className={`${inputCls} ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.name} />
        </div>

        <div>
          <label className={labelCls}>Phone Number *</label>
          <input
            id="patient-phone"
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
          <label className={labelCls}>Date of Birth *</label>
          <input
            id="patient-dob"
            name="dateOfBirth"
            type="date"
            value={form.dateOfBirth}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className={`${inputCls} ${errors.dateOfBirth ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.dateOfBirth} />
        </div>

        <div>
          <label className={labelCls}>Gender *</label>
          <select
            id="patient-gender"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className={`${inputCls} cursor-pointer ${errors.gender ? 'border-red-400 focus:ring-red-400' : ''}`}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <FieldError msg={errors.gender} />
        </div>

        <div>
          <label className={labelCls}>Address *</label>
          <textarea
            id="patient-address"
            name="address"
            rows={3}
            value={form.address}
            onChange={handleChange}
            placeholder="Street, City, State"
            className={`${inputCls} resize-none ${errors.address ? 'border-red-400 focus:ring-red-400' : ''}`}
          />
          <FieldError msg={errors.address} />
        </div>

        <button
          type="submit"
          id="patient-submit"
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
              <UserPlus className="w-4 h-4" />
              Register Patient
            </>
          )}
        </button>
      </form>
    </div>
  );
}
