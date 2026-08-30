import { Channel } from '../types';
import { formatNumber, formatCurrency, cn } from '../lib/utils';
import { Youtube, Music2, Instagram, TrendingUp, TrendingDown, DollarSign, Users, Calendar, PlusCircle, Star, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';

interface ChannelCardProps {
  channel: Channel;
  onClick: (channel: Channel) => void;
  onQuickUpdate: (id: string, updates: Partial<Channel>) => void;
  onSelectCompare?: (id: string) => void;
  isCompareSelected?: boolean;
}

export function ChannelCard({ channel, onClick, onQuickUpdate, onSelectCompare, isCompareSelected }: ChannelCardProps) {
  const PlatformIcon = 
    channel.platform === 'YouTube' ? Youtube :
    channel.platform === 'TikTok' ? Music2 : 
    Instagram;

  const platformColor = 
    channel.platform === 'YouTube' ? 'text-rose-500 bg-rose-500/10' :
    channel.platform === 'TikTok' ? 'text-cyan-400 bg-zinc-800' :
    'text-fuchsia-400 bg-fuchsia-500/10';

  const impliedRPM = channel.monthlyViews > 0 
    ? (channel.monthlyRevenueEst / (channel.monthlyViews / 1000)).toFixed(1) 
    : '0.0';

  // Extract subscriber snapshots for sparkline if available
  const subSparklineData = channel.revenueHistory && channel.revenueHistory.length > 1
    ? channel.revenueHistory.map((item, idx) => ({
        idx,
        subs: item.subscribers ?? channel.subscriberCount,
      }))
    : null;

  // Calculate growth rate across the snapshots
  const growthRate = subSparklineData && subSparklineData.length >= 2
    ? (() => {
        const first = subSparklineData[0].subs;
        const last = subSparklineData[subSparklineData.length - 1].subs;
        if (first === 0) return last > 0 ? 100 : 0;
        return ((last - first) / first) * 100;
      })()
    : null;

  const isPositiveGrowth = growthRate !== null ? growthRate >= 0 : true;

  return (
    <div 
      onClick={() => onClick(channel)}
      className={cn(
        "group bg-white dark:bg-zinc-900 border rounded-xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg relative shadow-xs flex flex-col justify-between",
        isCompareSelected
          ? "border-indigo-600 ring-2 ring-indigo-500/30"
          : "border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 dark:hover:border-indigo-500/50"
      )}
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3">
            {channel.imageUrl ? (
              <img src={channel.imageUrl} alt={channel.name} className="w-12 h-12 rounded-lg object-cover bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50 block shrink-0" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center shrink-0">
                 <PlatformIcon className="w-5 h-5 text-zinc-400" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors line-clamp-1">
                  {channel.name}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                  {channel.niche}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono bg-zinc-50 dark:bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800">
                  ~${impliedRPM} RPM
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickUpdate(channel.id, { isFavorite: !channel.isFavorite });
              }}
              className={cn(
                "p-1.5 rounded-lg transition-colors",
                channel.isFavorite 
                  ? "text-amber-500 bg-amber-50 dark:bg-amber-500/10" 
                  : "text-zinc-300 hover:text-amber-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              )}
              title={channel.isFavorite ? "Favorited channel" : "Mark as favorite"}
            >
              <Star className={cn("w-4 h-4", channel.isFavorite && "fill-current")} />
            </button>
            <div className={cn("p-2 rounded-lg shrink-0", platformColor)}>
              <PlatformIcon className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-zinc-500 flex items-center font-medium"><Users className="w-3 h-3 mr-1 text-indigo-500" /> Subscribers</p>
              {growthRate !== null && (
                <span className={cn(
                  "text-[10px] font-semibold flex items-center gap-0.5",
                  isPositiveGrowth ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                )}>
                  {isPositiveGrowth ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                  {growthRate >= 0 ? `+${growthRate.toFixed(0)}%` : `${growthRate.toFixed(0)}%`}
                </span>
              )}
            </div>
            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{formatNumber(channel.subscriberCount)}</p>
          </div>

          <div className="p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
            <p className="text-[11px] text-zinc-500 flex items-center font-medium"><TrendingUp className="w-3 h-3 mr-1 text-sky-500" /> Monthly Views</p>
            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{formatNumber(channel.monthlyViews)}</p>
          </div>

          <div className="p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
            <p className="text-[11px] text-zinc-500 flex items-center font-medium"><DollarSign className="w-3 h-3 mr-1 text-emerald-500" /> Est. Revenue</p>
            <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{formatCurrency(channel.monthlyRevenueEst)}</p>
          </div>

          <div className="p-2.5 rounded-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
            <p className="text-[11px] text-zinc-500 flex items-center font-medium"><Calendar className="w-3 h-3 mr-1 text-amber-500" /> Frequency</p>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-1">{channel.postingFrequency}</p>
          </div>
        </div>

        {/* Simplified Subscriber Growth Sparkline (when historical data exists) */}
        {subSparklineData && subSparklineData.length > 1 && (
          <div className="mb-4 pt-1 px-2 pb-1.5 bg-gradient-to-r from-indigo-50/50 to-purple-50/30 dark:from-indigo-950/20 dark:to-purple-950/10 rounded-lg border border-indigo-100/60 dark:border-indigo-900/30">
            <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 mb-1">
              <span className="font-medium text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Sub Momentum
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">6m history</span>
            </div>
            <div className="h-8 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={subSparklineData} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`sparkGrad-${channel.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="subs"
                    stroke="#6366f1"
                    strokeWidth={1.75}
                    fillOpacity={1}
                    fill={`url(#sparkGrad-${channel.id})`}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          {/* Quick Monetization Toggle */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickUpdate(channel.id, { isMonetized: !channel.isMonetized });
            }}
            className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
            title="Click to toggle monetization status"
          >
            {channel.isMonetized ? (
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            ) : (
              <span className="inline-flex h-2 w-2 rounded-full bg-rose-500" />
            )}
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {channel.isMonetized ? 'Monetized' : 'Unmonetized'}
            </span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickUpdate(channel.id, { monthlyViews: channel.monthlyViews + 10000 });
            }}
            className="flex items-center justify-center p-1 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-md transition-colors"
            title="Quick Add +10K Views"
          >
            <PlusCircle className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onSelectCompare && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectCompare(channel.id);
              }}
              className={cn(
                "px-2 py-0.5 rounded text-[10px] font-semibold transition-all border",
                isCompareSelected
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 border-zinc-200 dark:border-zinc-700/60"
              )}
            >
              {isCompareSelected ? 'Compared' : '+ Compare'}
            </button>
          )}
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
            {formatDistanceToNow(new Date(channel.lastUpdated), { addSuffix: true })}
          </span>
        </div>
      </div>
    </div>
  );
}

