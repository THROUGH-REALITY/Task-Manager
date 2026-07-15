/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: string;
  dueDate: string; // YYYY-MM-DD or empty string
  completed: boolean;
  subtasks: SubTask[];
  createdAt: string;
  completedAt?: string;
}

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export interface FilterOptions {
  status: TaskStatusFilter;
  priority: 'all' | Priority;
  category: string; // 'all' or specific category name
  search: string;
}

export type SortField = 'dueDate' | 'priority' | 'createdAt' | 'title';
export type SortOrder = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  order: SortOrder;
}

export const DEFAULT_CATEGORIES = [
  { name: '仕事', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { name: '個人', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { name: '買い物', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { name: '健康', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  { name: '勉強', color: 'bg-sky-50 text-sky-700 border-sky-200' },
];
