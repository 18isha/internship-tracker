import { STATUSES } from '../api/client.js';

export default function StatsBar({ stats, active, onSelect }) {
  return (
    <div className="stats">
      <button className={`stat ${!active ? 'on' : ''}`} onClick={() => onSelect('')}>
        <strong>{stats?.total ?? 0}</strong><span>All</span>
      </button>
      {STATUSES.map((s) => (
        <button key={s} className={`stat s-${s} ${active === s ? 'on' : ''}`} onClick={() => onSelect(s)}>
          <strong>{stats?.byStatus?.[s] ?? 0}</strong><span>{s}</span>
        </button>
      ))}
    </div>
  );
}
