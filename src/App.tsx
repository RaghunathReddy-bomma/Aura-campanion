import React, { useState, useEffect } from "react";
import { Task, Goal, Habit } from "./types";
import Dashboard from "./components/Dashboard";
import TaskPlanner from "./components/TaskPlanner";
import HabitsAndGoals from "./components/HabitsAndGoals";
import AICoach from "./components/AICoach";
import CalendarView from "./components/CalendarView";
import { Bot, CheckSquare, Calendar as CalIcon, Flame, LayoutDashboard, Brain, AlertCircle, RefreshCw, X } from "lucide-react";

// Default starter data to provide immediate value on first run
const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Draft system architecture deck",
    description: "Design diagrams detailing client-to-server endpoints and local cache stores.",
    category: "work",
    priority: "high",
    dueDate: new Date().toISOString().split("T")[0],
    status: "todo",
    estimatedTime: 90,
    subtasks: [
      { id: "sub-1", title: "Map user auth flow", completed: true },
      { id: "sub-2", title: "Draw Firestore schema diagram", completed: false }
    ],
    tags: ["design", "architecture"]
  },
  {
    id: "task-2",
    title: "Complete stretching routine",
    description: "Perform 15 minutes of dynamic hamstring and neck stretches to relief posture fatigue.",
    category: "health",
    priority: "low",
    dueDate: new Date().toISOString().split("T")[0],
    status: "todo",
    estimatedTime: 15,
    subtasks: [],
    tags: ["wellness", "mobility"]
  },
  {
    id: "task-3",
    title: "Refactor API error handling",
    description: "Intercept bad backend responses globally and surface clean toast alerts.",
    category: "work",
    priority: "medium",
    dueDate: new Date(Date.now() + 24*60*60*1000).toISOString().split("T")[0],
    status: "todo",
    estimatedTime: 45,
    subtasks: [],
    tags: ["development"]
  }
];

const DEFAULT_GOALS: Goal[] = [
  {
    id: "goal-1",
    title: "Launch v1.0 Production Platform",
    description: "Publish all core system repositories, seed cloud resources, and configure static DNS mappings.",
    targetDate: new Date(Date.now() + 15*24*60*60*1000).toISOString().split("T")[0],
    status: "active",
    progress: 35,
    tasksAssigned: ["task-1"],
    category: "Work"
  }
];

const DEFAULT_HABITS: Habit[] = [
  {
    id: "habit-1",
    name: "Stay Hydrated (8 Glasses)",
    description: "Drink at least 2.5L water spaced throughout focusing periods.",
    frequency: "daily",
    streak: 4,
    history: [
      new Date(Date.now() - 24*60*60*1000).toISOString().split("T")[0],
      new Date(Date.now() - 48*60*60*1000).toISOString().split("T")[0]
    ],
    category: "Health"
  },
  {
    id: "habit-2",
    name: "Read 10 Pages of Non-Fiction",
    description: "Expand system mindset or professional management skills daily.",
    frequency: "daily",
    streak: 8,
    history: [
      new Date(Date.now() - 24*60*60*1000).toISOString().split("T")[0],
      new Date(Date.now() - 48*60*60*1000).toISOString().split("T")[0],
      new Date(Date.now() - 72*60*60*1000).toISOString().split("T")[0]
    ],
    category: "Learning"
  }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Loading/Operation states
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isGeneratingGoalTasks, setIsGeneratingGoalTasks] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    const storedTasks = localStorage.getItem("aura_companion_tasks");
    const storedGoals = localStorage.getItem("aura_companion_goals");
    const storedHabits = localStorage.getItem("aura_companion_habits");

    if (storedTasks) setTasks(JSON.parse(storedTasks));
    else setTasks(DEFAULT_TASKS);

    if (storedGoals) setGoals(JSON.parse(storedGoals));
    else setGoals(DEFAULT_GOALS);

    if (storedHabits) setHabits(JSON.parse(storedHabits));
    else setHabits(DEFAULT_HABITS);
  }, []);

  // Save changes helper
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem("aura_companion_tasks", JSON.stringify(newTasks));
  };

  const saveGoals = (newGoals: Goal[]) => {
    setGoals(newGoals);
    localStorage.setItem("aura_companion_goals", JSON.stringify(newGoals));
  };

  const saveHabits = (newHabits: Habit[]) => {
    setHabits(newHabits);
    localStorage.setItem("aura_companion_habits", JSON.stringify(newHabits));
  };

  // Task events
  const handleAddTask = (task: Task) => {
    saveTasks([task, ...tasks]);
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, ...updates } : t));
    saveTasks(updated);
    recalculateGoalProgress(updated, goals);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
    recalculateGoalProgress(updated, goals);
  };

  // Habit events
  const handleAddHabit = (habit: Habit) => {
    saveHabits([habit, ...habits]);
  };

  const handleToggleHabitToday = (id: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const updated = habits.map((h) => {
      if (h.id !== id) return h;
      
      const completedToday = h.history.includes(todayStr);
      let newHistory = [...h.history];
      let newStreak = h.streak;

      if (completedToday) {
        // Uncheck
        newHistory = newHistory.filter((d) => d !== todayStr);
        newStreak = Math.max(0, newStreak - 1);
      } else {
        // Check
        newHistory.push(todayStr);
        newStreak += 1;
      }

      return {
        ...h,
        history: newHistory,
        streak: newStreak,
      };
    });
    saveHabits(updated);
  };

  const handleDeleteHabit = (id: string) => {
    saveHabits(habits.filter((h) => h.id !== id));
  };

  // Goal events
  const handleAddGoal = (goal: Goal) => {
    saveGoals([goal, ...goals]);
  };

  const handleDeleteGoal = (id: string) => {
    saveGoals(goals.filter((g) => g.id !== id));
  };

  // AI Trigger: Intelligent Task Prioritization
  const handlePrioritizeAll = async (energy: string, hours: number) => {
    setIsPrioritizing(true);
    setApiError(null);
    try {
      const activeTasksOnly = tasks.filter((t) => t.status !== "completed");
      const response = await fetch("/api/ai/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: activeTasksOnly,
          energyLevel: energy,
          availableHours: hours,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not schedule tasks. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.");
      }

      const data = await response.json();
      
      // Update our existing tasks with AI-generated properties
      const updatedTasks = tasks.map((t) => {
        const found = data.prioritizedTasks.find((pt: any) => pt.id === t.id);
        if (found) {
          return {
            ...t,
            priority: found.priority,
            scheduledTime: found.scheduledTime,
          };
        }
        return t;
      });

      saveTasks(updatedTasks);
      setActiveTab("dashboard"); // Go to dashboard to view the chronological agenda list!
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Failed to reach AI prioritizing engine.");
    } finally {
      setIsPrioritizing(false);
    }
  };

  // AI Trigger: Autonomous Task Planning (Goal Breakdown)
  const handleGenerateTasksFromGoal = async (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    setIsGeneratingGoalTasks(goalId);
    setApiError(null);

    try {
      const response = await fetch("/api/ai/plan-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalTitle: goal.title,
          goalDescription: goal.description,
          targetDate: goal.targetDate,
          category: goal.category.toLowerCase(),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not breakdown objective. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.");
      }

      const data = await response.json();
      
      const newTasks: Task[] = data.tasks.map((t: any) => ({
        id: Math.random().toString(),
        title: t.title,
        description: t.description,
        category: t.category,
        priority: t.priority,
        dueDate: goal.targetDate,
        status: "todo",
        estimatedTime: t.estimatedTime,
        subtasks: t.subtasks || [],
        tags: [...(t.tags || []), "ai-planned"],
        autoPlanned: true,
      }));

      // Map task IDs back to the goal
      const taskIds = newTasks.map((nt) => nt.id);
      const updatedGoals = goals.map((g) =>
        g.id === goalId ? { ...g, tasksAssigned: [...g.tasksAssigned, ...taskIds] } : g
      );

      saveTasks([...newTasks, ...tasks]);
      saveGoals(updatedGoals);
      
      // Instantly recalculate goals progress
      recalculateGoalProgress([...newTasks, ...tasks], updatedGoals);
      setActiveTab("tasks"); // Switch to tasks planner view to let them view the custom scheduled action steps!
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Goal breakdown failed.");
    } finally {
      setIsGeneratingGoalTasks(null);
    }
  };

  // Helper to dynamically calculate Goal Progress based on linked tasks status
  const recalculateGoalProgress = (allTasks: Task[], currentGoals: Goal[]) => {
    const updatedGoals = currentGoals.map((g) => {
      if (g.tasksAssigned.length === 0) return g;

      const linkedTasks = allTasks.filter((t) => g.tasksAssigned.includes(t.id));
      if (linkedTasks.length === 0) return g;

      const completed = linkedTasks.filter((t) => t.status === "completed").length;
      const progressPercent = Math.round((completed / linkedTasks.length) * 100);

      return {
        ...g,
        progress: progressPercent,
        status: progressPercent === 100 ? ("achieved" as const) : ("active" as const),
      };
    });
    saveGoals(updatedGoals);
  };

  return (
    <div className="flex h-screen bg-[#09090B] text-zinc-100 overflow-hidden font-sans" id="main-app-viewport">
      {/* 1. Left Side Navigation Rail */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0C0C0E] text-zinc-300 border-r border-zinc-800" id="side-nav-rail">
        {/* Brand */}
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-600/10">
            <Brain className="h-5 w-5 stroke-[2]" />
          </div>
          <div>
            <h1 className="font-semibold text-white text-sm tracking-tight">Aura Companion</h1>
            <p className="text-[10px] text-zinc-500">AI Agent: Active</p>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 p-4 space-y-1.5" id="navigation-links">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200"
            }`}
            id="tab-btn-dashboard"
          >
            <LayoutDashboard className="h-4.5 w-4.5" />
            <span>Dashboard Deck</span>
          </button>

          <button
            onClick={() => setActiveTab("tasks")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "tasks"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200"
            }`}
            id="tab-btn-tasks"
          >
            <CheckSquare className="h-4.5 w-4.5" />
            <span>Task Planner</span>
          </button>

          <button
            onClick={() => setActiveTab("habits")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "habits"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200"
            }`}
            id="tab-btn-habits"
          >
            <Flame className="h-4.5 w-4.5" />
            <span>Streaks & Goals</span>
          </button>

          <button
            onClick={() => setActiveTab("coach")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "coach"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 animate-pulse"
                : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200"
            }`}
            id="tab-btn-coach"
          >
            <Bot className="h-4.5 w-4.5" />
            <span>AI Voice Coach</span>
          </button>

          <button
            onClick={() => setActiveTab("calendar")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "calendar"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200"
            }`}
            id="tab-btn-calendar"
          >
            <CalIcon className="h-4.5 w-4.5" />
            <span>Calendar Planner</span>
          </button>
        </nav>

        {/* API Warning footer if offline / key warning */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/40 text-[10px] text-zinc-500">
          <p className="font-semibold text-zinc-400">Secrets Configuration</p>
          <p className="mt-1 leading-relaxed">Ensure your <span className="font-mono text-indigo-400 font-semibold">GEMINI_API_KEY</span> is active in secrets.</p>
        </div>
      </aside>

      {/* 2. Main Content Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#09090B]" id="workspace-content-frame">
        {/* Mobile Header */}
        <header className="flex md:hidden bg-[#0C0C0E] text-white p-4 items-center justify-between border-b border-zinc-800" id="mobile-viewport-header">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-indigo-400" />
            <span className="font-semibold text-sm tracking-tight">Aura Companion</span>
          </div>

          <div className="flex items-center gap-1.5" id="mobile-nav-buttons">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`p-2 rounded-lg text-xs ${activeTab === "dashboard" ? "bg-indigo-600 text-white" : "text-zinc-400"}`}
              title="Dashboard"
            >
              <LayoutDashboard className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveTab("tasks")}
              className={`p-2 rounded-lg text-xs ${activeTab === "tasks" ? "bg-indigo-600 text-white" : "text-zinc-400"}`}
              title="Tasks"
            >
              <CheckSquare className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveTab("habits")}
              className={`p-2 rounded-lg text-xs ${activeTab === "habits" ? "bg-indigo-600 text-white" : "text-zinc-400"}`}
              title="Streaks"
            >
              <Flame className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveTab("coach")}
              className={`p-2 rounded-lg text-xs ${activeTab === "coach" ? "bg-indigo-600 text-white" : "text-zinc-400"}`}
              title="Coach"
            >
              <Bot className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveTab("calendar")}
              className={`p-2 rounded-lg text-xs ${activeTab === "calendar" ? "bg-indigo-600 text-white" : "text-zinc-400"}`}
              title="Calendar"
            >
              <CalIcon className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Global Warning / Toast bar for API Errors */}
        {apiError && (
          <div className="bg-rose-950/20 border-b border-rose-800/50 text-rose-300 text-xs px-6 py-3 flex items-center justify-between gap-3 shadow-sm" id="api-error-alert">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              onClick={() => setApiError(null)}
              className="text-rose-400 hover:text-rose-200 p-0.5"
              id="close-error-btn"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

        {/* Primary Tab Outlet */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto" id="tab-viewport-outlet">
          {activeTab === "dashboard" && (
            <Dashboard
              tasks={tasks}
              goals={goals}
              habits={habits}
              onUpdateTask={handleUpdateTask}
              onToggleHabitToday={handleToggleHabitToday}
              onPrioritize={() => handlePrioritizeAll("Medium", 6)}
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "tasks" && (
            <TaskPlanner
              tasks={tasks}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onPrioritizeAll={handlePrioritizeAll}
              isPrioritizing={isPrioritizing}
            />
          )}

          {activeTab === "habits" && (
            <HabitsAndGoals
              goals={goals}
              habits={habits}
              onAddGoal={handleAddGoal}
              onDeleteGoal={handleDeleteGoal}
              onAddHabit={handleAddHabit}
              onToggleHabitToday={handleToggleHabitToday}
              onDeleteHabit={handleDeleteHabit}
              onGenerateTasksFromGoal={handleGenerateTasksFromGoal}
              isGeneratingGoalTasks={isGeneratingGoalTasks}
            />
          )}

          {activeTab === "coach" && (
            <AICoach
              tasks={tasks}
              goals={goals}
              habits={habits}
              onAddTask={(task) => {
                const newTask: Task = {
                  id: Math.random().toString(),
                  title: task.title || "New AI Task",
                  description: task.description || "",
                  category: task.category || "work",
                  priority: task.priority || "medium",
                  dueDate: task.dueDate || new Date().toISOString().split("T")[0],
                  status: "todo",
                  estimatedTime: task.estimatedTime || 30,
                  subtasks: task.subtasks || [],
                  tags: task.tags || ["coach-planned"],
                };
                handleAddTask(newTask);
              }}
              onAddGoal={(goal) => {
                const newGoal: Goal = {
                  id: Math.random().toString(),
                  title: goal.title || "New AI Objective",
                  description: goal.description || "",
                  targetDate: goal.targetDate || new Date(Date.now() + 30*24*60*60*1000).toISOString().split("T")[0],
                  status: "active",
                  progress: 0,
                  tasksAssigned: [],
                  category: goal.category || "General",
                };
                handleAddGoal(newGoal);
              }}
              onPrioritize={() => handlePrioritizeAll("Medium Focus", 6)}
            />
          )}

          {activeTab === "calendar" && (
            <CalendarView tasks={tasks} onUpdateTask={handleUpdateTask} />
          )}
        </main>
      </div>
    </div>
  );
}
