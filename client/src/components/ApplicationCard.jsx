import { STATUSES } from '../api/client.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default function ApplicationCard({ app, onEdit, onDelete, onStatus }) {
  const overdue = app.deadline && new Date(app.deadline) < new Date() && ['Wishlist'].includes(app.status);
  return (
    <article className="card app">
      <div className="row between">
        <div>
          <h3>{app.company}</h3>
          <p className="muted">{app.role}</p>
        </div>
        <select className={`pill s-${app.status}`} value={app.status} onChange={(e) => onStatus(app, e.target.value)} aria-label="Change status">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <dl className="meta">
        <div><dt>Location</dt><dd>{app.location || '—'} · {app.workMode}</dd></div>
        <div><dt>Stipend</dt><dd>{app.stipend ? `₹${app.stipend.toLocaleString('en-IN')}` : '—'}</dd></div>
        <div><dt>Applied</dt><dd>{fmtDate(app.appliedOn)}</dd></div>
        <div><dt>Deadline</dt><dd className={overdue ? 'error' : ''}>{fmtDate(app.deadline)}</dd></div>
      </dl>
      {app.notes && <p className="notes">{app.notes}</p>}
      <div className="row between">
        {app.jobLink ? <a href={app.jobLink} target="_blank" rel="noreferrer">Job post ↗</a> : <span />}
        <div className="row">
          <button className="btn small" onClick={() => onEdit(app)}>Edit</button>
          <button className="btn small danger" onClick={() => onDelete(app)}>Delete</button>
        </div>
      </div>
    </article>
  );
}
