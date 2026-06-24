import { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";

export default function ViewAttendance() {
  const { students, DEPARTMENTS, attendance, today, setSelectedStudent, setActiveTab } = useApp();
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [viewMode, setViewMode] = useState(null);
  const [selectedDate, setSelectedDate] = useState(today);

  const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchDept = selectedDept === "ALL" || s.dept === selectedDept;
      const matchYear = selectedYear === "ALL" || s.year === selectedYear;
      return matchDept && matchYear;
    });
  }, [students, selectedDept, selectedYear]);

  const dayRec = attendance[selectedDate] || {};

  const displayStudents = useMemo(() => {
    if (!viewMode) return filtered;
    return filtered.filter((s) => dayRec[s.id] === viewMode);
  }, [filtered, viewMode, dayRec]);

  function openStudent(student) {
    setSelectedStudent(student);
    setActiveTab("student-detail");
  }

  const presentCount = filtered.filter(s => dayRec[s.id] === "present").length;
  const absentCount = filtered.filter(s => dayRec[s.id] === "absent").length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">View Attendance</h1>
          <p className="page-sub">Browse and filter attendance records</p>
        </div>
      </div>

      <div className="filter-bar">
        <select className="filter-select" value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
          <option value="ALL">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="filter-select" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
          <option value="ALL">All Years</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <input
          type="date"
          className="filter-select"
          value={selectedDate}
          max={today}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      {/* View Mode Toggle */}
      <div className="view-toggle">
        <button className={`toggle-btn ${!viewMode ? "active" : ""}`} onClick={() => setViewMode(null)}>
          All ({filtered.length})
        </button>
        <button className={`toggle-btn present ${viewMode === "present" ? "active" : ""}`} onClick={() => setViewMode("present")}>
          ✅ Present ({presentCount})
        </button>
        <button className={`toggle-btn absent ${viewMode === "absent" ? "active" : ""}`} onClick={() => setViewMode("absent")}>
          ❌ Absent ({absentCount})
        </button>
      </div>

      <div className="attendance-table-wrap">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll No</th>
              <th>Dept</th>
              <th>Year</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {displayStudents.map((s) => {
              const status = dayRec[s.id];
              const dept = DEPARTMENTS.find((d) => d.id === s.dept);
              return (
                <tr key={s.id} className="table-row">
                  <td>
                    <div className="table-student">
                      <div className="table-avatar" style={{ background: dept?.light, color: dept?.color }}>
                        {s.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <span>{s.name}</span>
                    </div>
                  </td>
                  <td className="mono">{s.rollNo}</td>
                  <td><span className="dept-tag" style={{ background: dept?.light, color: dept?.color }}>{s.dept}</span></td>
                  <td>{s.year}</td>
                  <td>
                    <span className={`status-badge ${status || "pending"}`}>
                      {status === "present" ? "✅ Present" : status === "absent" ? "❌ Absent" : "⏳ Pending"}
                    </span>
                  </td>
                  <td>
                    <button className="view-btn" onClick={() => openStudent(s)}>View →</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {displayStudents.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No records found</h3>
            <p>Try changing filters or date</p>
          </div>
        )}
      </div>
    </div>
  );
}
