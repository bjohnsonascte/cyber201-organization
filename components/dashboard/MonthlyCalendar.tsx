"use client";

import { Calendar, Plus, X, Edit2, Trash2, CheckCircle2, Lock } from "lucide-react";
import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/store";

export default function MonthlyCalendar() {
  const { scheduleItems, addScheduleItem, updateScheduleItem, removeScheduleItem } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingItem, setEditingItem] = useState<{ date: number; id: string } | null>(null);
  const [showAddForm, setShowAddForm] = useState<number | null>(null);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemTime, setNewItemTime] = useState("09:00");
  const [newItemStatus, setNewItemStatus] = useState<"completed" | "active" | "future">("future");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const days = useMemo(() => {
    const daysArray: (number | null)[] = [];
    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      daysArray.push(null);
    }
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      daysArray.push(day);
    }
    return daysArray;
  }, [startingDayOfWeek, daysInMonth]);

  const handleAddItem = (date: number) => {
    if (!newItemTitle.trim()) return;

    const newItem = {
      id: Date.now().toString(),
      date,
      title: newItemTitle.trim(),
      time: newItemTime,
      status: newItemStatus,
    };

    addScheduleItem(date, newItem);
    setNewItemTitle("");
    setNewItemTime("09:00");
    setNewItemStatus("future");
    setShowAddForm(null);
  };

  const handleEditItem = (date: number, itemId: string, updates: any) => {
    updateScheduleItem(date, itemId, updates);
    setEditingItem(null);
  };

  const getStatusStyles = (status: "completed" | "active" | "future") => {
    switch (status) {
      case "completed":
        return "opacity-50 border-[#1e293b]";
      case "active":
        return "border-[#00AEEF] shadow-[0_0_15px_rgba(0,174,239,0.5)] bg-[#0f172a]";
      case "future":
        return "border-[#1e293b] opacity-70";
      default:
        return "";
    }
  };

  const isToday = (day: number | null) => {
    if (day === null) return false;
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(new Date(year, month + (direction === "next" ? 1 : -1), 1));
  };

  return (
    <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-[#00AEEF]" />
          <h2 className="text-xl font-bold text-slate-200">
            {monthNames[month]} {year}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth("prev")}
            className="px-3 py-1 bg-[#020617] border border-[#1e293b] rounded-sm text-slate-200 hover:border-[#00AEEF] transition-colors"
          >
            ←
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1 bg-[#020617] border border-[#1e293b] rounded-sm text-slate-200 hover:border-[#00AEEF] transition-colors text-sm"
          >
            Today
          </button>
          <button
            onClick={() => navigateMonth("next")}
            className="px-3 py-1 bg-[#020617] border border-[#1e293b] rounded-sm text-slate-200 hover:border-[#00AEEF] transition-colors"
          >
            →
          </button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-xs font-mono text-slate-400 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          const items = day ? scheduleItems[day] || [] : [];
          const isCurrentDay = isToday(day);

          return (
            <div
              key={index}
              className={`min-h-[120px] border-2 rounded-sm p-2 group ${
                day === null
                  ? "border-transparent"
                  : isCurrentDay
                  ? "border-[#00AEEF] bg-[#0f172a]/50"
                  : "border-[#1e293b] bg-[#020617]"
              }`}
            >
              {day && (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-sm font-bold ${
                        isCurrentDay ? "text-[#00AEEF]" : "text-slate-200"
                      }`}
                    >
                      {day}
                    </span>
                    <button
                      onClick={() => setShowAddForm(day)}
                      className="opacity-0 group-hover:opacity-100 hover:opacity-100 text-[#00AEEF] hover:text-[#00AEEF]/80 transition-opacity"
                      title="Add event"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Schedule Items */}
                  <div className="space-y-1">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className={`text-xs p-1 rounded-sm border ${getStatusStyles(item.status)} cursor-pointer hover:opacity-80 transition-opacity`}
                        onClick={() => setEditingItem({ date: day, id: item.id })}
                      >
                        <div className="font-semibold text-slate-200 truncate">{item.title}</div>
                        <div className="text-slate-400 font-mono">{item.time}</div>
                      </div>
                    ))}
                  </div>

                  {/* Add Form */}
                  {showAddForm === day && (
                    <div className="mt-2 p-2 bg-[#0f172a] border border-[#00AEEF] rounded-sm space-y-2 z-10 relative">
                      <input
                        type="text"
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                        placeholder="Event title..."
                        className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && e.ctrlKey) handleAddItem(day);
                          if (e.key === "Escape") setShowAddForm(null);
                        }}
                      />
                      <div className="flex gap-1">
                        <input
                          type="time"
                          value={newItemTime}
                          onChange={(e) => setNewItemTime(e.target.value)}
                          className="flex-1 bg-[#020617] border border-[#1e293b] rounded-sm px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <select
                          value={newItemStatus}
                          onChange={(e) => setNewItemStatus(e.target.value as any)}
                          className="flex-1 bg-[#020617] border border-[#1e293b] rounded-sm px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="future">Future</option>
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddItem(day);
                          }}
                          className="flex-1 px-2 py-1 bg-[#00AEEF] text-[#020617] rounded-sm text-xs font-semibold hover:bg-[#00AEEF]/90 transition-colors"
                        >
                          Add
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAddForm(null);
                            setNewItemTitle("");
                          }}
                          className="px-2 py-1 bg-[#1e293b] text-slate-200 rounded-sm text-xs font-semibold hover:bg-[#1e293b]/80 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Edit Modal */}
                  {editingItem && editingItem.date === day && editingItem.id && (
                    <EditScheduleItemModal
                      date={day}
                      item={items.find((i) => i.id === editingItem.id)!}
                      onSave={(updates) => handleEditItem(day, editingItem.id, updates)}
                      onDelete={() => {
                        removeScheduleItem(day, editingItem.id);
                        setEditingItem(null);
                      }}
                      onClose={() => setEditingItem(null)}
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EditScheduleItemModal({
  date,
  item,
  onSave,
  onDelete,
  onClose,
}: {
  date: number;
  item: any;
  onSave: (updates: any) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(item.title);
  const [time, setTime] = useState(item.time);
  const [status, setStatus] = useState(item.status);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-200">Edit Schedule Item</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-mono text-slate-400 mb-1 block">Date</label>
            <p className="text-slate-200">Day {date}</p>
          </div>
          <div>
            <label className="text-xs font-mono text-slate-400 mb-1 block">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-slate-400 mb-1 block">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
            />
          </div>
          <div>
            <label className="text-xs font-mono text-slate-400 mb-1 block">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
            >
              <option value="future">Future</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onSave({ title, time, status })}
              className="flex-1 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90"
            >
              Save
            </button>
            <button
              onClick={onDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-sm font-semibold hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

