import React, { useState } from 'react';
import { Ticket, Loader2, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { createToken } from '../services/tokenService';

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

export default function GetTokenForm() {
  const [patientId, setPatientId] = useState('');
  const [idError, setIdError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [apiError, setApiError] = useState('');
  const [token, setToken] = useState(null);

  function handleChange(e) {
    setPatientId(e.target.value);
    if (idError) setIdError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const numId = Number(patientId);
    if (!patientId.trim() || isNaN(numId) || !Number.isInteger(numId) || numId <= 0) {
      setIdError('Please enter a valid Patient ID (positive integer).');
      return;
    }

    setStatus('loading');
    setApiError('');

    try {
      const result = await createToken(numId);
      setToken(result);
      setStatus('success');
    } catch (err) {
      const statusCode = err?.response?.status;
      let msg;
      if (statusCode === 404) {
        msg = `Patient ID ${numId} not found. Please check the ID and try again.`;
      } else {
        msg =
          err?.response?.data?.message ||
          err?.response?.data ||
          'Failed to create token. Please try again.';
      }
      setApiError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      setStatus('error');
    }
  }

  function handleReset() {
    setPatientId('');
    setIdError('');
    setStatus('idle');
    setApiError('');
    setToken(null);
  }

  if (status === 'success' && token) {
    const statusColor = token.status === 'Waiting' ? 'text-amber-600' : 'text-emerald-600';
    const statusBg = token.status === 'Waiting' ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200';

    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-sm mx-auto text-center space-y-6">
        <div>
          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Your Token</h2>
        </div>

        <div className="bg-blue-600 rounded-2xl py-8 px-6">
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-widest mb-2">Token Number</p>
          <p className="text-white text-6xl font-black tracking-wider">{token.tokenNumber}</p>
        </div>

        <div className="space-y-2 text-left">
          <TokenDetailRow label="Patient ID" value={token.patientId} />
          <TokenDetailRow
            label="Status"
            value={
              <span className={`text-sm font-semibold px-2 py-0.5 rounded-full border ${statusBg} ${statusColor}`}>
                {token.status}
              </span>
            }
          />
          <TokenDetailRow
            label="Created"
            value={
              <span className="flex items-center gap-1.5 text-sm text-slate-700 font-medium">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {formatTime(token.createdAt)}
              </span>
            }
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-blue-800 text-sm font-medium">
            Please wait for your turn.
          </p>
          <p className="text-blue-600 text-xs mt-1">
            SmartQueue will monitor your journey and alert staff of any delays.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="w-full bg-slate-100 text-slate-700 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-200 transition-colors"
        >
          Get Another Token
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-sm mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
          <Ticket className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Get Queue Token</h2>
          <p className="text-slate-400 text-xs mt-0.5">Enter your Patient ID to get a token</p>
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
          <label
            htmlFor="patient-id-input"
            className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1"
          >
            Patient ID *
          </label>
          <input
            id="patient-id-input"
            name="patientId"
            type="number"
            min="1"
            step="1"
            value={patientId}
            onChange={handleChange}
            placeholder="e.g. 20"
            className={`w-full border rounded-xl px-3 py-3 text-xl font-bold text-slate-800 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white tracking-widest ${idError ? 'border-red-400 focus:ring-red-400' : 'border-slate-200'
              }`}
          />
          {idError && <p className="text-red-500 text-xs mt-1">{idError}</p>}
          <p className="text-slate-400 text-xs mt-1.5">
            You received your Patient ID during registration.
          </p>
        </div>

        <button
          type="submit"
          id="get-token-submit"
          disabled={status === 'loading'}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating Token…
            </>
          ) : (
            <>
              <Ticket className="w-4 h-4" />
              Get My Token
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function TokenDetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
      <span className="text-xs text-slate-400 font-medium">{label}</span>
      {typeof value === 'string' || typeof value === 'number' ? (
        <span className="text-sm text-slate-700 font-semibold">{value}</span>
      ) : (
        value
      )}
    </div>
  );
}
