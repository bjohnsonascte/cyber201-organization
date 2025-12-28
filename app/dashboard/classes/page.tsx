"use client";

import {
  Clock,
  Users,
  Plus,
  X,
  Edit2,
  Trash2,
  Save,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAppStore, Student, Class } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import * as XLSX from "xlsx";

export default function ClassesPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    classes,
    addStudentToClass,
    updateStudentInClass,
    removeStudentFromClass,
    updateClass,
    addClass,
    removeClass,
    setCurrentUserId,
    setActiveClass,
  } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load user data when session is available
  useEffect(() => {
    if (session?.user?.email) {
      setCurrentUserId(session.user.email);
    }
  }, [session, setCurrentUserId]);

  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || "");
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddClass, setShowAddClass] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [newClassName, setNewClassName] = useState("");
  const [editingStudent, setEditingStudent] = useState<{ classId: string; studentId: string } | null>(
    null
  );
  const [newStudent, setNewStudent] = useState({ firstName: "", lastName: "", email: "" });
  const [editingStudentData, setEditingStudentData] = useState<Partial<Student>>({});

  const selectedClass = classes.find((c) => c.id === selectedClassId);

  // Update selected class when classes change
  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    } else if (classes.length === 0) {
      setSelectedClassId("");
    } else if (!classes.find((c) => c.id === selectedClassId)) {
      setSelectedClassId(classes[0]?.id || "");
    }
  }, [classes, selectedClassId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const handleAddClass = () => {
    if (!newClassName.trim()) return;

    const newClass: Class = {
      id: Date.now().toString(),
      name: newClassName.trim(),
      students: [],
    };

    addClass(newClass);
    setNewClassName("");
    setShowAddClass(false);
    setSelectedClassId(newClass.id);
  };

  const handleSaveClassEdit = () => {
    if (!editingClass) return;
    updateClass(editingClass.id, { name: editingClass.name });
    setEditingClass(null);
  };

  const handleDeleteClass = (id: string) => {
    const cls = classes.find((c) => c.id === id);
    if (cls && confirm(`Delete class "${cls.name}"? This will also delete all ${cls.students.length} students in this class.`)) {
      removeClass(id);
      if (selectedClassId === id) {
        setSelectedClassId(classes.find((c) => c.id !== id)?.id || "");
      }
    }
  };

  const handleAddStudent = () => {
    if (!newStudent.firstName.trim() || !newStudent.lastName.trim() || !newStudent.email.trim()) {
      return;
    }

    const student: Student = {
      id: Date.now().toString(),
      firstName: newStudent.firstName.trim(),
      lastName: newStudent.lastName.trim(),
      email: newStudent.email.trim(),
    };

    addStudentToClass(selectedClassId, student);
    setNewStudent({ firstName: "", lastName: "", email: "" });
    setShowAddStudent(false);
  };

  const handleSaveEdit = () => {
    if (!editingStudent) return;
    updateStudentInClass(editingStudent.classId, editingStudent.studentId, editingStudentData);
    setEditingStudent(null);
    setEditingStudentData({});
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent({ classId: selectedClassId, studentId: student.id });
    setEditingStudentData({ ...student });
  };

  const exportToCSV = () => {
    if (!selectedClass) return;

    const headers = ["First Name", "Last Name", "Email"];
    const rows = selectedClass.students.map((s) => [s.firstName, s.lastName, s.email]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedClass.name.replace(/[^a-z0-9]/gi, "_")}_roster.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToXLSX = () => {
    if (!selectedClass) return;

    const data = selectedClass.students.map((s) => ({
      "First Name": s.firstName,
      "Last Name": s.lastName,
      Email: s.email,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(workbook, `${selectedClass.name.replace(/[^a-z0-9]/gi, "_")}_roster.xlsx`);
  };

  const exportAllStudentsToCSV = () => {
    const allStudents: { "Class": string; "First Name": string; "Last Name": string; Email: string }[] = [];
    classes.forEach((cls) => {
      cls.students.forEach((student) => {
        allStudents.push({
          Class: cls.name,
          "First Name": student.firstName,
          "Last Name": student.lastName,
          Email: student.email,
        });
      });
    });

    const headers = ["Class", "First Name", "Last Name", "Email"];
    const rows = allStudents.map((s) => [s.Class, s["First Name"], s["Last Name"], s.Email]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `All_Students_Master_Export.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAllStudentsToXLSX = () => {
    const allStudents: { "Class": string; "First Name": string; "Last Name": string; Email: string }[] = [];
    classes.forEach((cls) => {
      cls.students.forEach((student) => {
        allStudents.push({
          Class: cls.name,
          "First Name": student.firstName,
          "Last Name": student.lastName,
          Email: student.email,
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(allStudents);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "All Students");

    XLSX.writeFile(workbook, `All_Students_Master_Export.xlsx`);
  };

  return (
    <div className="min-h-screen bg-[#020617] p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-200 mb-2">Class Management</h1>
          <p className="text-slate-400 font-mono">Instructor Dashboard</p>
        </div>
        <div className="flex items-center gap-3 bg-[#0f172a] border border-[#1e293b] rounded-sm px-6 py-4">
          <Clock className="w-5 h-5 text-[#00AEEF]" />
          <span className="text-2xl font-mono text-slate-200">{formatTime(currentTime)}</span>
        </div>
      </div>

      {/* Class Management Section */}
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-[#00AEEF]" />
            <h2 className="text-xl font-bold text-slate-200">Classes</h2>
          </div>
          <div className="flex items-center gap-2">
            {classes.length > 0 && (
              <>
                <button
                  onClick={exportAllStudentsToCSV}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                  title="Export all students to CSV"
                >
                  <FileText className="w-4 h-4" />
                  Export All (CSV)
                </button>
                <button
                  onClick={exportAllStudentsToXLSX}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                  title="Export all students to XLSX"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Export All (XLSX)
                </button>
              </>
            )}
            <button
              onClick={() => setShowAddClass(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Class
            </button>
          </div>
        </div>

        {/* Add Class Form */}
        {showAddClass && (
          <div className="bg-[#020617] border border-[#00AEEF] rounded-sm p-4 mb-4">
            <input
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Class name (e.g., Cyber 201 - Period 2)"
              className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF] mb-3"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddClass();
                if (e.key === "Escape") {
                  setShowAddClass(false);
                  setNewClassName("");
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddClass}
                className="px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowAddClass(false);
                  setNewClassName("");
                }}
                className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Classes List */}
        <div className="space-y-2">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className={`flex items-center justify-between p-3 rounded-sm border transition-colors ${
                selectedClassId === cls.id
                  ? "bg-[#020617] border-[#00AEEF]"
                  : "bg-[#020617] border-[#1e293b] hover:border-[#00AEEF]/50"
              }`}
            >
              {editingClass?.id === cls.id ? (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={editingClass.name}
                    onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                    className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-1 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveClassEdit();
                      if (e.key === "Escape") setEditingClass(null);
                    }}
                  />
                  <button
                    onClick={handleSaveClassEdit}
                    className="p-2 bg-[#00AEEF] text-[#020617] rounded-sm hover:bg-[#00AEEF]/90 transition-colors"
                    title="Save"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingClass(null)}
                    className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setSelectedClassId(cls.id)}
                    className="flex-1 text-left"
                  >
                    <div className="text-slate-200 font-semibold">{cls.name}</div>
                    <div className="text-sm text-slate-400 font-mono">{cls.students.length} students</div>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingClass({ ...cls })}
                      className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
                      title="Edit Class"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClass(cls.id)}
                      className="p-2 bg-red-600/20 text-red-400 rounded-sm hover:bg-red-600/30 transition-colors"
                      title="Delete Class"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {classes.length === 0 && (
            <div className="text-center py-8 text-slate-400 font-mono border border-[#1e293b] rounded-sm bg-[#020617]">
              No classes yet. Add your first class above.
            </div>
          )}
        </div>
      </div>

      {/* Student List */}
      {selectedClass && (
        <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-200">{selectedClass.name}</h2>
              <p className="text-sm text-slate-400 font-mono mt-1">
                {selectedClass.students.length} students
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedClass.students.length > 0 && (
                <>
                  <button
                    onClick={exportToCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                    title="Export to CSV"
                  >
                    <FileText className="w-4 h-4" />
                    CSV
                  </button>
                  <button
                    onClick={exportToXLSX}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                    title="Export to XLSX"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    XLSX
                  </button>
                </>
              )}
              <button
                onClick={() => setShowAddStudent(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Student
              </button>
            </div>
          </div>

          {/* Add Student Form */}
          {showAddStudent && (
            <div className="bg-[#020617] border border-[#00AEEF] rounded-sm p-4 mb-6">
              <div className="grid grid-cols-3 gap-3 mb-4">
                <input
                  type="text"
                  value={newStudent.firstName}
                  onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value })}
                  placeholder="First Name"
                  className="bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.ctrlKey) handleAddStudent();
                    if (e.key === "Escape") setShowAddStudent(false);
                  }}
                  autoFocus
                />
                <input
                  type="text"
                  value={newStudent.lastName}
                  onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value })}
                  placeholder="Last Name"
                  className="bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                />
                <input
                  type="email"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  placeholder="Email Address"
                  className="bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddStudent}
                  className="px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowAddStudent(false);
                    setNewStudent({ firstName: "", lastName: "", email: "" });
                  }}
                  className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Students Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e293b]">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400 font-mono">
                    First Name
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400 font-mono">
                    Last Name
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400 font-mono">
                    Email
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-slate-400 font-mono">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {selectedClass.students.map((student) => (
                  <tr key={student.id} className="border-b border-[#1e293b] hover:bg-[#020617]">
                    {editingStudent?.studentId === student.id ? (
                      <>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={editingStudentData.firstName || ""}
                            onChange={(e) =>
                              setEditingStudentData({ ...editingStudentData, firstName: e.target.value })
                            }
                            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-1 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                            autoFocus
                          />
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={editingStudentData.lastName || ""}
                            onChange={(e) =>
                              setEditingStudentData({ ...editingStudentData, lastName: e.target.value })
                            }
                            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-1 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="email"
                            value={editingStudentData.email || ""}
                            onChange={(e) =>
                              setEditingStudentData({ ...editingStudentData, email: e.target.value })
                            }
                            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-1 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={handleSaveEdit}
                              className="p-2 bg-[#00AEEF] text-[#020617] rounded-sm hover:bg-[#00AEEF]/90 transition-colors"
                              title="Save"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingStudent(null);
                                setEditingStudentData({});
                              }}
                              className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 px-4 text-slate-200">{student.firstName}</td>
                        <td className="py-3 px-4 text-slate-200">{student.lastName}</td>
                        <td className="py-3 px-4 text-slate-200 font-mono text-sm">{student.email}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditStudent(student)}
                              className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete ${student.firstName} ${student.lastName}?`)) {
                                  removeStudentFromClass(selectedClassId, student.id);
                                }
                              }}
                              className="p-2 bg-red-600/20 text-red-400 rounded-sm hover:bg-red-600/30 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {selectedClass.students.length === 0 && (
              <div className="text-center py-12 text-slate-400 font-mono">
                No students yet. Add your first student above.
              </div>
            )}
          </div>
        </div>
      )}
      {!selectedClass && classes.length > 0 && (
        <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6 text-center text-slate-400 font-mono">
          Select a class above to view students
        </div>
      )}
    </div>
  );
}
