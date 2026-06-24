export const DEPARTMENTS = [
  { id: "CS", name: "Computer Science", color: "#6366f1", light: "#e0e7ff" },
  { id: "IT", name: "Information Technology", color: "#8b5cf6", light: "#ede9fe" },
  { id: "ECE", name: "Electronics & Comm.", color: "#06b6d4", light: "#cffafe" },
  { id: "EEE", name: "Electrical Engineering", color: "#f59e0b", light: "#fef3c7" },
  { id: "MECH", name: "Mechanical Engg.", color: "#ef4444", light: "#fee2e2" },
  { id: "CIVIL", name: "Civil Engineering", color: "#10b981", light: "#d1fae5" },
  { id: "CHEM", name: "Chemical Engineering", color: "#f97316", light: "#ffedd5" },
  { id: "BIO", name: "Biotechnology", color: "#ec4899", light: "#fce7f3" },
  { id: "MBA", name: "Business Admin.", color: "#14b8a6", light: "#ccfbf1" },
  { id: "MCA", name: "Master of Comp. Apps", color: "#a855f7", light: "#f3e8ff" },
];

const NAMES = [
  ["Aarav Kumar","Priya Sharma","Rohit Verma","Sneha Patel","Karthik Raja","Divya Nair","Arjun Singh","Meera Iyer","Vikram Das","Ananya Reddy"],
  ["Siddharth M","Lakshmi K","Rahul Gupta","Pooja Joshi","Arun Krishnan","Deepika S","Manish Tiwari","Kavya Menon","Rajan P","Shreya Bose"],
  ["Nikhil Jain","Anjali Rao","Suresh Pillai","Trisha Nandini","Bharath Kumar","Swetha Raj","Ganesh Murthy","Nithya Devi","Praveen S","Harini M"],
  ["Aditya Nair","Swathi K","Dinesh B","Ranjitha P","Mithun Raj","Preethi J","Naveen Kumar","Keerthana S","Sujith C","Lavanya R"],
  ["Vishnu Prakash","Saranya M","Balaji T","Renuka Devi","Manoj Kumar","Bhavana P","Kiran Reddy","Soundarya","Sudhir N","Varsha G"],
  ["Anand Raj","Mythili S","Prasad K","Shalini V","Ravi Shankar","Jayanthi B","Lokesh M","Padmini R","Vinoth Kumar","Geetha T"],
  ["Saravanan P","Kavitha J","Ramesh D","Uma Maheswari","Suresh B","Revathi K","Ashok Kumar","Sumathi N","Vignesh S","Nirmala R"],
  ["Hariharan V","Malathi P","Senthil K","Jyothi Lakshmi","Ramu Krishnan","Brindha S","Shankar M","Radha K","Balu Nair","Vijayalakshmi"],
  ["Karthi M","Priyanka R","Dhinesh K","Sangeetha P","Murugan S","Rekha Nair","Sunil Kumar","Chamundeeswari","Arun Prabhu","Sumithra V"],
  ["Ezhil Arasu","Thenmozhi K","Chellapandi","Rajeshwari S","Durai Murugan","Kanmani P","Selva Kumar","Padmapriya R","Aravind B","Sudha Meena"],
];

function genRoll(dept, idx) {
  return `${dept}2024${String(idx + 1).padStart(3, "0")}`;
}

function genDOB(i) {
  const year = 1999 + (i % 4);
  const month = String((i % 12) + 1).padStart(2, "0");
  const day = String((i % 28) + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function generateStudents() {
  const students = [];
  DEPARTMENTS.forEach((dept, dIdx) => {
    for (let i = 0; i < 10; i++) {
      students.push({
        id: `${dept.id}-${i + 1}`,
        name: NAMES[dIdx][i],
        dept: dept.id,
        deptName: dept.name,
        rollNo: genRoll(dept.id, i),
        year: ["1st Year", "2nd Year", "3rd Year", "4th Year"][i % 4],
        dob: genDOB(dIdx * 10 + i),
        email: `${NAMES[dIdx][i].split(" ")[0].toLowerCase()}@college.edu`,
        phone: `98${String(dIdx * 10 + i + 40).padStart(2,"0")}${String(Math.floor(Math.random()*10000000)).padStart(7,"0")}`,
        photo: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(NAMES[dIdx][i])}&backgroundColor=random`,
      });
    }
  });
  return students;
}

export function generateAttendance(students) {
  const records = {};
  const today = new Date();

  for (let d = 59; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const day = date.getDay();
    if (day === 0 || day === 6) continue;
    const dateStr = date.toISOString().split("T")[0];
    records[dateStr] = {};
    students.forEach((s) => {
      records[dateStr][s.id] = Math.random() > 0.15 ? "present" : "absent";
    });
  }

  const todayStr = today.toISOString().split("T")[0];
  if (!records[todayStr]) {
    records[todayStr] = {};
    students.forEach((s) => {
      records[todayStr][s.id] = null;
    });
  }

  return records;
}
