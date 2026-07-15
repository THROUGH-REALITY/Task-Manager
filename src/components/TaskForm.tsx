import React, { useState, useEffect } from 'react';
import { Task, Priority, SubTask, DEFAULT_CATEGORIES } from '../types';
import { Plus, X, Calendar, Tag, AlertCircle, Sparkles, CheckSquare } from 'lucide-react';

interface TaskFormProps {
  onSave: (taskData: {
    title: string;
    description: string;
    priority: Priority;
    category: string;
    dueDate: string;
    subtasks: SubTask[];
  }) => void;
  initialTask?: Task | null;
  onCancel?: () => void;
}

export default function TaskForm({ onSave, initialTask, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  
  // Subtasks state for the form
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Sync state if initialTask changes (e.g., when editing mode is triggered)
  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setPriority(initialTask.priority);
      
      const isDefaultCat = DEFAULT_CATEGORIES.some((c) => c.name === initialTask.category);
      if (isDefaultCat) {
        setCategory(initialTask.category);
        setCustomCategory('');
      } else {
        setCategory('custom');
        setCustomCategory(initialTask.category);
      }
      
      setDueDate(initialTask.dueDate);
      setSubtasks(initialTask.subtasks || []);
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('仕事'); // default selected preset
      setCustomCategory('');
      setDueDate('');
      setSubtasks([]);
    }
  }, [initialTask]);

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    
    const newSub: SubTask = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(),
      title: newSubtaskTitle.trim(),
      completed: false,
    };
    
    setSubtasks((prev) => [...prev, newSub]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (subId: string) => {
    setSubtasks((prev) => prev.filter((sub) => sub.id !== subId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalCategory = category === 'custom' ? customCategory.trim() || 'その他' : category || 'その他';

    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      category: finalCategory,
      dueDate,
      subtasks,
    });

    // Reset if it was a create operation
    if (!initialTask) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('仕事');
      setCustomCategory('');
      setDueDate('');
      setSubtasks([]);
    }
  };

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100 mb-6 transition-all"
    >
      <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          {initialTask ? 'タスクを編集' : '新しいタスクを追加'}
        </h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Title Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            タスク名 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="何をしますか？"
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            詳細 / メモ
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="タスクの詳細、URL、参考メモなど..."
            rows={2}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
          />
        </div>

        {/* Priority Selector & Due Date Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> 優先度
            </label>
            <div className="flex gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
              {(['low', 'medium', 'high'] as const).map((p) => {
                const isActive = priority === p;
                let activeStyle = '';
                if (p === 'low') activeStyle = 'bg-slate-200 text-slate-800 shadow-xs';
                if (p === 'medium') activeStyle = 'bg-amber-100 text-amber-800 border-amber-200 shadow-xs';
                if (p === 'high') activeStyle = 'bg-rose-100 text-rose-800 border-rose-200 shadow-xs';
                
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize ${
                      isActive ? activeStyle : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {p === 'low' && '低'}
                    {p === 'medium' && '中'}
                    {p === 'high' && '高'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> 期限
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.0 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-mono"
            />
          </div>
        </div>

        {/* Category Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5" /> カテゴリ
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {DEFAULT_CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  setCategory(cat.name);
                  setCustomCategory('');
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  category === cat.name
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCategory('custom')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                category === 'custom'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              カスタム...
            </button>
          </div>
          {category === 'custom' && (
            <input
              type="text"
              required
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="新しいカテゴリ名を入力..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          )}
        </div>

        {/* Subtasks Section */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
            <CheckSquare className="w-3.5 h-3.5" /> サブタスク（任意）
          </label>
          
          {/* Subtask Input */}
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="サブタスクを追加..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask(e);
                }
              }}
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
            <button
              type="button"
              onClick={handleAddSubtask}
              className="px-3 py-2 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 rounded-xl text-xs font-semibold border border-slate-200 hover:border-indigo-200 transition-colors flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> 追加
            </button>
          </div>

          {/* Subtask List */}
          {subtasks.length > 0 && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-2.5 max-h-40 overflow-y-auto space-y-1.5">
              {subtasks.map((sub) => (
                <div key={sub.id} className="flex justify-between items-center bg-white p-1.5 px-2.5 rounded-lg border border-slate-100">
                  <span className="text-xs text-slate-600 font-medium truncate">{sub.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(sub.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Save / Actions Row */}
      <div className="flex justify-end gap-2.5 border-t border-slate-100 mt-5 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
          >
            キャンセル
          </button>
        )}
        <button
          type="submit"
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
        >
          {initialTask ? '変更を保存' : 'タスクを追加'}
        </button>
      </div>
    </form>
  );
}
