import { useState } from 'react';
import { Channel, PipelineItem, PipelineStage, ContentFormat } from '../types';
import { Kanban, Plus, ArrowRight, ArrowLeft, Trash2, CheckCircle2, Video, Film, Sparkles, X, Calendar, Clock } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ProductionPipelineProps {
  channels: Channel[];
  pipeline: PipelineItem[];
  onUpdatePipeline: (items: PipelineItem[]) => void;
  onOpenAIGenerator?: (channelId?: string) => void;
}

const STAGES: { id: PipelineStage; label: string; iconColor: string; bgBadge: string }[] = [
  { id: 'idea', label: 'Idea Backlog', iconColor: 'text-amber-500', bgBadge: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { id: 'scripting', label: 'Scripting', iconColor: 'text-blue-500', bgBadge: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { id: 'voiceover', label: 'AI Voiceover', iconColor: 'text-purple-500', bgBadge: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400' },
  { id: 'editing', label: 'Video Editing', iconColor: 'text-indigo-500', bgBadge: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
  { id: 'ready', label: 'Ready to Post', iconColor: 'text-emerald-500', bgBadge: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  { id: 'published', label: 'Published', iconColor: 'text-zinc-400', bgBadge: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400' }
];

export function ProductionPipeline({ channels, pipeline, onUpdatePipeline, onOpenAIGenerator }: ProductionPipelineProps) {
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [isAddingTask, setIsAddingTask] = useState(false);
  
  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newChannelId, setNewChannelId] = useState(channels[0]?.id || '');
  const [newFormat, setNewFormat] = useState<ContentFormat>('YouTube Video');
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [newNotes, setNewNotes] = useState('');

  const filteredPipeline = pipeline.filter(item => {
    if (channelFilter === 'All') return true;
    return item.channelId === channelFilter;
  });

  const getChannelName = (channelId: string) => {
    return channels.find(c => c.id === channelId)?.name || 'General';
  };

  const handleAdvanceStage = (itemId: string, direction: 'next' | 'prev') => {
    const stageOrder: PipelineStage[] = ['idea', 'scripting', 'voiceover', 'editing', 'ready', 'published'];
    const updated = pipeline.map(item => {
      if (item.id === itemId) {
        const currentIndex = stageOrder.indexOf(item.stage);
        const newIndex = direction === 'next' 
          ? Math.min(currentIndex + 1, stageOrder.length - 1)
          : Math.max(currentIndex - 1, 0);
        return { ...item, stage: stageOrder[newIndex] };
      }
      return item;
    });
    onUpdatePipeline(updated);
  };

  const handleDeleteTask = (itemId: string) => {
    onUpdatePipeline(pipeline.filter(item => item.id !== itemId));
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: PipelineItem = {
      id: uuidv4(),
      channelId: newChannelId || channels[0]?.id || '1',
      title: newTitle.trim(),
      stage: 'idea',
      format: newFormat,
      dueDate: newDueDate,
      notes: newNotes.trim(),
      createdDate: new Date().toISOString()
    };

    onUpdatePipeline([newItem, ...pipeline]);
    setNewTitle('');
    setNewNotes('');
    setIsAddingTask(false);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xs mb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Kanban className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Content Production Pipeline
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Manage scriptwriting, voiceover generation, video editing, and scheduled uploads
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Channel Filter */}
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-800 dark:text-zinc-200 focus:outline-none"
          >
            <option value="All">All Channels ({pipeline.length})</option>
            {channels.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {onOpenAIGenerator && (
            <button
              onClick={() => onOpenAIGenerator()}
              className="px-3 py-1.5 text-xs font-medium bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 hover:bg-purple-100 dark:hover:bg-purple-500/20 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Idea Studio
            </button>
          )}

          <button
            onClick={() => setIsAddingTask(true)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> New Video Task
          </button>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3 overflow-x-auto pb-2">
        {STAGES.map(stage => {
          const itemsInStage = filteredPipeline.filter(item => item.stage === stage.id);
          return (
            <div 
              key={stage.id}
              className="bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-zinc-800/80 rounded-xl p-3 flex flex-col min-h-[350px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${stage.iconColor} bg-current`} />
                  {stage.label}
                </span>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold">
                  {itemsInStage.length}
                </span>
              </div>

              {/* Task Cards in Column */}
              <div className="space-y-2.5 flex-1">
                {itemsInStage.map(item => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 shadow-2xs hover:shadow-xs transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-500/10 rounded truncate max-w-[120px]">
                        {getChannelName(item.channelId)}
                      </span>
                      <span className="text-[10px] text-zinc-400 flex items-center gap-0.5">
                        {item.format.includes('Short') ? <Film className="w-2.5 h-2.5" /> : <Video className="w-2.5 h-2.5" />}
                        {item.format}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2 mb-2">
                      {item.title}
                    </h4>

                    {item.notes && (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 italic mb-2">
                        "{item.notes}"
                      </p>
                    )}

                    {item.dueDate && (
                      <div className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-2.5">
                        <Clock className="w-3 h-3" /> Due {item.dueDate}
                      </div>
                    )}

                    {/* Quick Move Action Buttons */}
                    <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                      <button
                        onClick={() => handleDeleteTask(item.id)}
                        className="text-zinc-400 hover:text-rose-500 p-1 rounded transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>

                      <div className="flex items-center gap-1">
                        {stage.id !== 'idea' && (
                          <button
                            onClick={() => handleAdvanceStage(item.id, 'prev')}
                            className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            title="Move back"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                        )}
                        {stage.id !== 'published' && (
                          <button
                            onClick={() => handleAdvanceStage(item.id, 'next')}
                            className="p-1 rounded text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 font-semibold"
                            title="Move forward"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {itemsInStage.length === 0 && (
                  <div className="h-24 flex items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800/80 rounded-lg text-[11px] text-zinc-400">
                    No videos
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Modal */}
      {isAddingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" /> Add Content Production Task
              </h3>
              <button 
                onClick={() => setIsAddingTask(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Video Working Title / Angle *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 AI Agents That Make $500/Day..."
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Channel
                  </label>
                  <select
                    value={newChannelId}
                    onChange={e => setNewChannelId(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    {channels.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Format
                  </label>
                  <select
                    value={newFormat}
                    onChange={e => setNewFormat(e.target.value as ContentFormat)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="YouTube Video">YouTube Longform</option>
                    <option value="Shorts / Reel">Shorts / Reel</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Series Episode">Series Episode</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={e => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Production Notes &amp; Voiceover Hook
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes on B-roll style, ElevenLabs voice choice, affiliate links..."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-3.5 py-1.5 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-xs"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
