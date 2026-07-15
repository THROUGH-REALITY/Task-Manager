import React, { useState } from 'react';
import { Task, SubTask, DEFAULT_CATEGORIES } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, 
  Trash2, 
  Edit3, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  Clock,
  CheckSquare,
  Square
} from 'lucide-react';

interface TaskCardProps {
  key?: string;
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
}

export default function TaskCard({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
  onToggleSubtask,
}: TaskCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Get color for category pill
  const categoryColor = DEFAULT_CATEGORIES.find((c) => c.name === task.category)?.color || 
    'bg-slate-50 text-slate-700 border-slate-200';

  // Format and check due date status
  const getDueDateStatus = () => {
    if (!task.dueDate) return null;
    
    // Get date parts
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dueDateObj = new Date(task.dueDate);
    dueDateObj.setHours(0, 0, 0, 0);

    const diffTime = dueDateObj.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (task.completed) {
      return { label: task.dueDate, color: 'text-slate-400 border-slate-100', bg: 'bg-slate-50' };
    }

    if (diffDays < 0) {
      return { label: `期限超過 (${task.dueDate})`, color: 'text-rose-600 border-rose-200', bg: 'bg-rose-50 font-bold' };
    } else if (diffDays === 0) {
      return { label: `今日中 (${task.dueDate})`, color: 'text-amber-600 border-amber-200', bg: 'bg-amber-50 font-semibold' };
    } else if (diffDays === 1) {
      return { label: `明日 (${task.dueDate})`, color: 'text-indigo-600 border-indigo-200', bg: 'bg-indigo-50' };
    } else {
      return { label: task.dueDate, color: 'text-slate-600 border-slate-200', bg: 'bg-white' };
    }
  };

  const dueStatus = getDueDateStatus();

  // Subtask progress
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const hasSubtasks = totalSubtasks > 0;

  return (
    <motion.div
      id={`task-card-${task.id}`}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={`bg-white rounded-2xl border transition-all duration-200 shadow-xs ${
        task.completed 
          ? 'border-slate-100 bg-slate-50/50' 
          : 'border-slate-100 hover:border-slate-200 hover:shadow-md'
      }`}
    >
      <div className="p-4 sm:p-5">
        {/* Main Header / Status Check Row */}
        <div className="flex items-start gap-3">
          {/* Complete Checkbox */}
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              task.completed
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'border-slate-300 hover:border-indigo-500 bg-white'
            }`}
          >
            {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
          </button>

          {/* Task Info & Title */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {/* Category */}
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${categoryColor}`}>
                {task.category}
              </span>

              {/* Priority Badge */}
              {task.priority === 'high' && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  高優先度
                </span>
              )}
              {task.priority === 'medium' && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-100">
                  中
                </span>
              )}
              {task.priority === 'low' && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  低
                </span>
              )}
            </div>

            {/* Title & Memo preview */}
            <h4
              className={`text-sm sm:text-base font-semibold tracking-tight text-slate-800 break-words ${
                task.completed ? 'line-through text-slate-400 decoration-slate-300' : ''
              }`}
            >
              {task.title}
            </h4>

            {task.description && !isExpanded && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-1 truncate">
                {task.description}
              </p>
            )}

            {/* Subtask miniature indicator when collapsed */}
            {hasSubtasks && !isExpanded && (
              <div className="flex items-center gap-1 mt-1.5 text-[10px] font-medium text-slate-400">
                <CheckSquare className="w-3 h-3 text-slate-400" />
                <span>サブタスク: {completedSubtasks}/{totalSubtasks} 完了</span>
              </div>
            )}
          </div>

          {/* Actions Column */}
          <div className="flex items-center gap-1 shrink-0 ml-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
              title="編集"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              title="削除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Footer (Due Date, Expand Toggle) */}
        <div className="flex justify-between items-center mt-3.5 pt-3 border-t border-slate-50">
          {/* Due date and Overdue Alert */}
          <div className="flex items-center gap-2">
            {dueStatus ? (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono font-medium ${dueStatus.bg} ${dueStatus.color}`}>
                <Calendar className="w-3 h-3" />
                {dueStatus.label}
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 font-medium">期限なし</span>
            )}
          </div>

          {/* Details toggle button (only if has subtasks or description) */}
          {(task.description || hasSubtasks) ? (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5 px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <span>{isExpanded ? '詳細を閉じる' : '詳細・サブタスク'}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          ) : null}
        </div>
      </div>

      {/* Expanded details panel */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden border-t border-slate-100 bg-slate-50/50 rounded-b-2xl"
          >
            <div className="p-4 sm:p-5 space-y-4">
              {/* Description */}
              {task.description && (
                <div>
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    詳細 / メモ
                  </h5>
                  <p className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed">
                    {task.description}
                  </p>
                </div>
              )}

              {/* Subtasks */}
              {hasSubtasks && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      サブタスク ({completedSubtasks}/{totalSubtasks})
                    </h5>
                    {/* Progress bar */}
                    <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300" 
                        style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {task.subtasks.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onToggleSubtask(task.id, sub.id)}
                        className="w-full flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 text-left transition-all group"
                      >
                        <span className="shrink-0 text-slate-400 group-hover:text-slate-600 transition-colors">
                          {sub.completed ? (
                            <CheckSquare className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300 hover:text-indigo-500" />
                          )}
                        </span>
                        <span
                          className={`text-xs font-medium text-slate-700 truncate ${
                            sub.completed ? 'line-through text-slate-400' : ''
                          }`}
                        >
                          {sub.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
