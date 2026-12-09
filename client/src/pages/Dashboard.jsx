import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { applicationsApi, errorMessage } from '../api/client.js';
import StatsBar from '../components/StatsBar.jsx';
import ApplicationCard from '../components/ApplicationCard.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, app = edit

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, s] = await Promise.all([
        applicationsApi.list({ status: status || undefined, search: search || undefined, sort, limit: 100 }),
        applicationsApi.stats(),
      ]);
      setItems(list.items);
      setStats(s);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, search, sort]);

  // Debounce so typing in search doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (body) => {
    if (editing?._id) await applicationsApi.update(editing._id, body);
    else await applicationsApi.create(body);
    setEditing(null);
    load();
  };

  const changeStatus = async (app, next) => {
    try {
      await applicationsApi.update(app._id, { status: next });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete ${app.company} – ${app.role}?`)) return;
    try {
      await applicationsApi.remove(app._id);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="page">
      <header className="row between">
        <div>
          <h1>Hi, {user.name.split(' ')[0]}</h1>
          <p className="muted">Track every internship from wishlist to offer.</p>
        </div>
        <div className="row">
          <button className="btn primary" onClick={() => setEditing({})}>+ Add application</button>
          <button className="btn" onClick={logout}>Log out</button>
        </div>
      </header>

      <StatsBar stats={stats} active={status} onSelect={setStatus} />

      <div className="row toolbar">
        <input placeholder="Search company, role or location" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="-createdAt">Newest first</option>
          <option value="createdAt">Oldest first</option>
          <option value="deadline">Deadline soonest</option>
          <option value="company">Company A–Z</option>
        </select>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <p className="center muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="empty card">
          <p>No applications {status || search ? 'match this filter' : 'yet'}.</p>
          {!status && !search && <button className="btn primary" onClick={() => setEditing({})}>Add your first one</button>}
        </div>
      ) : (
        <section className="list">
          {items.map((a) => (
            <ApplicationCard key={a._id} app={a} onEdit={setEditing} onDelete={remove} onStatus={changeStatus} />
          ))}
        </section>
      )}

      {editing && <ApplicationForm initial={editing._id ? editing : null} onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  );
}
