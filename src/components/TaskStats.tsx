import { Task } from '../types';
import { CheckCircle, Clock, AlertTriangle, BarChart2 } from 'lucide-react';

interface TaskStatsProps {
  tasks: Task[];
}

export default function TaskStats({ tasks }: TaskStatsProps) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const highPriorityPending = tasks.filter((t) => !t.completed && t.priority === 'high').length;
  
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Progress Card */}
      <div id="stat-progress-card" className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">進捗状況</span>
          <BarChart2 className="w-5 h-5 text-indigo-500" />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{completionRate}%</span>
            <span className="text-xs text-slate-400">完了率</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pending Tasks */}
      <div id="stat-pending-card" className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">未完了タスク</span>
          <Clock className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{pending}</span>
            <span className="text-xs text-slate-400">件のタスク</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 font-medium">
            {pending > 0 ? '一歩ずつ進めましょう！' : 'すべてのタスクが完了しました！ 🎉'}
          </p>
        </div>
      </div>

      {/* Completed Tasks */}
      <div id="stat-completed-card" className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">完了タスク</span>
          <CheckCircle className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">{completed}</span>
            <span className="text-xs text-slate-400">/ {total} 件</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 font-medium">
            {total > 0 ? `${completed}件のタスクをクリア` : '新しいタスクを追加してください'}
          </p>
        </div>
      </div>

      {/* High Priority Warning */}
      <div id="stat-urgent-card" className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">優先度：高（未完了）</span>
          <AlertTriangle className="w-5 h-5 text-rose-500" />
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-rose-600">{highPriorityPending}</span>
            <span className="text-xs text-rose-400">件</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 font-medium">
            {highPriorityPending > 0 ? '早めの対応がおすすめです' : '期限が迫った重要タスクはありません'}
          </p>
        </div>
      </div>
    </div>
  );
}
