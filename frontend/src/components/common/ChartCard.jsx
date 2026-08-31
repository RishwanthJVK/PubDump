import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const BLUE_SHADES = [
  "#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe",
];

function ChartCard({ title, data, xKey, yKey, horizontal = false, height = 240 }) {
  if (!data || data.length === 0) return null;

  const BarComponent = (
    <BarChart
      data={data}
      layout={horizontal ? "vertical" : "horizontal"}
      margin={{ top: 4, right: 16, left: horizontal ? 100 : 0, bottom: 4 }}
    >
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
      {horizontal ? (
        <>
          <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey={yKey} width={100} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
        </>
      ) : (
        <>
          <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={36} />
        </>
      )}
      <Tooltip
        contentStyle={{
          background: "rgba(255,255,255,0.96)",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
          fontSize: "0.85rem",
        }}
        cursor={{ fill: "rgba(37,99,235,0.05)" }}
      />
      <Bar dataKey={horizontal ? xKey : yKey} radius={[4, 4, 0, 0]}>
        {data.map((_, i) => (
          <Cell key={i} fill={BLUE_SHADES[i % BLUE_SHADES.length]} />
        ))}
      </Bar>
    </BarChart>
  );

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>{title}</h3>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        {BarComponent}
      </ResponsiveContainer>
    </section>
  );
}

export default ChartCard;
