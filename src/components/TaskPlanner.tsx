import React, { useState } from "react";
import { Task } from "../types";
import { ListTodo, Plus, Trash2, CheckCircle2, Circle, Clock, Tag, Sparkles, Filter, ChevronDown, Check } from "lucide-react";

interface TaskPlannerProps {
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onPrioritizeAll: (energy: string, hours: number) => void;
  isPrioritizing: boolean;
}

export default function TaskPlanner({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onPrioritizeAll,
  isPrioritizing,
}: TaskPlannerProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<'work' | 'personal' | 'health' | 'finance' | 'learning'>("work");
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>("medium");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [estimatedTime, setEstimatedTime] = useState(30);
  const [tagInput, setTagInput] = useState("");
  
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [search, setSearch] = useState("");

  const [energyLevel, setEnergyLevel] = useState("Medium");
  const [focusHours, setFocusHours] = useState(6);
  const [showAIModal, setShowAIModal] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newTask: Task = {
      id: Math.random().toString(),
      title,
      description,
      category,
      priority,
      dueDate,
      status: "todo",
      estimatedTime,
      subtasks: [],
      tags,
    };

    onAddTask(newTask);
    setTitle("");
    setDescription("");
    setTagInput("");
  };

  const addSubtask = (taskId: string, subTitle: string) => {
    if (!subTitle.trim()) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newSubtask = {
      id: Math.random().toString(),
      title: subTitle,
      completed: false,
    };

    onUpdateTask(taskId, {
      subtasks: [...task.subtasks, newSubtask],
    });
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    onUpdateTask(taskId, {
      subtasks: updatedSubtasks,
    });
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesCategory = filterCategory === "all" || t.category === filterCategory;
    const matchesPriority = filterPriority === "all" || t.priority === filterPriority;
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesPriority && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="task-planner-container">
      {/* Task Creation & AI Optimize Card */}
      <div className="lg:col-span-1 space-y-6">
        {/* Quick Add Form */}
        <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800 shadow-sm" id="quick-add-task-form">
          <div className="flex items-center gap-2 mb-4">
            <ListTodo className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="font-medium text-zinc-200 text-sm">Add New Action Item</h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Task Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Write clear action item..."
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                id="task-title-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What details will help complete this?"
                rows={2}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none resize-none transition-all"
                id="task-desc-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none cursor-pointer"
                  id="task-category-select"
                >
                  <option value="work" className="bg-zinc-950 text-zinc-300">Work</option>
                  <option value="personal" className="bg-zinc-950 text-zinc-300">Personal</option>
                  <option value="health" className="bg-zinc-950 text-zinc-300">Health</option>
                  <option value="finance" className="bg-zinc-950 text-zinc-300">Finance</option>
                  <option value="learning" className="bg-zinc-950 text-zinc-300">Learning</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Urgency</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none font-medium cursor-pointer"
                  id="task-priority-select"
                >
                  <option value="low" className="bg-zinc-950 text-zinc-300">Low</option>
                  <option value="medium" className="bg-zinc-950 text-zinc-300">Medium</option>
                  <option value="high" className="bg-zinc-950 text-zinc-300">High</option>
                  <option value="critical" className="bg-zinc-950 text-zinc-300">🔥 Critical</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none cursor-pointer"
                  id="task-due-date"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Duration (mins)</label>
                <input
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={estimatedTime}
                  onChange={(e) => setEstimatedTime(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 outline-none"
                  id="task-duration"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="research, report, quick"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                id="task-tags-input"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-indigo-600/10 mt-2 cursor-pointer"
              id="submit-task-btn"
            >
              <Plus className="h-4 w-4" /> Add Task
            </button>
          </form>
        </div>

        {/* AI Auto Scheduler Tool */}
        <div className="bg-gradient-to-br from-zinc-900 via-[#12121A] to-black p-5 rounded-2xl text-white border border-zinc-800 shadow-md relative overflow-hidden" id="ai-smart-planner-card">
          <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl"></div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
            <h3 className="font-semibold text-sm text-zinc-100">AI Daily Prioritization</h3>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed mb-4">
            Let Gemini organize, sequence, and block time for your work today based on your focus energy.
          </p>

          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-[10px] text-zinc-400 font-medium mb-1">Focus Energy Today</label>
              <select
                value={energyLevel}
                onChange={(e) => setEnergyLevel(e.target.value)}
                className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs outline-none text-zinc-300 cursor-pointer"
                id="energy-level-select"
              >
                <option value="High Focus (Ready for complex work)" className="bg-zinc-950 text-zinc-300">High Focus</option>
                <option value="Medium (Standard workload)" className="bg-zinc-950 text-zinc-300">Medium</option>
                <option value="Low (Best for routine tasks)" className="bg-zinc-950 text-zinc-300">Low Focus</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 font-medium mb-1">Available Focus Hours</label>
              <input
                type="number"
                min={1}
                max={16}
                value={focusHours}
                onChange={(e) => setFocusHours(Number(e.target.value))}
                className="w-full px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs outline-none text-zinc-300"
                id="focus-hours-input"
              />
            </div>
          </div>

          <button
            onClick={() => onPrioritizeAll(energyLevel, focusHours)}
            disabled={isPrioritizing || tasks.filter((t) => t.status !== "completed").length === 0}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800/80 disabled:text-zinc-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
            id="run-ai-schedule-btn"
          >
            {isPrioritizing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Scheduling your day...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Smart Schedule ({tasks.filter((t) => t.status !== "completed").length} active)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Task List Section */}
      <div className="lg:col-span-2 space-y-4">
        {/* Filter controls */}
        <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800 flex flex-wrap items-center justify-between gap-3 shadow-sm" id="task-filter-bar">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-zinc-500" />
            <span className="text-xs font-medium text-zinc-400">Filters</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search actions..."
              className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-zinc-700 transition-all"
              id="task-search"
            />

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
              id="filter-category"
            >
              <option value="all">All Categories</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="health">Health</option>
              <option value="finance">Finance</option>
              <option value="learning">Learning</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-zinc-300 outline-none cursor-pointer"
              id="filter-priority"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Task Cards */}
        <div className="space-y-3" id="task-cards-list">
          {filteredTasks.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-800">
              <p className="text-sm text-zinc-400 font-medium">No actions match your selection.</p>
              <p className="text-xs text-zinc-500 mt-1">Get started by creating a task or asking the AI companion!</p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const priorityColors = {
                low: "bg-zinc-800/40 text-zinc-400 border-zinc-700/50",
                medium: "bg-zinc-800 text-zinc-300 border-zinc-700",
                high: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                critical: "bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse",
              };

              return (
                <div
                  key={task.id}
                  className={`p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all shadow-sm flex flex-col gap-3 ${
                    task.status === "completed" ? "opacity-40 bg-zinc-950/20" : ""
                  }`}
                  id={`task-card-${task.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() =>
                          onUpdateTask(task.id, {
                            status: task.status === "completed" ? "todo" : "completed",
                          })
                        }
                        className="mt-0.5 text-zinc-500 hover:text-indigo-400 transition-colors cursor-pointer"
                        id={`toggle-task-${task.id}`}
                      >
                        {task.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 fill-emerald-500/10" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <div>
                        <h4
                          className={`text-sm font-semibold text-zinc-200 ${
                            task.status === "completed" ? "line-through text-zinc-500" : ""
                          }`}
                        >
                          {task.title}
                        </h4>
                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                          {task.description}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer"
                      id={`delete-task-${task.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Subtasks tracking */}
                  {task.subtasks.length > 0 && (
                    <div className="pl-8 space-y-2 border-l border-zinc-800 ml-2.5 my-1" id={`subtasks-section-${task.id}`}>
                      {task.subtasks.map((st) => (
                        <div key={st.id} className="flex items-center gap-2 text-xs">
                          <button
                            onClick={() => toggleSubtask(task.id, st.id)}
                            className="text-zinc-500 hover:text-indigo-400 cursor-pointer"
                            id={`toggle-subtask-${st.id}`}
                          >
                            {st.completed ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                          <span className={st.completed ? "line-through text-zinc-500" : "text-zinc-300"}>
                            {st.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add subtask mini input */}
                  {task.status !== "completed" && (
                    <div className="pl-8 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Add subtask step..."
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            addSubtask(task.id, (e.target as HTMLInputElement).value);
                            (e.target as HTMLInputElement).value = "";
                          }
                        }}
                        className="bg-zinc-950 text-[11px] text-zinc-200 px-2.5 py-1 border border-zinc-800 rounded-lg outline-none w-full max-w-xs focus:bg-zinc-900 focus:border-indigo-500 transition-all placeholder-zinc-600"
                        id={`subtask-input-${task.id}`}
                      />
                    </div>
                  )}

                  {/* Metadata labels */}
                  <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-zinc-800/80">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                        priorityColors[task.priority]
                      }`}
                    >
                      {task.priority}
                    </span>

                    <span className="px-2 py-0.5 rounded-full bg-zinc-850 text-zinc-400 border border-zinc-800 text-[10px] font-medium capitalize">
                      {task.category}
                    </span>

                    <span className="text-[10px] text-zinc-500 font-medium flex items-center gap-1 ml-auto">
                      <Clock className="h-3 w-3" /> {task.estimatedTime}m
                    </span>

                    {task.scheduledTime && (
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-semibold flex items-center gap-1 shadow-sm">
                        <Sparkles className="h-3 w-3 text-indigo-400" /> Scheduled: {task.scheduledTime}
                      </span>
                    )}

                    <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                      Due: {task.dueDate}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// Inline Spinner helper
function RefreshCw(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M16 3h5v5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 21H3v-5" />
    </svg>
  );
}
