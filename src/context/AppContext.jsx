import { createContext, useContext, useState, useMemo } from "react";
import { generateStudents, generateAttendance, DEPARTMENTS } from "../data/initialData";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [students] = useState(() => generateStudents());
  const [attendance, setAttendance] = useState(() => {
    const s = generateStudents();
    return generateAttendance(s);
  });
  const [selectedStudent, setSelectedStudent] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const todayAttendance = useMemo(() => attendance[today] || {}, [attendance, today]);

  function markAttendance(studentId, status) {
    setAttendance((prev) => ({
      ...prev,
      [today]: {
        ...(prev[today] || {}),
        [studentId]: status,
      },
    }));
  }

  function getStudentAttendance(studentId) {
    const result = {};
    Object.entries(attendance).forEach(([date, dayRec]) => {
      if (dayRec[studentId] !== undefined) {
        result[date] = dayRec[studentId];
      }
    });
    return result;
  }

  function getDeptStats(deptId, date) {
    const dateKey = date || today;
    const dayRec = attendance[dateKey] || {};
    const deptStudents = students.filter((s) => s.dept === deptId);
    let present = 0, absent = 0, notMarked = 0;
    deptStudents.forEach((s) => {
      const status = dayRec[s.id];
      if (status === "present") present++;
      else if (status === "absent") absent++;
      else notMarked++;
    });
    return { present, absent, notMarked, total: deptStudents.length };
  }

  function getOverallStats(date) {
    const dateKey = date || today;
    const dayRec = attendance[dateKey] || {};
    let present = 0, absent = 0, notMarked = 0;
    students.forEach((s) => {
      const status = dayRec[s.id];
      if (status === "present") present++;
      else if (status === "absent") absent++;
      else notMarked++;
    });
    return { present, absent, notMarked, total: students.length };
  }

  function getMonthlyStats(studentId) {
    const months = {};
    Object.entries(attendance).forEach(([date, dayRec]) => {
      const month = date.substring(0, 7);
      if (!months[month]) months[month] = { present: 0, absent: 0, total: 0 };
      const status = dayRec[studentId];
      if (status === "present") { months[month].present++; months[month].total++; }
      else if (status === "absent") { months[month].absent++; months[month].total++; }
    });
    return months;
  }

  return (
    <AppContext.Provider value={{
      darkMode, setDarkMode,
      activeTab, setActiveTab,
      students, DEPARTMENTS,
      attendance, markAttendance,
      today, todayAttendance,
      selectedStudent, setSelectedStudent,
      getStudentAttendance, getDeptStats,
      getOverallStats, getMonthlyStats,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
