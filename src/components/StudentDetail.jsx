import { useEffect, useRef, useMemo } from "react";
import { useApp } from "../context/AppContext";

function getMonthDates(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const days = [];
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, month, d));
  }
  return { days, startDay: first.getDay() };
}

export default function StudentDetail() {
  const { selectedStudent, setActiveTab, DEPARTMENTS, getStudentAttendance, getMonthlyStats, today, attendance } = useApp();
  const monthBarRef = useRef(null);
  const monthChartRef = useRef(null);

  const now = new Date();
  const calYear = now.getFullYear();
  const calMonth = now.getMonth();

  if (!selectedStudent) {
    return (
      <div className="page empty-state">
        <div className="empty-icon">👤</div>
        <h3>No student selected</h3>
        <button className="btn-back" onClick={() => setActiveTab("mark")}>Go to Mark Attendance</button>
      </div>
    );
  }

  const s = selectedStudent;
  const dept = DEPARTMENTS.find((d) => d.id === s.dept);
  const studentAtt = getStudentAttendance(s.id);
  const monthlyStats = getMonthlyStats(s.id);

  const todayStatus = studentAtt[today];

  // Calendar
  const { days, startDay } = getMonthDates(calYear, calMonth);

  // Overall stats
  const allDates = Object.keys(studentAtt);
  const totalPresent = allDates.filter(d => studentAtt[d] === "present").length;
  const totalAbsent = allDates.filter(d => studentAtt[d] === "absent").length;
  const totalDays = totalPresent + totalAbsent;
  const overallPct = totalDays > 0 ? Math.round((totalPresent / totalDays) * 100) : 0;

  // Monthly chart data
  const sortedMonths = Object.keys(monthlyStats).sort();
  const monthLabels = sortedMonths.map(m => {
    const [y, mo] = m.split("-");
    return new Date(+y, +mo - 1).toLocaleString("en-IN", { month: "short", year: "2-digit" });
  });
  const monthPresent = sortedMonths.map(m => monthlyStats[m].present);
  const monthAbsent = sortedMonths.map(m => monthlyStats[m].absent);

  useEffect(() => {
    if (!window.Chart || !monthBarRef.current) return;
    if (monthChartRef.current) { monthChartRef.current.destroy(); }
    monthChartRef.current = new window.Chart(monthBarRef.current.getContext("2d"), {
      type: "bar",
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: "Present",
            data: monthPresent,
            backgroundColor: "#10b98155",
            borderColor: "#10b981",
            borderWidth: 1.5,
            borderRadius: 4,
          },
          {
            label: "Absent",
            data: monthAbsent,
            backgroundColor: "#ef444455",
            borderColor: "#ef4444",
            borderWidth: 1.5,
            borderRadius: 4,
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
              afterLabel: (ctx) => {
                const idx = ctx.dataIndex;
                const total = monthPresent[idx] + monthAbsent[idx];
                const pct = total > 0 ? Math.round((monthPresent[idx] / total) * 100) : 0;
                return ` Attendance: ${pct}%`;
              },
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#888", font: { size: 10 }, maxRotation: 45 } },
          y: { grid: { color: "#f0f0f0" }, ticks: { color: "#888", stepSize: 2 }, beginAtZero: true },
        },
      },
    });
    return () => { if (monthChartRef.current) monthChartRef.current.destroy(); };
  }, [s.id, monthLabels.join()]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function calDateStr(day) {
    const y = calYear;
    const m = String(calMonth + 1).padStart(2, "0");
    const d = String(day.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const circumference = 2 * Math.PI * 42;
  const progressOffset = circumference - (overallPct / 100) * circumference;

  return (
    <div className="page">
      <button className="btn-back" onClick={() => setActiveTab("view")}>← Back</button>

      {/* Student Profile Card */}
      <div className="profile-card" style={{ borderTop: `4px solid ${dept?.color}` }}>
        <div className="profile-avatar" style={{ background: dept?.light, color: dept?.color }}>
          {s.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
        </div>
        <div className="profile-info">
          <h2 className="profile-name">{s.name}</h2>
          <div className="profile-meta">
            <span className="dept-tag" style={{ background: dept?.light, color: dept?.color }}>{dept?.name}</span>
            <span className="year-tag">{s.year}</span>
          </div>
          <div className="profile-details">
            <span>🎓 {s.rollNo}</span>
            <span>📧 {s.email}</span>
            <span>📅 DOB: {s.dob}</span>
          </div>
        </div>
        <div className="today-badge-wrap">
          <div className={`today-badge ${todayStatus || "pending"}`}>
            {todayStatus === "present" ? "✅ Present Today" : todayStatus === "absent" ? "❌ Absent Today" : "⏳ Not Marked"}
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="detail-stats">
        <div className="d-stat-card green">
          <span className="d-stat-val">{totalPresent}</span>
          <span className="d-stat-lbl">Days Present</span>
        </div>
        <div className="d-stat-card red">
          <span className="d-stat-val">{totalAbsent}</span>
          <span className="d-stat-lbl">Days Absent</span>
        </div>
        <div className="d-stat-card blue">
          <span className="d-stat-val">{totalDays}</span>
          <span className="d-stat-lbl">Total Days</span>
        </div>
        <div className="d-stat-ring">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="42" fill="none" stroke="#f0f0f0" strokeWidth="8" />
            <circle
              cx="48" cy="48" r="42" fill="none"
              stroke={overallPct >= 75 ? "#10b981" : "#ef4444"}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={progressOffset}
              strokeLinecap="round"
              transform="rotate(-90 48 48)"
            />
            <text x="48" y="44" textAnchor="middle" fontSize="18" fontWeight="bold" fill={overallPct >= 75 ? "#10b981" : "#ef4444"}>{overallPct}%</text>
            <text x="48" y="60" textAnchor="middle" fontSize="10" fill="#888">Overall</text>
          </svg>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📅 Attendance Calendar — {new Date(calYear, calMonth).toLocaleString("en-IN", { month: "long", year: "numeric" })}</h2>
          <div className="cal-legend">
            <span className="cal-dot green"></span><span>Present</span>
            <span className="cal-dot red"></span><span>Absent</span>
          </div>
        </div>
        <div className="calendar">
          {weekDays.map(w => <div key={w} className="cal-day-label">{w}</div>)}
          {Array(startDay).fill(null).map((_, i) => <div key={`empty-${i}`}></div>)}
          {days.map((day) => {
            const dateStr = calDateStr(day);
            const status = studentAtt[dateStr];
            const isToday = dateStr === today;
            const isWeekend = day.getDay() === 0 || day.getDay() === 6;
            return (
              <div
                key={dateStr}
                className={`cal-day ${status || ""} ${isToday ? "today" : ""} ${isWeekend ? "weekend" : ""}`}
                title={status ? `${dateStr}: ${status}` : dateStr}
              >
                {day.getDate()}
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly Bar Chart */}
      <div className="card chart-card">
        <div className="card-header">
          <h2 className="card-title">📊 Month-wise Attendance</h2>
          <div className="legend-row">
            <span className="legend-dot" style={{ background: "#10b981" }}></span><span>Present</span>
            <span className="legend-dot" style={{ background: "#ef4444" }}></span><span>Absent</span>
          </div>
        </div>
        <div style={{ height: 240 }}>
          <canvas ref={monthBarRef} role="img" aria-label="Monthly attendance bar chart"></canvas>
        </div>
      </div>
    </div>
  );
}
