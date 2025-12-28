"use client";

import OpsSchedule from "@/components/dashboard/OpsSchedule";
import ResourceVault from "@/components/dashboard/ResourceVault";
import ClassManager from "@/components/dashboard/ClassManager";
import { Clock, CheckCircle2, Plus, X, Tag } from "lucide-react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAppStore, Task } from "@/lib/store";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { setCurrentUserId, tasks, addTask, updateTask, removeTask } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load user data when session is available
  useEffect(() => {
    if (session?.user?.email) {
      setCurrentUserId(session.user.email);
    }
  }, [session, setCurrentUserId]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"high" | "medium" | "low">("medium");
  const [newTaskStatus, setNewTaskStatus] = useState<"pending" | "in-progress" | "completed">("pending");
  const [newTaskTags, setNewTaskTags] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Authentication disabled for development
  // useEffect(() => {
  //   if (status === "unauthenticated") {
  //     router.push("/login");
  //   }
  // }, [status, router]);

  // if (status === "loading") {
  //   return (
  //     <div className="min-h-screen bg-[#020617] flex items-center justify-center">
  //       <div className="text-slate-200 font-mono">Loading...</div>
  //     </div>
  //   );
  // }

  // if (!session) {
  //   return null;
  // }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      const tags = newTaskTags.split(",").map(t => t.trim()).filter(t => t);
      const newTask: Task = {
        id: Date.now().toString(),
        title: newTaskTitle.trim(),
        status: newTaskStatus,
        priority: newTaskPriority,
        tags,
      };
      addTask(newTask);
      setNewTaskTitle("");
      setNewTaskPriority("medium");
      setNewTaskStatus("pending");
      setNewTaskTags("");
      setShowAddForm(false);
    }
  };

  const handleUpdateTask = () => {
    if (editingTask && editingTask.title.trim()) {
      updateTask(editingTask.id, {
        title: editingTask.title,
        status: editingTask.status,
        priority: editingTask.priority,
        tags: editingTask.tags || [],
      });
      setEditingTask(null);
      setSelectedTask(null);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setEditingTask(null);
  };

  const handleStartEdit = (task: Task) => {
    setEditingTask({
      ...task,
      tags: [...(task.tags || [])], // Create a new array
    });
  };

  const toggleTaskStatus = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      let newStatus: Task["status"] = "pending";
      if (task.status === "pending") newStatus = "in-progress";
      else if (task.status === "in-progress") newStatus = "completed";
      updateTask(taskId, { status: newStatus });
    }
    setSelectedTask(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-200 mb-2">
            Welcome back, Instructor
          </h1>
          <p className="text-slate-400 font-mono">
            Instructor Dashboard
          </p>
        </div>
        <div className="flex items-center gap-4">
          <ClassManager />
          <div className="flex items-center gap-3 bg-[#0f172a] border border-[#1e293b] rounded-sm px-6 py-4">
            <Clock className="w-5 h-5 text-[#00AEEF]" />
            <span className="text-2xl font-mono text-slate-200">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Main Area - Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00AEEF]" />
                <h2 className="text-xl font-bold text-slate-200">Tasks</h2>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>

            {/* Add Task Form */}
            {showAddForm && (
              <div className="bg-[#020617] border border-[#00AEEF] rounded-sm p-4 mb-4">
                <div className="space-y-3 mb-4">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter task title..."
                    className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && e.ctrlKey) handleAddTask();
                      if (e.key === "Escape") setShowAddForm(false);
                    }}
                    autoFocus
                  />
                  <div className="flex gap-3">
                    <select
                      value={newTaskStatus}
                      onChange={(e) => setNewTaskStatus(e.target.value as "pending" | "in-progress" | "completed")}
                      className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as "high" | "medium" | "low")}
                      className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-sm px-3 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={newTaskTags}
                    onChange={(e) => setNewTaskTags(e.target.value)}
                    placeholder="Tags (comma-separated, e.g., lab, network, urgent)"
                    className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddTask}
                    className="px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewTaskTitle("");
                      setNewTaskTags("");
                    }}
                    className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold text-sm hover:bg-[#1e293b]/80 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task)}
                  className="bg-[#020617] border border-[#1e293b] rounded-sm p-4 hover:border-[#00AEEF] transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskStatus(task.id);
                        }}
                        className={`mt-1 w-4 h-4 rounded-sm border-2 flex items-center justify-center cursor-pointer ${
                          task.status === "completed"
                            ? "bg-[#00AEEF] border-[#00AEEF]"
                            : "border-[#1e293b] hover:border-[#00AEEF]"
                        }`}
                      >
                        {task.status === "completed" && (
                          <CheckCircle2 className="w-3 h-3 text-[#020617]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-slate-200 mb-1">
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-mono px-2 py-1 rounded-sm ${
                              task.status === "completed"
                                ? "bg-green-500/20 text-green-400"
                                : task.status === "in-progress"
                                ? "bg-[#00AEEF]/20 text-[#00AEEF]"
                                : "bg-slate-700/50 text-slate-400"
                            }`}
                          >
                            {task.status.toUpperCase()}
                          </span>
                          <span
                            className={`text-xs font-mono px-2 py-1 rounded-sm ${
                              task.priority === "high"
                                ? "bg-red-500/20 text-red-400"
                                : task.priority === "medium"
                                ? "bg-yellow-500/20 text-yellow-400"
                                : "bg-blue-500/20 text-blue-400"
                            }`}
                          >
                            {task.priority.toUpperCase()}
                          </span>
                          {task.tags && task.tags.length > 0 && (
                            <>
                              {task.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs font-mono px-2 py-1 rounded-sm bg-purple-500/20 text-purple-400 flex items-center gap-1"
                                >
                                  <Tag className="w-3 h-3" />
                                  {tag}
                                </span>
                              ))}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Area - Resources */}
        <div className="space-y-6">
          <ResourceVault />
        </div>
      </div>

      {/* Bottom Area - Schedule */}
      <div className="mt-6">
        <OpsSchedule />
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-200">Task Details</h3>
              <button
                onClick={() => {
                  setSelectedTask(null);
                  setEditingTask(null);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {editingTask ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono text-slate-400 mb-1 block">Title</label>
                  <input
                    type="text"
                    value={editingTask.title || ""}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setEditingTask({ ...editingTask, title: newValue });
                    }}
                    className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                  />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-mono text-slate-400 mb-1 block">Status</label>
                    <select
                      value={editingTask.status}
                      onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value as Task["status"] })}
                      className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-3 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-mono text-slate-400 mb-1 block">Priority</label>
                    <select
                      value={editingTask.priority}
                      onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as Task["priority"] })}
                      className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-3 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-mono text-slate-400 mb-1 block">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={(editingTask.tags || []).join(", ")}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      // Always allow typing - split by comma, trim whitespace, filter empty
                      const tags = newValue === "" ? [] : newValue.split(",").map(t => t.trim()).filter(t => t.length > 0);
                      setEditingTask({ ...editingTask, tags: tags || [] });
                    }}
                    className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleUpdateTask}
                    className="flex-1 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setSelectedTask(selectedTask);
                    }}
                    className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-mono text-slate-400 mb-1 block">Title</label>
                  <p className="text-slate-200">{selectedTask.title}</p>
                </div>
                <div className="flex gap-3">
                  <div>
                    <label className="text-xs font-mono text-slate-400 mb-1 block">Status</label>
                    <span
                      className={`text-xs font-mono px-2 py-1 rounded-sm inline-block ${
                        selectedTask.status === "completed"
                          ? "bg-green-500/20 text-green-400"
                          : selectedTask.status === "in-progress"
                          ? "bg-[#00AEEF]/20 text-[#00AEEF]"
                          : "bg-slate-700/50 text-slate-400"
                      }`}
                    >
                      {selectedTask.status.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <label className="text-xs font-mono text-slate-400 mb-1 block">Priority</label>
                    <span
                      className={`text-xs font-mono px-2 py-1 rounded-sm inline-block ${
                        selectedTask.priority === "high"
                          ? "bg-red-500/20 text-red-400"
                          : selectedTask.priority === "medium"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {selectedTask.priority.toUpperCase()}
                    </span>
                  </div>
                </div>
                {selectedTask.tags && selectedTask.tags.length > 0 && (
                  <div>
                    <label className="text-xs font-mono text-slate-400 mb-1 block">Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedTask.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-mono px-2 py-1 rounded-sm bg-purple-500/20 text-purple-400 flex items-center gap-1"
                        >
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStartEdit(selectedTask)}
                    className="flex-1 px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      toggleTaskStatus(selectedTask.id);
                    }}
                    className="flex-1 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors"
                  >
                    {selectedTask.status === "pending"
                      ? "Mark In Progress"
                      : selectedTask.status === "in-progress"
                      ? "Mark Complete"
                      : "Reopen Task"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

