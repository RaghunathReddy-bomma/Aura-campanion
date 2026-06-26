import React, { useState } from "react";
import { Goal, Habit, Task } from "../types";
import { Target, Flame, Plus, Sparkles, Trash2, Check, RefreshCw, Calendar, Award } from "lucide-react";

interface HabitsAndGoalsProps {
  goals: Goal[];
  habits: Habit[];
  onAddGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
  onAddHabit: (habit: Habit) => void;
  onToggleHabitToday: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onGenerateTasksFromGoal: (goalId: string) => void;
  isGeneratingGoalTasks: string | null; // Goal ID being processed
}

export default function HabitsAndGoals({
  goals,
  habits,
  onAddGoal,
  onDeleteGoal,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
  onGenerateTasksFromGoal,
  isGeneratingGoalTasks,
}: HabitsAndGoalsProps) {
  // Goal state
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDesc, setGoalDesc] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCategory, setGoalCategory] = useState("Work");

  // Habit state
  const [habitName, setHabitName] = useState("");
  const [habitDesc, setHabitDesc] = useState("");
  const [habitFreq, setHabitFreq] = useState<'daily' | 'weekly'>("daily");
  const [habitCategory, setHabitCategory] = useState("Health");

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    const newGoal: Goal = {
      id: Math.random().toString(),
      title: goalTitle,
      description: goalDesc,
      targetDate: goalTarget || new Date(Date.now() + 30*24*60*60*1000).toISOString().split("T")[0],
      status: "active",
      progress: 0,
      tasksAssigned: [],
      category: goalCategory,
    };

    onAddGoal(newGoal);
    setGoalTitle("");
    setGoalDesc("");
    setGoalTarget("");
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;

    const newHabit: Habit = {
      id: Math.random().toString(),
      name: habitName,
      description: habitDesc,
      frequency: habitFreq,
      streak: 0,
      history: [],
      category: habitCategory,
    };

    onAddHabit(newHabit);
    setHabitName("");
    setHabitDesc("");
  };

  const isHabitCompletedToday = (habit: Habit) => {
    const todayStr = new Date().toISOString().split("T")[0];
    return habit.history.includes(todayStr);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8" id="goals-habits-container">
      {/* 1. GOAL TRACKING SECTION */}
      <div className="space-y-6">
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="font-medium text-zinc-200 text-sm">Long-Term Objectives</h3>
            </div>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-300 px-2.5 py-1 rounded-full font-semibold border border-indigo-500/20">
              {goals.length} Active
            </span>
          </div>

          {/* Goal creator */}
          <form onSubmit={handleCreateGoal} className="space-y-3 mb-6 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h4 className="text-xs font-semibold text-zinc-300">Define New Objective</h4>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Target objective..."
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                id="goal-title-input"
              />
              <input
                type="date"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
                id="goal-target-date"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={goalDesc}
                onChange={(e) => setGoalDesc(e.target.value)}
                placeholder="Short guiding description..."
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                id="goal-desc-input"
              />
              <select
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value)}
                className="w-full px-2 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
                id="goal-category-select"
              >
                <option value="Work" className="bg-zinc-950 text-zinc-300">Work</option>
                <option value="Learning" className="bg-zinc-950 text-zinc-300">Learning</option>
                <option value="Personal" className="bg-zinc-950 text-zinc-300">Personal</option>
                <option value="Health" className="bg-zinc-950 text-zinc-300">Health</option>
                <option value="Finance" className="bg-zinc-950 text-zinc-300">Finance</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
              id="submit-goal-btn"
            >
              <Plus className="h-4 w-4" /> Add Goal
            </button>
          </form>

          {/* Goal Lists */}
          <div className="space-y-4" id="goals-list-wrapper">
            {goals.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-4">No long-term objectives specified yet.</p>
            ) : (
              goals.map((g) => (
                <div key={g.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all shadow-sm space-y-3" id={`goal-card-${g.id}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] font-bold uppercase">
                        {g.category}
                      </span>
                      <h4 className="font-semibold text-zinc-200 text-sm mt-1">{g.title}</h4>
                      <p className="text-xs text-zinc-400">{g.description}</p>
                    </div>

                    <button
                      onClick={() => onDeleteGoal(g.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1.5 cursor-pointer"
                      id={`delete-goal-${g.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500 font-medium">
                      <span>Completion Progress</span>
                      <span>{g.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${g.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800/80">
                    <span className="text-[10px] text-zinc-500 font-medium flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Target: {g.targetDate}
                    </span>

                    <button
                      onClick={() => onGenerateTasksFromGoal(g.id)}
                      disabled={isGeneratingGoalTasks !== null}
                      className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 transition-all disabled:opacity-50 text-[10px] font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                      id={`goal-breakdown-btn-${g.id}`}
                    >
                      {isGeneratingGoalTasks === g.id ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" /> Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" /> AI Plan Action Items
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 2. HABIT TRACKING SECTION */}
      <div className="space-y-6">
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4.5 w-4.5 text-amber-500" />
              <h3 className="font-semibold text-zinc-200 text-sm">Habits & Daily Routines</h3>
            </div>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full font-semibold border border-amber-500/20">
              Streaks Live
            </span>
          </div>

          {/* Habit creator */}
          <form onSubmit={handleCreateHabit} className="space-y-3 mb-6 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
            <h4 className="text-xs font-semibold text-zinc-300">Add New Streak Builder</h4>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Drink 8 glasses of water..."
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/10"
                id="habit-name-input"
              />
              <select
                value={habitFreq}
                onChange={(e) => setHabitFreq(e.target.value as any)}
                className="w-full px-2 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
                id="habit-frequency"
              >
                <option value="daily" className="bg-zinc-950 text-zinc-300">Daily Habit</option>
                <option value="weekly" className="bg-zinc-950 text-zinc-300">Weekly Habit</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={habitDesc}
                onChange={(e) => setHabitDesc(e.target.value)}
                placeholder="Guiding tip or trigger..."
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 outline-none"
                id="habit-desc-input"
              />
              <select
                value={habitCategory}
                onChange={(e) => setHabitCategory(e.target.value)}
                className="w-full px-2 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
                id="habit-category-select"
              >
                <option value="Health" className="bg-zinc-950 text-zinc-300">Health</option>
                <option value="Work" className="bg-zinc-950 text-zinc-300">Work</option>
                <option value="Learning" className="bg-zinc-950 text-zinc-300">Learning</option>
                <option value="Finance" className="bg-zinc-950 text-zinc-300">Finance</option>
                <option value="Personal" className="bg-zinc-950 text-zinc-300">Personal</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
              id="submit-habit-btn"
            >
              <Plus className="h-4 w-4" /> Add Habit
            </button>
          </form>

          {/* Habits list */}
          <div className="space-y-4" id="habits-list-wrapper">
            {habits.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-4">No daily routines defined yet.</p>
            ) : (
              habits.map((h) => {
                const completedToday = isHabitCompletedToday(h);
                return (
                  <div
                    key={h.id}
                    className={`p-4 bg-zinc-950 border rounded-xl hover:border-zinc-700 transition-all shadow-sm flex items-center justify-between gap-4 ${
                      completedToday ? "border-emerald-500/20 bg-emerald-500/5" : "border-zinc-800"
                    }`}
                    id={`habit-card-${h.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onToggleHabitToday(h.id)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          completedToday
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-emerald-500 hover:text-emerald-400"
                        }`}
                        title="Mark habit completed today"
                        id={`toggle-habit-${h.id}`}
                      >
                        <Check className="h-4 w-4 stroke-[3]" />
                      </button>

                      <div>
                        <h4 className={`font-semibold text-sm ${completedToday ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
                          {h.name}
                        </h4>
                        <p className="text-xs text-zinc-400">{h.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-500/20">
                        <Flame className="h-4 w-4 fill-amber-500/10" />
                        <span>{h.streak} day{h.streak === 1 ? "" : "s"}</span>
                      </div>

                      <button
                        onClick={() => onDeleteHabit(h.id)}
                        className="text-zinc-500 hover:text-rose-400 p-1 cursor-pointer"
                        id={`delete-habit-${h.id}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
