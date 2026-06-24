import { useApp } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import MarkAttendance from "./components/MarkAttendance";
import ViewAttendance from "./components/ViewAttendance";
import StudentDetail from "./components/StudentDetail";

export default function App() {
  const { activeTab, darkMode } = useApp();

  return (
    <div className={`app-root ${darkMode ? "dark" : "light"}`}>
      <Sidebar />
      <main className="main-content">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "mark" && <MarkAttendance />}
        {activeTab === "view" && <ViewAttendance />}
        {activeTab === "student-detail" && <StudentDetail />}
      </main>
    </div>
  );
}
