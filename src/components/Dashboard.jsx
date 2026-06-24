import { useEffect, useRef, useMemo } from "react";
import { useApp } from "../context/AppContext";

export default function Dashboard() {
  const { students, DEPARTMENTS, getOverallStats, getDeptStats, today } = useApp();
  const barRef = useRef(null);
  const pieRef = useRef(null);
  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);

  const overall = getOverallStats(today);
  const presentPct = overall.total > 0 ? Math.round((overall.present / overall.total) * 100) : 0;
  const absentPct = overall.total > 0 ? Math.round((overall.absent / overall.total) * 100) : 0;

  const deptStats = useMemo(() =>
    DEPARTMENTS.map((d) => ({ ...d, stats: getDeptStats(d.id, today) })),
    [DEPARTMENTS, today]
  );

  useEffect(() => {
    if (!window.Chart) return;
    if (barChartRef.current) { barChartRef.current.destroy(); barChartRef.current = null; }
    if (pieChartRef.current) { pieChartRef.current.destroy(); pieChartRef.current = null; }

    const barCtx = barRef.current?.getContext("2d");
    if (barCtx) {
      barChartRef.current = new window.Chart(barCtx, {
        type: "bar",
        data: {
          labels: DEPARTMENTS.map((d) => d.id),
          datasets: [
            {
              label: "Present",
              data: deptStats.map((d) => d.stats.present),
              backgroundColor: deptStats.map((d) => d.color + "cc"),
              borderColor: deptStats.map((d) => d.color),
              borderWidth: 1.5,
              borderRadius: 6,
            },
            {
              label: "Absent",
              data: deptStats.map((d) => d.stats.absent),
              backgroundColor: deptStats.map(() => "#ef444444"),
              borderColor: deptStats.map(() => "#ef4444"),
              borderWidth: 1.5,
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw} students`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: "#888", font: { size: 11 } },
            },
            y: {
              grid: { color: "#f0f0f0" },
              ticks: { color: "#888", stepSize: 2 },
              beginAtZero: true,
            },
          },
        },
      });
    }

    const pieCtx = pieRef.current?.getContext("2d");
    if (pieCtx) {
      pieChartRef.current = new window.Chart(pieCtx, {
        type: "doughnut",
        data: {
          labels: ["Present", "Absent", "Not Marked"],
          datasets: [{
            data: [overall.present, overall.absent, overall.notMarked],
            backgroundColor: ["#10b981cc", "#ef4444cc", "#f59e0bcc"],
            borderColor: ["#10b981", "#ef4444", "#f59e0b"],
            borderWidth: 2,
            hoverOffset: 12,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "65%",
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${ctx.raw} (${Math.round((ctx.raw / overall.total) * 100)}%)`,
              },
            },
          },
        },
      });
    }

    return () => {
      if (barChartRef.current) barChartRef.current.destroy();
      if (pieChartRef.current) pieChartRef.current.destroy();
    };
  }, [deptStats, overall]);

  const todayLabel = new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-sub">{todayLabel}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{students.length}</span>
          </div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon">🏛️</div>
          <div className="stat-info">
            <span className="stat-label">Total Departments</span>
            <span className="stat-value">{DEPARTMENTS.length}</span>
          </div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-label">Today Present</span>
            <span className="stat-value">{presentPct}%</span>
            <span className="stat-sub">{overall.present} students</span>
          </div>
        </div>
        <div className="stat-card stat-red">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <span className="stat-label">Today Absent</span>
            <span className="stat-value">{absentPct}%</span>
            <span className="stat-sub">{overall.absent} students</span>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="card chart-card">
        <div className="card-header">
          <h2 className="card-title">📊 Department-wise Attendance Today</h2>
          <div className="legend-row">
            <span className="legend-dot" style={{ background: "#6366f1" }}></span><span>Present</span>
            <span className="legend-dot" style={{ background: "#ef4444" }}></span><span>Absent</span>
          </div>
        </div>
        <div style={{ height: 280 }}>
          <canvas ref={barRef} role="img" aria-label="Department wise present and absent bar chart"></canvas>
        </div>
      </div>

      {/* Pie Chart + Progress */}
      <div className="two-col">
        <div className="card chart-card">
          <div className="card-header">
            <h2 className="card-title">🥧 Overall Today</h2>
          </div>
          <div className="pie-wrap">
            <div style={{ height: 220, position: "relative" }}>
              <canvas ref={pieRef} role="img" aria-label="Pie chart of present absent and not marked"></canvas>
              <div className="pie-center">
                <span className="pie-pct">{presentPct}%</span>
                <span className="pie-sub">Present</span>
              </div>
            </div>
            <div className="pie-legend">
              <div className="pie-legend-item">
                <span className="legend-dot" style={{ background: "#10b981" }}></span>
                <span>Present</span><strong>{overall.present}</strong>
              </div>
              <div className="pie-legend-item">
                <span className="legend-dot" style={{ background: "#ef4444" }}></span>
                <span>Absent</span><strong>{overall.absent}</strong>
              </div>
              <div className="pie-legend-item">
                <span className="legend-dot" style={{ background: "#f59e0b" }}></span>
                <span>Not Marked</span><strong>{overall.notMarked}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">📈 Dept-wise Progress</h2>
          </div>
          <div className="progress-list">
            {deptStats.map((d) => {
              const pct = d.stats.total > 0 ? Math.round((d.stats.present / d.stats.total) * 100) : 0;
              return (
                <div key={d.id} className="progress-item">
                  <div className="progress-label">
                    <span className="dept-badge" style={{ background: d.light, color: d.color }}>{d.id}</span>
                    <span className="progress-name">{d.name}</span>
                    <span className="progress-pct" style={{ color: d.color }}>{pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: d.color }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
