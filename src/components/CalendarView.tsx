import React, { useState } from "react";
import { Task } from "../types";
import { ChevronLeft, ChevronRight, Calendar as CalIcon, AlertCircle, CheckCircle, Clock } from "lucide-react";

interface CalendarViewProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
}

export default function CalendarView({ tasks, onUpdateTask }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().split("T")[0]
  );

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDayIndex = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getTasksForDate = (dateString: string) => {
    return tasks.filter((t) => t.dueDate === dateString);
  };

  const daysArray = [];
  // Padding for first day of the month
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(i);
  }

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="calendar-view-container">
      {/* Calendar Grid Card */}
      <div className="lg:col-span-2 bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 shadow-sm flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CalIcon className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-semibold text-zinc-200 text-sm">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
          </div>
          <div className="flex gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 cursor-pointer"
              id="prev-month-btn"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-400 cursor-pointer"
              id="next-month-btn"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Grid cells */}
        <div className="grid grid-cols-7 gap-1.5 flex-1 min-h-[300px]">
          {daysArray.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="aspect-square bg-zinc-950/40 rounded-lg"></div>;
            }

            const monthStr = String(currentDate.getMonth() + 1).padStart(2, "0");
            const dayStr = String(day).padStart(2, "0");
            const dateStr = `${currentDate.getFullYear()}-${monthStr}-${dayStr}`;

            const dayTasks = getTasksForDate(dateStr);
            const isSelected = selectedDate === dateStr;
            const isToday =
              new Date().toISOString().split("T")[0] === dateStr;

            return (
              <button
                key={`day-${day}`}
                onClick={() => setSelectedDate(dateStr)}
                className={`aspect-square p-1.5 rounded-xl border flex flex-col justify-between text-left transition-all relative group hover:border-indigo-500 cursor-pointer ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-500/10 ring-1 ring-indigo-500/20"
                    : isToday
                    ? "border-zinc-700 bg-zinc-800/80 font-semibold"
                    : "border-zinc-800/65 bg-zinc-900/30"
                }`}
                id={`cal-cell-${dateStr}`}
              >
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? "text-indigo-300" : isToday ? "text-zinc-100" : "text-zinc-400"
                  }`}
                >
                  {day}
                </span>

                {/* Task Indicators */}
                {dayTasks.length > 0 && (
                  <div className="flex gap-0.5 mt-auto">
                    {dayTasks.slice(0, 3).map((t) => (
                      <span
                        key={t.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          t.status === "completed"
                            ? "bg-emerald-400"
                            : t.priority === "critical"
                            ? "bg-rose-500 animate-pulse"
                            : t.priority === "high"
                            ? "bg-amber-500"
                            : "bg-indigo-400"
                        }`}
                        title={t.title}
                      ></span>
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-[8px] text-zinc-500 font-bold leading-none">
                        +{dayTasks.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date detail sidebar */}
      <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 shadow-sm flex flex-col h-full" id="calendar-detail-pane">
        <h3 className="font-semibold text-zinc-200 text-sm mb-3">
          Agenda: {selectedDate || "Select Date"}
        </h3>

        <div className="space-y-3 flex-1 overflow-y-auto">
          {selectedDateTasks.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 bg-zinc-950 border border-dashed border-zinc-850 rounded-xl">
              <p className="text-xs font-medium">No deadlines scheduled</p>
            </div>
          ) : (
            selectedDateTasks.map((t) => (
              <div
                key={t.id}
                className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl flex items-start gap-2.5 shadow-sm"
                id={`agenda-item-${t.id}`}
              >
                <button
                  onClick={() =>
                    onUpdateTask(t.id, {
                      status: t.status === "completed" ? "todo" : "completed",
                    })
                  }
                  className="mt-0.5 text-zinc-500 hover:text-indigo-450 transition-all cursor-pointer"
                  id={`toggle-agenda-task-${t.id}`}
                >
                  {t.status === "completed" ? (
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                  ) : (
                    <Clock className="h-4.5 w-4.5" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <h4
                    className={`text-xs font-semibold text-zinc-250 truncate ${
                      t.status === "completed" ? "line-through text-zinc-500" : ""
                    }`}
                  >
                    {t.title}
                  </h4>
                  <p className="text-[10px] text-zinc-400 truncate">{t.description}</p>
                  
                  {t.scheduledTime && (
                    <span className="inline-block mt-1 text-[9px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded font-semibold">
                      Time Slot: {t.scheduledTime}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
