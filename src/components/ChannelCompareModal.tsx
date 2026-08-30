import { useState } from 'react';
import { Channel } from '../types';
import { X, Scale, Users, TrendingUp, DollarSign, Award, CheckCircle, ExternalLink, Calendar } from 'lucide-react';
import { formatNumber, formatCurrency, cn } from '../lib/utils';

interface ChannelCompareModalProps {
  channels: Channel[];
  selectedIds: string[];
  isOpen: boolean;
  onClose: () => void;
}

export function ChannelCompareModal({ channels, selectedIds: initialSelectedIds, isOpen, onClose }: ChannelCompareModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialSelectedIds.length >= 2 
      ? initialSelectedIds.slice(0, 3) 
      : channels.slice(0, Math.min(3, channels.length)).map(c => c.id)
  );

  if (!isOpen) return null;

  const comparedChannels = channels.filter(c => selectedIds.includes(c.id));

  // Compute calculated metrics
  const getImpliedRPM = (c: Channel) => {
    if (!c.monthlyViews || c.monthlyViews === 0) return 0;
    return (c.monthlyRevenueEst / (c.monthlyViews / 1000));
  };

  const getViewsPerSub = (c: Channel) => {
    if (!c.subscriberCount || c.subscriberCount === 0) return 0;
    return (c.monthlyViews / c.subscriberCount).toFixed(1);
  };

  const getRevenuePerSub = (c: Channel) => {
    if (!c.subscriberCount || c.subscriberCount === 0) return 0;
    return (c.monthlyRevenueEst / c.subscriberCount).toFixed(2);
  };

  // Find category leaders
  const maxSubs = Math.max(...comparedChannels.map(c => c.subscriberCount), 1);
  const maxViews = Math.max(...comparedChannels.map(c => c.monthlyViews), 1);
  const maxRev = Math.max(...comparedChannels.map(c => c.monthlyRevenueEst), 1);
  const maxRPM = Math.max(...comparedChannels.map(c => getImpliedRPM(c)), 0.1);

  const toggleChannel = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) return; // Keep at least 2
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      if (selectedIds.length >= 3) {
        setSelectedIds([...selectedIds.slice(1), id]);
      } else {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 dark:bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl p-6 md:p-8 my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Channel Comparative Analysis
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Side-by-side benchmarking of monetization efficiency, RPM, and growth velocity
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

        {/* Channel Selector Chips */}
        <div className="mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-2">
            Select Channels to Compare (Choose up to 3):
          </label>
          <div className="flex flex-wrap gap-2">
            {channels.map(channel => {
              const isSelected = selectedIds.includes(channel.id);
              return (
                <button
                  key={channel.id}
                  onClick={() => toggleChannel(channel.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border",
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700/60 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  )}
                >
                  {channel.name}
                  {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparative Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {comparedChannels.map(channel => {
            const rpm = getImpliedRPM(channel);
            const viewsPerSub = getViewsPerSub(channel);
            const revPerSub = getRevenuePerSub(channel);

            const isTopRev = channel.monthlyRevenueEst === maxRev && maxRev > 0;
            const isTopRPM = rpm === maxRPM && maxRPM > 0;
            const isTopViews = channel.monthlyViews === maxViews;

            return (
              <div 
                key={channel.id}
                className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 relative overflow-hidden"
              >
                {isTopRev && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg flex items-center gap-1 shadow-xs">
                    <Award className="w-3 h-3" /> Top Earner
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  {channel.imageUrl ? (
                    <img src={channel.imageUrl} alt={channel.name} className="w-10 h-10 rounded-lg object-cover bg-zinc-200 dark:bg-zinc-800 border" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                      {channel.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 line-clamp-1">
                      {channel.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{channel.platform}</span>
                      <span className="text-zinc-400">&bull;</span>
                      <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">{channel.niche}</span>
                    </div>
                  </div>
                </div>

                {/* Metrics Stack */}
                <div className="space-y-3 text-xs">
                  {/* Revenue */}
                  <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 mb-1">
                      <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Monthly Revenue</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        {formatCurrency(channel.monthlyRevenueEst)}
                      </span>
                    </div>
                    {/* Visual Bar */}
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(channel.monthlyRevenueEst / maxRev) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Monthly Views */}
                  <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 mb-1">
                      <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Monthly Views</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                        {formatNumber(channel.monthlyViews)}
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(channel.monthlyViews / maxViews) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Subscribers */}
                  <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400 mb-1">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Audience / Subs</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatNumber(channel.subscriberCount)}
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-sky-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(channel.subscriberCount / maxSubs) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Calculated Efficiencies */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
                    <div className="p-2 rounded bg-white dark:bg-zinc-900">
                      <span className="text-[10px] text-zinc-500 block">Implied RPM</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">
                        ${rpm.toFixed(2)} / 1k
                      </span>
                    </div>
                    <div className="p-2 rounded bg-white dark:bg-zinc-900">
                      <span className="text-[10px] text-zinc-500 block">Views / Sub Ratio</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">
                        {viewsPerSub}x
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Posting: <strong>{channel.postingFrequency}</strong></span>
                    <span className={channel.isMonetized ? "text-emerald-600 font-semibold" : "text-amber-600 font-medium"}>
                      {channel.isMonetized ? '✓ Monetized' : '⏳ In Progress'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tactical Comparison Takeaway */}
        <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs text-zinc-700 dark:text-zinc-300">
          <h4 className="font-bold text-zinc-900 dark:text-zinc-100 mb-1 flex items-center gap-1.5">
            💡 Portfolio Takeaway &amp; Allocation Strategy
          </h4>
          <p className="leading-relaxed">
            Channels with higher <strong>Implied RPM</strong> (e.g. Finance and AI) generate significantly higher revenue per viewer, making them ideal for high-ticket longform deep dives. High-velocity niches (e.g. Reddit narrations &amp; Shorts) build massive audience scale quickly and are optimized for brand deals, digital products, and funneling traffic.
          </p>
        </div>

      </div>
    </div>
  );
}
