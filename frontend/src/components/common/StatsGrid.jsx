function StatsGrid({ items }) {
  return (
    <div className="stats-grid">
      {items.map((item) => (
        <article key={item.label} className="stat-card">
          <p className="stat-label">{item.label}</p>
          <strong className="stat-value">{item.value}</strong>
          {item.helper ? <p className="stat-helper">{item.helper}</p> : null}
        </article>
      ))}
    </div>
  );
}

export default StatsGrid;
