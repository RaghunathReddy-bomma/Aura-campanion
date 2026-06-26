import React, { useState, useEffect } from "react";
import { Task, Goal, Habit, Recommendation } from "../types";
import { Sparkles, CheckCircle, Flame, Target, Clock, ArrowRight, Zap, RefreshCw, AlertTriangle, Coffee } from "lucide-react";

interface DashboardProps {
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onToggleHabitToday: (id: string) => void;
  onPrioritize: () => void;
  onNavigateToTab: (tab: string) => void;
}

export default function Dashboard({
  tasks,
  goals,
  habits,
  onUpdateTask,
  onToggleHabitToday,
  onPrioritize,
  onNavigateToTab,
}: DashboardProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const response = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks, goals, habits }),
      });
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
      }
    } catch (error) {
      console.error("Failed to load recommendations", error);
    } finally {
      setLoadingRecs(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [tasks.length, goals.length, habits.length]);

  // Calculations
  const activeTasks = tasks.filter((t) => t.status !== "completed");
  const completedTodayCount = tasks.filter((t) => t.status === "completed").length;
  const totalTasksToday = tasks.length;
  const taskCompletionRate = totalTasksToday > 0 ? Math.round((completedTodayCount / totalTasksToday) * 100) : 0;

  const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);

  // Chronological tasks
  const scheduledTasks = tasks
    .filter((t) => t.status !== "completed" && t.scheduledTime)
    .sort((a, b) => (a.scheduledTime || "").localeCompare(b.scheduledTime || ""));

  const isHabitCompletedToday = (habit: Habit) => {
    const todayStr = new Date().toISOString().split("T")[0];
    return habit.history.includes(todayStr);
  };

  const executeRecommendationAction = (rec: Recommendation) => {
    if (rec.actionType === "prioritize") {
      onPrioritize();
    } else if (rec.actionType === "habit") {
      onNavigateToTab("habits");
    } else if (rec.actionType === "schedule") {
      onNavigateToTab("tasks");
    } else if (rec.actionType === "breakdown") {
      onNavigateToTab("habits"); // Goals & habits tab
    }
  };

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* 1. Header greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-2xl relative overflow-hidden" id="dashboard-greeting-bar">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-indigo-600/10 blur-[80px] rounded-full"></div>
        <div>
          <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-wider rounded border border-indigo-500/30">Focus Workspace</span>
          <h2 className="text-2xl font-light text-zinc-100 tracking-tight mt-2">Today's Focus Deck</h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Proactive coaching, schedule blocks, & real-time timeline execution.</p>
        </div>
        <div className="flex items-center gap-2 z-10">
          <span className="text-xs font-medium text-zinc-300 bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          </span>
        </div>
      </div>

      {/* 2. Key Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="stats-bento-grid">
        <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
          <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-500/20">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-500">Task Progress</p>
            <h3 className="text-base font-semibold text-zinc-200 mt-0.5">{completedTodayCount} / {totalTasksToday} Done</h3>
            <div className="w-full h-1 bg-zinc-800 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${taskCompletionRate}%` }}></div>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Flame className="h-5 w-5 fill-amber-500/20" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-500">Habit Streaks</p>
            <h3 className="text-base font-semibold text-zinc-200 mt-0.5">{totalStreak} Days Combined</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">Keep daily streaks active!</p>
          </div>
        </div>

        <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-500">Goals In Sight</p>
            <h3 className="text-base font-semibold text-zinc-200 mt-0.5">{goals.filter(g => g.status === 'active').length} Active</h3>
            <button onClick={() => onNavigateToTab("habits")} className="text-[10px] text-indigo-400 font-medium hover:underline flex items-center gap-0.5 mt-1">
              Manage goals <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3. Proactive AI Recommendations Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800" id="recommendations-box">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
                <h3 className="font-medium text-zinc-200 text-sm">Proactive AI Recommendations</h3>
              </div>
              <button
                onClick={fetchRecommendations}
                disabled={loadingRecs}
                className="p-1.5 hover:bg-zinc-800/80 border border-zinc-800 rounded-lg text-zinc-400 disabled:opacity-50 cursor-pointer"
                title="Refresh Recommendations"
                id="refresh-recs-btn"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingRecs ? "animate-spin" : ""}`} />
              </button>
            </div>

            {loadingRecs ? (
              <div className="py-12 flex flex-col items-center justify-center text-zinc-500 gap-2">
                <RefreshCw className="h-5 w-5 animate-spin text-indigo-400" />
                <p className="text-xs">Scanning habits and workloads...</p>
              </div>
            ) : recommendations.length === 0 ? (
              <div className="py-8 text-center bg-zinc-950/40 rounded-xl border border-dashed border-zinc-800">
                <p className="text-xs text-zinc-400 font-medium">No alerts generated yet.</p>
                <p className="text-[10px] text-zinc-500 mt-1">Make sure you have active tasks, goals, or habits specified!</p>
              </div>
            ) : (
              <div className="space-y-3" id="recommendations-list">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-zinc-700 transition-all">
                    <div>
                      <h4 className="font-semibold text-zinc-200 text-xs flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5 text-amber-500" />
                        {rec.title}
                      </h4>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        {rec.message}
                      </p>
                    </div>

                    {rec.actionText && (
                      <button
                        onClick={() => executeRecommendationAction(rec)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-center transition-all"
                        id={`rec-btn-${rec.id}`}
                      >
                        {rec.actionText}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Chronological Agenda Schedule Timeline */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800" id="agenda-timeline-box">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-indigo-400" />
                <h3 className="font-medium text-zinc-200 text-sm">Smart Timeline</h3>
              </div>
              <button
                onClick={() => onNavigateToTab("tasks")}
                className="text-xs text-indigo-400 font-medium hover:underline cursor-pointer"
                id="view-all-tasks-btn"
              >
                Go to Planner
              </button>
            </div>

            {scheduledTasks.length === 0 ? (
              <div className="py-12 text-center bg-zinc-950/40 rounded-xl border border-dashed border-zinc-800 flex flex-col items-center justify-center gap-2">
                <Coffee className="h-6 w-6 text-zinc-500" />
                <p className="text-xs text-zinc-400 font-medium">Your day is open!</p>
                <p className="text-[10px] text-zinc-500 max-w-xs mt-1 leading-relaxed">
                  Use the "Smart Schedule" in Task Planner or ask the AI Coach to block time slot layouts chronologically.
                </p>
              </div>
            ) : (
              <div className="relative border-l border-zinc-800 ml-3.5 space-y-6 py-2" id="agenda-timeline-list">
                {scheduledTasks.map((task) => (
                  <div key={task.id} className="relative pl-6" id={`agenda-node-${task.id}`}>
                    <span className="absolute -left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-500 border-2 border-zinc-900 shadow-sm ring-4 ring-indigo-500/10"></span>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800 gap-2 hover:border-zinc-700 transition-all">
                      <div>
                        <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">
                          🕒 {task.scheduledTime}
                        </span>
                        <h4 className="font-semibold text-zinc-100 text-xs mt-0.5">{task.title}</h4>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{task.description}</p>
                      </div>

                      <button
                        onClick={() =>
                          onUpdateTask(task.id, { status: "completed" })
                        }
                        className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/60 text-zinc-300 font-medium text-[10px] rounded-lg shadow-sm transition-all cursor-pointer self-start sm:self-center"
                        id={`complete-timeline-task-${task.id}`}
                      >
                        Complete Task
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 5. Habits Quick Check Panel */}
        <div className="space-y-4">
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800" id="quick-habits-box">
            <h3 className="font-medium text-zinc-200 text-sm mb-4">Habit Tracker Check-in</h3>

            {habits.length === 0 ? (
              <div className="py-8 text-center text-zinc-500">
                <p className="text-xs">No active habits specified yet.</p>
                <button
                  onClick={() => onNavigateToTab("habits")}
                  className="text-[11px] text-indigo-400 font-medium hover:underline mt-2 cursor-pointer"
                  id="nav-to-habits-empty-btn"
                >
                  Create Habit Streak
                </button>
              </div>
            ) : (
              <div className="space-y-3" id="quick-habits-checklist">
                {habits.map((h) => {
                  const completed = isHabitCompletedToday(h);
                  return (
                    <div
                      key={h.id}
                      className={`p-3 bg-zinc-950 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        completed ? "border-emerald-500/20 bg-emerald-500/5" : "border-zinc-800"
                      }`}
                      id={`quick-habit-item-${h.id}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          onClick={() => onToggleHabitToday(h.id)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            completed
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                          }`}
                          id={`toggle-quick-habit-${h.id}`}
                        >
                          <CheckCircle className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                        <div className="min-w-0">
                          <h4 className={`text-xs font-semibold truncate ${completed ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
                            {h.name}
                          </h4>
                          <span className={`text-[9px] font-semibold uppercase ${completed ? "text-emerald-400" : "text-zinc-500"}`}>
                            Streak: {h.streak} days
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
