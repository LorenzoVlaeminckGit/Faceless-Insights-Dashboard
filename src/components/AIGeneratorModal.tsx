import { useState } from 'react';
import { Channel, ContentFormat } from '../types';
import { Sparkles, X, Copy, Check, Plus, Loader2, Video, Film, Lightbulb, ArrowRight, Wand2 } from 'lucide-react';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  channels: Channel[];
  initialChannelId?: string;
  onAddToPipeline: (title: string, channelId: string, format: ContentFormat, notes?: string) => void;
}

export function AIGeneratorModal({ isOpen, onClose, channels, initialChannelId, onAddToPipeline }: AIGeneratorModalProps) {
  const [selectedChannelId, setSelectedChannelId] = useState(initialChannelId || channels[0]?.id || '');
  const [format, setFormat] = useState<ContentFormat>('YouTube Video');
  const [topicKeywords, setTopicKeywords] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [blueprint, setBlueprint] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [addedToPipeline, setAddedToPipeline] = useState(false);

  if (!isOpen) return null;

  const currentChannel = channels.find(c => c.id === selectedChannelId);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setBlueprint(null);
    setAddedToPipeline(false);

    try {
      const response = await fetch('/api/generate-content-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelName: currentChannel?.name || 'Faceless Channel',
          platform: currentChannel?.platform || 'YouTube',
          niche: currentChannel?.niche || 'General',
          format,
          topicKeywords: topicKeywords.trim() || undefined,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate content blueprint');
      }

      const data = await response.json();
      setBlueprint(data.contentBlueprint);
    } catch (err) {
      console.error(err);
      alert('Failed to generate content blueprint. Please verify your connection.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!blueprint) return;
    navigator.clipboard.writeText(blueprint);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFirstTitleToPipeline = () => {
    if (!blueprint) return;
    // Extract first title or use topic keywords
    const firstLine = blueprint.split('\n').find(line => line.includes('1.') || line.includes('•') || line.includes('"')) || topicKeywords || 'New AI Generated Topic';
    const cleanTitle = firstLine.replace(/^[0-9.\-*•"\s]+/, '').replace(/["*]+/g, '').trim();

    onAddToPipeline(
      cleanTitle || 'AI Faceless Video',
      selectedChannelId || channels[0]?.id || '1',
      format,
      'Generated with Gemini AI Studio Advisor'
    );
    setAddedToPipeline(true);
    setTimeout(() => setAddedToPipeline(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 dark:bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl p-6 md:p-8 my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                AI Faceless Content Studio
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Generate high-CTR titles, 3-second retention hooks, B-roll directions, and thumbnail concepts
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Target Channel:
            </label>
            <select
              value={selectedChannelId}
              onChange={e => setSelectedChannelId(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {channels.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.platform} &bull; {c.niche})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Content Format:
            </label>
            <select
              value={format}
              onChange={e => setFormat(e.target.value as ContentFormat)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold text-zinc-900 dark:text-zinc-100"
            >
              <option value="YouTube Video">YouTube Longform (8-12m with mid-rolls)</option>
              <option value="Shorts / Reel">YouTube Shorts / IG Reel (Viral 30-60s)</option>
              <option value="TikTok">TikTok Story Format</option>
              <option value="Series Episode">Multi-Part Documentary Series</option>
            </select>
          </div>
        </div>

        {/* Topic Input & Quick Suggestions */}
        <div className="mb-6 space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Focus Topic, Keywords or Angle (Optional):
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. Secret AI tools, Ancient Roman mysteries, High-yield dividend passive income..."
              value={topicKeywords}
              onChange={e => setTopicKeywords(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Prompt Chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="text-[10px] text-zinc-400 self-center mr-1">Inspirations:</span>
            {[
              'Top 5 Untold Secrets',
              'Mistakes That Cost Millions',
              'Psychological Manipulation in Ads',
              'Autonomous AI Agents 2026',
              'Documentary Deep Dive'
            ].map(chip => (
              <button
                key={chip}
                onClick={() => setTopicKeywords(chip)}
                className="text-[10px] px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-6">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {isGenerating ? 'Synthesizing Viral Blueprint with Gemini...' : 'Generate High-Retention Content Blueprint'}
          </button>
        </div>

        {/* Output Result Container */}
        {blueprint && (
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 relative">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
                  Generated Blueprint
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-md transition-colors flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleAddFirstTitleToPipeline}
                  className="px-3 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-md transition-colors flex items-center gap-1 shadow-xs"
                >
                  {addedToPipeline ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Plus className="w-3.5 h-3.5" />}
                  {addedToPipeline ? 'Added to Pipeline!' : 'Add to Production Pipeline'}
                </button>
              </div>
            </div>

            <div className="text-xs leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap font-sans">
              {blueprint}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
