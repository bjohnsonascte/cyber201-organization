"use client";

import { Calendar, CheckCircle2, Lock, Eye, X, Edit2, Trash2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useAppStore } from "@/lib/store";

export default function OpsSchedule() {
  const { scheduleItems } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Get current week's dates (Monday to Friday)
  const currentWeek = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust if Sunday
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    const week: { date: number; dayName: string; fullDate: Date }[] = [];
    for (let i = 0; i < 5; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      week.push({
        date: date.getDate(),
        dayName: dayNames[date.getDay()],
        fullDate: date,
      });
    }
    return week;
  }, [currentTime]);

  const today = currentTime.getDate();
  const currentMonth = currentTime.getMonth();
  const currentYear = currentTime.getFullYear();

  const getStatusStyles = (status: "completed" | "active" | "future", dayDate: number, fullDate: Date) => {
    const isToday =
      dayDate === today &&
      fullDate.getMonth() === currentMonth &&
      fullDate.getFullYear() === currentYear;

    if (status === "completed") {
      return "opacity-50 border-[#1e293b]";
    }
    if (status === "active" || isToday) {
      return "border-[#00AEEF] shadow-[0_0_15px_rgba(0,174,239,0.5)] bg-[#0f172a]";
    }
    if (status === "future") {
      return "border-[#1e293b] opacity-70";
    }
    return "";
  };

  const isToday = (dayDate: number, fullDate: Date) => {
    return (
      dayDate === today &&
      fullDate.getMonth() === currentMonth &&
      fullDate.getFullYear() === currentYear
    );
  };

  const getDayItems = (dayDate: number, fullDate: Date) => {
    // Check if there are items for this specific date
    // We need to match by date number and ensure it's the same month/year
    const items = scheduleItems[dayDate] || [];
    // Filter items to only include those from the current month/year
    return items.filter((item) => {
      // Since we only store date numbers, we'll show all items for that date number
      // In a more robust implementation, we'd store full dates
      return true;
    });
  };

  return (
    <>
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-[#00AEEF]" />
            <h2 className="text-xl font-bold text-slate-200">WEEKLY SCHEDULE</h2>
          </div>
          <div className="text-sm font-mono text-slate-400">
            {currentTime.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        <div className="relative">
          {/* Time Marker Line - shows on today */}
          {currentWeek.some((day) => isToday(day.date, day.fullDate)) && (
            <div className="absolute left-[140px] top-0 bottom-0 w-0.5 bg-red-500 z-10">
              <div className="absolute -top-2 -left-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-[#020617] rounded-full"></div>
              </div>
              <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-red-500 font-mono whitespace-nowrap">
                NOW
              </span>
            </div>
          )}

          {/* Schedule Items */}
          <div className="flex gap-4 overflow-x-auto pb-4">
            {currentWeek.map((day, index) => {
              const dayItems = getDayItems(day.date, day.fullDate);
              const firstItem = dayItems[0] || null;
              const isTodayDay = isToday(day.date, day.fullDate);

              return (
                <div
                  key={index}
                  className={`flex-shrink-0 w-48 border-2 rounded-sm p-4 bg-[#020617] transition-all relative ${getStatusStyles(
                    firstItem?.status || "future",
                    day.date,
                    day.fullDate
                  )}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-mono">{day.dayName}</span>
                      <span className="text-2xl font-bold text-slate-200">{day.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {firstItem?.status === "completed" && (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      )}
                      {firstItem?.status === "active" && (
                        <div className="w-2 h-2 bg-[#00AEEF] rounded-full animate-pulse"></div>
                      )}
                      {!firstItem && <Lock className="w-4 h-4 text-slate-500" />}
                      {dayItems.length > 1 && (
                        <button
                          onClick={() => setSelectedDay(day.date)}
                          className="p-1 text-[#00AEEF] hover:bg-[#00AEEF]/20 rounded-sm transition-colors"
                          title="View all events"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  {firstItem && (
                    <>
                      <div className="mb-2">
                        <h3 className="text-sm font-semibold text-slate-200">{firstItem.title}</h3>
                      </div>
                      <div className="text-xs font-mono text-slate-400">{firstItem.time}</div>
                      {dayItems.length > 1 && (
                        <div className="mt-2 text-xs text-slate-500 font-mono">
                          +{dayItems.length - 1} more
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Day Preview Modal */}
      {selectedDay !== null && (
        <DayPreviewModal
          day={selectedDay}
          items={getDayItems(
            selectedDay,
            currentWeek.find((d) => d.date === selectedDay)?.fullDate || new Date()
          )}
          onClose={() => setSelectedDay(null)}
          dayInfo={currentWeek.find((d) => d.date === selectedDay)}
        />
      )}
    </>
  );
}

function DayPreviewModal({
  day,
  items,
  onClose,
  dayInfo,
}: {
  day: number;
  items: any[];
  onClose: () => void;
  dayInfo?: { date: number; dayName: string; fullDate: Date };
}) {
  const { removeScheduleItem, updateScheduleItem } = useAppStore();
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  const handleSaveEdit = () => {
    if (!editingItem) return;
    updateScheduleItem(day, editingItem, editData);
    setEditingItem(null);
    setEditData({});
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-slate-200">
              {dayInfo?.dayName} {dayInfo?.date}
            </h3>
            <p className="text-sm text-slate-400 font-mono mt-1">
              {dayInfo?.fullDate.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors p-2 hover:bg-[#1e293b] rounded-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-mono">
              No events scheduled for this day
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-[#020617] border border-[#1e293b] rounded-sm p-4 hover:border-[#00AEEF] transition-colors"
              >
                {editingItem === item.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editData.title || item.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                      placeholder="Event title"
                    />
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={editData.time || item.time}
                        onChange={(e) => setEditData({ ...editData, time: e.target.value })}
                        className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                      />
                      <select
                        value={editData.status || item.status}
                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                        className="bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF]"
                      >
                        <option value="future">Future</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingItem(null);
                          setEditData({});
                        }}
                        className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-slate-200 mb-1">{item.title}</h4>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-slate-400 font-mono">{item.time}</span>
                        <span
                          className={`px-2 py-1 rounded-sm text-xs font-mono ${
                            item.status === "completed"
                              ? "bg-green-500/20 text-green-400"
                              : item.status === "active"
                              ? "bg-[#00AEEF]/20 text-[#00AEEF]"
                              : "bg-slate-500/20 text-slate-400"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => {
                          setEditingItem(item.id);
                          setEditData({ ...item });
                        }}
                        className="p-2 bg-[#1e293b] text-slate-200 rounded-sm hover:bg-[#1e293b]/80 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${item.title}"?`)) {
                            removeScheduleItem(day, item.id);
                          }
                        }}
                        className="p-2 bg-red-600/20 text-red-400 rounded-sm hover:bg-red-600/30 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
