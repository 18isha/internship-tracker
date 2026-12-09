import { useState } from 'react';
import { STATUSES, errorMessage } from '../api/client.js';

const EMPTY = { company: '', role: '', status: 'Applied', location: '', workMode: 'On-site', stipend: '', appliedOn: '', deadline: '', jobLink: '', notes: '' };
const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...EMPTY, ...initial, appliedOn: toDateInput(initial.appliedOn), deadline: toDateInput(initial.deadline), stipend: initial.stipend ?? '' } : EMPTY
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required');
    setBusy(true);
    setError('');
    const body = {
      company: form.company, role: form.role, status: form.status, location: form.location, workMode: form.workMode,
      stipend: form.stipend === '' ? 0 : Number(form.stipend), appliedOn: form.appliedOn || undefined,
      deadline: form.deadline || null, jobLink: form.jobLink, notes: form.notes,
    };
    try {
      await onSave(body);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="modal-bg" onClick={onCancel}>
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={onSubmit}>
        <h2>{initial ? 'Edit application' : 'New application'}</h2>
        <div className="grid">
          <label>Company*<input name="company" value={form.company} onChange={set} autoFocus /></label>
          <label>Role*<input name="role" value={form.role} onChange={set} /></label>
          <label>Status<select name="status" value={form.status} onChange={set}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Work mode<select name="workMode" value={form.workMode} onChange={set}><option>On-site</option><option>Remote</option><option>Hybrid</option></select></label>
          <label>Location<input name="location" value={form.location} onChange={set} /></label>
          <label>Stipend (₹/month)<input name="stipend" type="number" min="0" value={form.stipend} onChange={set} /></label>
          <label>Applied on<input name="appliedOn" type="date" value={form.appliedOn} onChange={set} /></label>
          <label>Deadline<input name="deadline" type="date" value={form.deadline} onChange={set} /></label>
        </div>
        <label>Job link<input name="jobLink" type="url" placeholder="https://" value={form.jobLink} onChange={set} /></label>
        <label>Notes<textarea name="notes" rows="3" maxLength="1000" value={form.notes} onChange={set} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row end">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
