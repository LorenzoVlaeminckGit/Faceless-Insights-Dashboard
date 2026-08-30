import { Plus, Download, Sun, Moon, Scale, Sparkles, LayoutDashboard, Kanban, Calculator } from 'lucide-react';
import { cn } from '../lib/utils';

export type DashboardView = 'portfolio' | 'pipeline' | 'calculator';

interface DashboardHeaderProps {
  currentView: DashboardView;
  onViewChange: (view: DashboardView) => void;
  onAdd: () => void;
  onImport: () => void;
  onOpenCompare: () => void;
  onOpenAIStudio: () => void;
  compareCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export function DashboardHeader({ 
  currentView, 
  onViewChange, 
  onAdd, 
  onImport, 
  onOpenCompare,
  onOpenAIStudio,
  compareCount,
  isDarkMode, 
  onToggleTheme 
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-5 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Faceless Channel Command Center
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Portfolio intelligence, content production pipeline, and algorithmic growth strategies.
          </p>
        </div>

        {/* Global Utilities */}
        <div className="flex items-center gap-2.5 flex-wrap self-end md:self-auto">
          <button
            onClick={onToggleTheme}
            className="p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-transparent dark:border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button 
            onClick={onOpenAIStudio}
            className="flex items-center px-3 py-1.5 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-500/20 rounded-lg text-xs font-semibold transition-colors border border-purple-200 dark:border-purple-500/20 shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-purple-600 dark:text-purple-400" />
            AI Hook Studio
          </button>

          <button 
            onClick={onOpenCompare}
            className={cn(
              "flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border shadow-2xs",
              compareCount > 0
                ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30"
                : "bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
            )}
          >
            <Scale className="w-3.5 h-3.5 mr-1.5" />
            Compare
            {compareCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-600 text-white font-bold">
                {compareCount}
              </span>
            )}
          </button>

          <button 
            onClick={onImport}
            className="flex items-center px-3 py-1.5 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-100 rounded-lg text-xs font-medium transition-colors border border-zinc-200 dark:border-zinc-700 shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Sync / Import
          </button>

          <button 
            onClick={onAdd}
            className="flex items-center px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Channel
          </button>
        </div>
      </div>

      {/* Main View Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800/60 -mb-6 pb-2 overflow-x-auto">
        <button
          onClick={() => onViewChange('portfolio')}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-all",
            currentView === 'portfolio'
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          )}
        >
          <LayoutDashboard className="w-4 h-4" />
          Portfolio Overview
        </button>

        <button
          onClick={() => onViewChange('pipeline')}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-all",
            currentView === 'pipeline'
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          )}
        >
          <Kanban className="w-4 h-4" />
          Production Pipeline
        </button>

        <button
          onClick={() => onViewChange('calculator')}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-lg transition-all",
            currentView === 'calculator'
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
              : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          )}
        >
          <Calculator className="w-4 h-4" />
          RPM &amp; Goal Simulator
        </button>
      </div>
    </header>
  );
}
