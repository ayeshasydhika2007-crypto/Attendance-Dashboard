import { useApp } from "../context/AppContext";

const NAV_ITEMS = [
  { id: "dashboard", icon: "🏠", label: "Dashboard" },
  { id: "mark", icon: "✏️", label: "Mark Attendance" },
  { id: "view", icon: "📋", label: "View Attendance" },
];

export default function Sidebar() {
  const { activeTab, setActiveTab, darkMode, setDarkMode } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">🎓</span>
        <div className="logo-text">
          <span className="logo-title">AttendEase</span>
          <span className="logo-sub">Training Manager</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id || (activeTab === "student-detail" && item.id === "view") ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="dark-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
        <p className="sidebar-copy">© 2026 AttendEase</p>
      </div>
    </aside>
  );
}
