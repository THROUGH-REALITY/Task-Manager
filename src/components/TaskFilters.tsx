import React from 'react';
import { FilterOptions, SortOption, SortField, SortOrder, Priority, DEFAULT_CATEGORIES } from '../types';
import { Search, Filter, ArrowUpDown, Tag, AlertCircle } from 'lucide-react';

interface TaskFiltersProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  sort: SortOption;
  setSort: React.Dispatch<React.SetStateAction<SortOption>>;
  availableCategories: string[];
}

export default function TaskFilters({
  filters,
  setFilters,
  sort,
  setSort,
  availableCategories,
}: TaskFiltersProps) {
  // Combine default categories with any custom ones
  const allCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES.map((c) => c.name), ...availableCategories])
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
  };

  const handleStatusChange = (status: 'all' | 'active' | 'completed') => {
    setFilters((prev) => ({ ...prev, status }));
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters((prev) => ({
      ...prev,
      priority: e.target.value as 'all' | Priority,
    }));
  };

  const handleCategoryChange = (category: string) => {
    setFilters((prev) => ({ ...prev, category }));
  };

  const handleSortFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSort((prev) => ({ ...prev, field: e.target.value as SortField }));
  };

  const toggleSortOrder = () => {
    setSort((prev) => ({
      ...prev,
      order: prev.order === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div id="task-filters-section" className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 mb-6 flex flex-col gap-4">
      {/* Search and Status Filter Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        {/* Search */}
        <div className="relative lg:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
          <input
            type="text"
            placeholder="タスク名、メモ、タグで検索..."
            value={filters.search}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all duration-200"
          />
        </div>

        {/* Status Toggle Button Group */}
        <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200 lg:col-span-7 justify-between h-[46px] items-center">
          {(['all', 'active', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => handleStatusChange(status)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                filters.status === status
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {status === 'all' && 'すべて'}
              {status === 'active' && '未完了'}
              {status === 'completed' && '完了'}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters and Sorting */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 border-t border-slate-100 pt-4 items-center">
        {/* Priority Filter */}
        <div className="md:col-span-4 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs font-medium text-slate-500 shrink-0">優先度:</span>
          <select
            value={filters.priority}
            onChange={handlePriorityChange}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">すべて</option>
            <option value="high">高 (High)</option>
            <option value="medium">中 (Medium)</option>
            <option value="low">低 (Low)</option>
          </select>
        </div>

        {/* Sort Controls */}
        <div className="md:col-span-8 flex items-center justify-end gap-2 w-full">
          <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs font-medium text-slate-500 shrink-0">並び替え:</span>
          <select
            value={sort.field}
            onChange={handleSortFieldChange}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="createdAt">作成日時</option>
            <option value="dueDate">期日</option>
            <option value="priority">優先度</option>
            <option value="title">タイトル</option>
          </select>
          <button
            type="button"
            onClick={toggleSortOrder}
            className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 font-mono text-xs font-medium min-w-[70px] text-center"
          >
            {sort.order === 'asc' ? '昇順 ▲' : '降順 ▼'}
          </button>
        </div>
      </div>

      {/* Category Horizontal Filter Pill List */}
      <div className="border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-xs font-medium text-slate-500 shrink-0 mr-1">カテゴリ:</span>
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium border shrink-0 transition-all ${
              filters.category === 'all'
                ? 'bg-slate-950 text-white border-slate-950'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            すべて
          </button>
          {allCategories.map((cat) => {
            const isSelected = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium border shrink-0 transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
