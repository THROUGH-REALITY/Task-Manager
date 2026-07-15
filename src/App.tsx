import React, { useState, useEffect, useMemo } from 'react';
import { Task, FilterOptions, SortOption, DEFAULT_CATEGORIES } from './types';
import TaskStats from './components/TaskStats';
import TaskFilters from './components/TaskFilters';
import TaskForm from './components/TaskForm';
import TaskCard from './components/TaskCard';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ListTodo, ClipboardList, CheckCircle2 } from 'lucide-react';

// Key for LocalStorage
const LOCAL_STORAGE_KEY = 'task_manager_app_tasks';

// Dynamically generate default tasks relative to the current date
const generateDefaultTasks = (): Task[] => {
  const today = new Date().toISOString().split('T')[0];
  
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrow = tomorrowObj.toISOString().split('T')[0];

  const futureObj = new Date();
  futureObj.setDate(futureObj.getDate() + 3);
  const futureDate = futureObj.toISOString().split('T')[0];

  return [
    {
      id: 'default-1',
      title: 'プロジェクトの企画書作成と見直し',
      description: '仕様書とロードマップを書き起こして、関係部署に共有。フィードバックをまとめて最終修正を行う。',
      priority: 'high',
      category: '仕事',
      dueDate: today,
      completed: false,
      subtasks: [
        { id: 'sub-1-1', title: '構成案・ドラフト作成', completed: true },
        { id: 'sub-1-2', title: '関係部署へ共有とフィードバック収集', completed: false },
        { id: 'sub-1-3', title: 'フィードバックの反映と最終確認', completed: false },
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'default-2',
      title: '英会話レッスンの復習（15分間）',
      description: '前回のレッスンで指摘された発音（RとLの違い）と、新しく学んだフレーズを復習し、ノートに書き出す。',
      priority: 'medium',
      category: '勉強',
      dueDate: tomorrow,
      completed: false,
      subtasks: [
        { id: 'sub-2-1', title: '新出フレーズの音読（10回ずつ）', completed: false },
        { id: 'sub-2-2', title: '指摘事項を復習ノートへ追記', completed: false },
      ],
      createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    },
    {
      id: 'default-3',
      title: '週末の食材・日用品の買い出し',
      description: 'スーパーにて1週間分の買い出しを行う。買い忘れ防止のためリストをチェック。',
      priority: 'low',
      category: '買い物',
      dueDate: futureDate,
      completed: false,
      subtasks: [],
      createdAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
    },
  ];
};

export default function App() {
  // 1. Initial State Load (from LocalStorage or defaults)
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse tasks from localStorage:', e);
    }
    return generateDefaultTasks();
  });

  // 2. Filter & Sort States
  const [filters, setFilters] = useState<FilterOptions>({
    status: 'all',
    priority: 'all',
    category: 'all',
    search: '',
  });

  const [sort, setSort] = useState<SortOption>({
    field: 'dueDate',
    order: 'asc',
  });

  // 3. UI Toggle States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // 4. Save tasks to localStorage on changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Extract all unique categories present in the active tasks
  const availableCategories = useMemo(() => {
    const cats = tasks.map((t) => t.category).filter(Boolean);
    return Array.from(new Set(cats));
  }, [tasks]);

  // 5. Save or Edit Task Callback
  const handleSaveTask = (taskData: {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    category: string;
    dueDate: string;
    subtasks: { id: string; title: string; completed: boolean }[];
  }) => {
    if (editingTask) {
      // Editing existing task
      setTasks((prevTasks) =>
        prevTasks.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                ...taskData,
                completedAt: t.completed ? t.completedAt : undefined, // maintain completed state
              }
            : t
        )
      );
      setEditingTask(null);
    } else {
      // Adding a new task
      const newTask: Task = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(),
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        category: taskData.category,
        dueDate: taskData.dueDate,
        completed: false,
        subtasks: taskData.subtasks,
        createdAt: new Date().toISOString(),
      };
      setTasks((prevTasks) => [newTask, ...prevTasks]);
    }
    setIsFormOpen(false);
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('このタスクを削除しますか？')) {
      setTasks((prevTasks) => prevTasks.filter((t) => t.id !== id));
      if (editingTask?.id === id) {
        setEditingTask(null);
      }
    }
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => {
        if (t.id === id) {
          const newCompleted = !t.completed;
          return {
            ...t,
            completed: newCompleted,
            completedAt: newCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map((sub) =>
            sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
          );
          return {
            ...t,
            subtasks: updatedSubtasks,
          };
        }
        return t;
      })
    );
  };

  const handleStartEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
    // Scroll smoothly to form
    const formElement = document.getElementById('task-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  // 6. Filtering and Sorting Logic
  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];

    // Apply Filter: Status
    if (filters.status === 'active') {
      result = result.filter((t) => !t.completed);
    } else if (filters.status === 'completed') {
      result = result.filter((t) => t.completed);
    }

    // Apply Filter: Priority
    if (filters.priority !== 'all') {
      result = result.filter((t) => t.priority === filters.priority);
    }

    // Apply Filter: Category
    if (filters.category !== 'all') {
      result = result.filter((t) => t.category === filters.category);
    }

    // Apply Filter: Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    // Apply Sorting
    result.sort((a, b) => {
      let comparison = 0;

      if (sort.field === 'dueDate') {
        // Handle tasks with empty due dates (push them to the end)
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else comparison = a.dueDate.localeCompare(b.dueDate);
      } else if (sort.field === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        comparison = priorityWeight[b.priority] - priorityWeight[a.priority];
      } else if (sort.field === 'title') {
        comparison = a.title.localeCompare(b.title, 'ja');
      } else {
        // createdAt
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return sort.order === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, filters, sort]);

  // Format today's date for display
  const formattedToday = useMemo(() => {
    const d = new Date();
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 (${days[d.getDay()]})`;
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Title Section */}
        <header id="app-header" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-2xl shadow-md shadow-indigo-100 flex items-center justify-center">
              <ListTodo className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">Task Manager</h1>
              <p className="text-xs text-slate-500 font-medium font-mono mt-0.5">{formattedToday}</p>
            </div>
          </div>

          <button
            id="add-task-trigger"
            type="button"
            onClick={() => {
              if (isFormOpen && !editingTask) {
                setIsFormOpen(false);
              } else {
                setEditingTask(null);
                setIsFormOpen(true);
              }
            }}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>新規タスクを追加</span>
          </button>
        </header>

        {/* Dashboard Statistics Overview */}
        <TaskStats tasks={tasks} />

        {/* Animation Wrapper for Create/Edit Form */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <TaskForm
                onSave={handleSaveTask}
                initialTask={editingTask}
                onCancel={handleCancelForm}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search, Tag and Priority Filters Bar */}
        <TaskFilters
          filters={filters}
          setFilters={setFilters}
          sort={sort}
          setSort={setSort}
          availableCategories={availableCategories}
        />

        {/* Task List Stage */}
        <div id="tasks-list-container" className="space-y-3.5">
          <div className="flex justify-between items-center px-1 mb-1">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5" />
              タスク一覧 ({filteredAndSortedTasks.length}件)
            </h2>
          </div>

          <AnimatePresence mode="popLayout">
            {filteredAndSortedTasks.length > 0 ? (
              filteredAndSortedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onEdit={handleStartEdit}
                  onToggleSubtask={handleToggleSubtask}
                />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl border border-slate-100 p-12 text-center flex flex-col items-center justify-center shadow-xs"
              >
                <div className="bg-slate-50 p-4 rounded-full mb-3 text-slate-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-semibold text-slate-700">タスクが見つかりません</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  条件に一致するタスクがないか、すべてのタスクが完了しています。新しいタスクを追加してみましょう！
                </p>
                {!isFormOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(null);
                      setIsFormOpen(true);
                    }}
                    className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-700 px-3.5 py-1.5 border border-indigo-200 hover:border-indigo-300 rounded-xl hover:bg-indigo-50/50 transition-all cursor-pointer"
                  >
                    最初のタスクを追加する
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
