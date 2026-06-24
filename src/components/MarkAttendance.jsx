import { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";

export default function MarkAttendance() {
  const { students, DEPARTMENTS, todayAttendance, markAttendance, setSelectedStudent, setActiveTab } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [lastMsg, setLastMsg] = useState(null);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q);
      const matchDept = selectedDept === "ALL" || s.dept === selectedDept;
      const matchYear = selectedYear === "ALL" || s.year === selectedYear;
      return matchSearch && matchDept && matchYear;
    });
  }, [students, searchQuery, selectedDept, selectedYear]);

  function handleMark(student, status) {
    markAttendance(student.id, status);
    setLastMsg({ studentId: student.id, name: student.name, status });
    setTimeout(() => setLastMsg(null), 3000);
  }

  function openStudent(student) {
    setSelectedStudent(student);
    setActiveTab("student-detail");
  }

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

  const markedCount = filtered.filter((s) => todayAttendance[s.id] !== undefined && todayAttendance[s.id] !== null).length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mark Attendance</h1>
          <p className="page-sub">{today}</p>
        </div>
        <div className="mark-summary">
          <span className="mark-pill green">{filtered.filter(s => todayAttendance[s.id] === "present").length} Present</span>
          <span className="mark-pill red">{filtered.filter(s => todayAttendance[s.id] === "absent").length} Absent</span>
          <span className="mark-pill gray">{filtered.filter(s => !todayAttendance[s.id]).length} Pending</span>
        </div>
      </div>

      {/* Toast message */}
      {lastMsg && (
        <div className={`toast-msg ${lastMsg.status}`}>
          {lastMsg.status === "present"
            ? `✅ ${lastMsg.name} marked Present`
            : `❌ ${lastMsg.name} marked Absent`}
        </div>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name or roll number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && <button className="clear-btn" onClick={() => setSearchQuery("")}>✕</button>}
        </div>
        <select className="filter-select" value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
          <option value="ALL">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="filter-select" value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
          <option value="ALL">All Years</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <p className="result-count">Showing <strong>{filtered.length}</strong> students · <strong>{markedCount}</strong> marked</p>

      {/* Student Cards */}
      <div className="student-grid">
        {filtered.map((student) => {
          const status = todayAttendance[student.id];
          const dept = DEPARTMENTS.find((d) => d.id === student.dept);
          return (
            <div key={student.id} className={`student-card ${status || ""}`}>
              {status && (
                <div className={`status-ribbon ${status}`}>
                  {status === "present" ? "✅ Present" : "❌ Absent"}
                </div>
              )}
              <div className="student-card-top">
                <div
                  className="student-avatar"
                  style={{ background: dept?.light, color: dept?.color }}
                  onClick={() => openStudent(student)}
                >
                  {student.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div className="student-info" onClick={() => openStudent(student)}>
                  <h3 className="student-name">{student.name}</h3>
                  <span className="student-roll">{student.rollNo}</span>
                  <div className="student-meta">
                    <span className="dept-tag" style={{ background: dept?.light, color: dept?.color }}>{student.dept}</span>
                    <span className="year-tag">{student.year}</span>
                  </div>
                </div>
              </div>
              {status ? (
                <div className="status-msg">
                  <span className={`status-text ${status}`}>
                    {status === "present" ? "✅ Marked Present" : "❌ Marked Absent"}
                  </span>
                  <button className="undo-btn" onClick={() => markAttendance(student.id, null)}>Undo</button>
                </div>
              ) : (
                <div className="mark-btns">
                  <button className="btn-present" onClick={() => handleMark(student, "present")}>✅ Present</button>
                  <button className="btn-absent" onClick={() => handleMark(student, "absent")}>❌ Absent</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No students found</h3>
          <p>Try adjusting your filters or search query</p>
        </div>
      )}
    </div>
  );
}
