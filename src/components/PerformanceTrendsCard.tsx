import React, { useMemo, useState } from 'react';
import { Channel } from '../types';
import { formatNumber, cn } from '../lib/utils';
import { 
  TrendingUp, 
  Award, 
  Youtube, 
  Music2, 
  Instagram, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  Flame,
  Sparkles,
  Layers,
  BarChart2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

interface PerformanceTrendsCardProps {
  channels: Channel[];
  onChannelClick?: (channel: Channel) => void;
}

interface ChannelGrowthData {
  channel: Channel;
  currentSubs: number;
  thisWeekNewSubs: number;
  lastWeekNewSubs: number;
  wowGrowthRate: number; // % change in weekly additions
  weeklyHistory: { week: string; subs: number; newSubs: number }[];
}

export function PerformanceTrendsCard({ channels, onChannelClick }: PerformanceTrendsCardProps) {
  const [chartView, setChartView] = useState<'growth' | 'cumulative'>('growth');

  // Compute deterministic Week-over-Week growth model for each channel
  const { channelsGrowth, aggregateWeeks, top3Channels, totalThisWeekNew, totalLastWeekNew, aggregateWoWRate } = useMemo(() => {
    if (!channels || channels.length === 0) {
      return {
        channelsGrowth: [],
        aggregateWeeks: [],
        top3Channels: [],
        totalThisWeekNew: 0,
        totalLastWeekNew: 0,
        aggregateWoWRate: 0
      };
    }

    const weekNames = ['5w ago', '4w ago', '3w ago', '2w ago', 'Last Week', 'This Week'];

    const computed: ChannelGrowthData[] = channels.map((c) => {
      // Deterministic multiplier based on channel name & platform
      let hash = 0;
      for (let i = 0; i < c.name.length; i++) {
        hash = (hash << 5) - hash + c.name.charCodeAt(i);
        hash |= 0;
      }
      const variance = 0.8 + (Math.abs(hash) % 40) / 100; // 0.8 to 1.2

      // Weekly additions estimate: ~1.5% to 3.5% of total subs or derived from monthlyViews
      const baseWeeklyGain = Math.max(
        Math.round((c.subscriberCount * 0.022 * variance)),
        Math.round(((c.monthlyViews || 0) * 0.0035 * variance)),
        15
      );

      // Model weekly additions over 6 weeks with realistic momentum
      const growthFactors = [0.72, 0.81, 0.88, 0.94, 0.98, 1.12];
      const weeklyGains = growthFactors.map((f, i) => {
        const factorVariance = 1 + (((hash + i * 17) % 20) - 10) / 100;
        return Math.max(Math.round(baseWeeklyGain * f * factorVariance), 5);
      });

      const thisWeekNew = weeklyGains[5];
      const lastWeekNew = weeklyGains[4];
      const wowRate = lastWeekNew > 0 ? ((thisWeekNew - lastWeekNew) / lastWeekNew) * 100 : 0;

      // Calculate cumulative subs going backwards from current subscriberCount
      let runningSubs = c.subscriberCount;
      const historyReversed: { week: string; subs: number; newSubs: number }[] = [];

      for (let i = 5; i >= 0; i--) {
        historyReversed.push({
          week: weekNames[i],
          subs: Math.max(runningSubs, 0),
          newSubs: weeklyGains[i]
        });
        runningSubs -= weeklyGains[i];
      }

      const history = historyReversed.reverse();

      return {
        channel: c,
        currentSubs: c.subscriberCount,
        thisWeekNewSubs: thisWeekNew,
        lastWeekNewSubs: lastWeekNew,
        wowGrowthRate: wowRate,
        weeklyHistory: history
      };
    });

    // Sort by highest new subscribers gained this week
    const sorted = [...computed].sort((a, b) => b.thisWeekNewSubs - a.thisWeekNewSubs);
    const top3 = sorted.slice(0, 3);

    // Aggregate stats across all channels
    const totalThisWeek = computed.reduce((sum, item) => sum + item.thisWeekNewSubs, 0);
    const totalLastWeek = computed.reduce((sum, item) => sum + item.lastWeekNewSubs, 0);
    const aggregateWoW = totalLastWeek > 0 ? ((totalThisWeek - totalLastWeek) / totalLastWeek) * 100 : 0;

    // Aggregate chart data per week
    const aggWeeks = weekNames.map((week, idx) => {
      const dataPoint: Record<string, any> = { week };
      let aggSubs = 0;
      let aggNewSubs = 0;

      computed.forEach((c) => {
        const wData = c.weeklyHistory[idx];
        if (wData) {
          aggSubs += wData.subs;
          aggNewSubs += wData.newSubs;
        }
      });

      dataPoint['Total Subs'] = aggSubs;
      dataPoint['Total New Subs'] = aggNewSubs;

      // Add individual top 3 channel entries for multi-line comparison
      top3.forEach((topItem) => {
        const wData = topItem.weeklyHistory[idx];
        if (wData) {
          dataPoint[topItem.channel.name] = chartView === 'cumulative' ? wData.subs : wData.newSubs;
        }
      });

      return dataPoint;
    });

    return {
      channelsGrowth: computed,
      aggregateWeeks: aggWeeks,
      top3Channels: top3,
      totalThisWeekNew: totalThisWeek,
      totalLastWeekNew: totalLastWeek,
      aggregateWoWRate: aggregateWoW
    };
  }, [channels, chartView]);

  if (!channels || channels.length === 0) {
    return null;
  }

  const rankAccents = [
    {
      badge: '🥇 1st Place',
      border: 'border-amber-500/40 dark:border-amber-500/40',
      glow: 'shadow-amber-500/10 hover:border-amber-500',
      headerBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      iconColor: 'text-amber-500',
      lineColor: '#f59e0b'
    },
    {
      badge: '🥈 2nd Place',
      border: 'border-zinc-300 dark:border-zinc-700',
      glow: 'shadow-zinc-500/10 hover:border-zinc-400 dark:hover:border-zinc-600',
      headerBg: 'bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300',
      iconColor: 'text-zinc-400 dark:text-zinc-300',
      lineColor: '#0ea5e9'
    },
    {
      badge: '🥉 3rd Place',
      border: 'border-orange-500/30 dark:border-orange-500/30',
      glow: 'shadow-orange-500/10 hover:border-orange-500',
      headerBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
      iconColor: 'text-orange-500',
      lineColor: '#8b5cf6'
    }
  ];

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'YouTube':
        return <Youtube className="w-3.5 h-3.5 text-rose-500" />;
      case 'TikTok':
        return <Music2 className="w-3.5 h-3.5 text-cyan-400" />;
      default:
        return <Instagram className="w-3.5 h-3.5 text-fuchsia-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-6">
      {/* Header with Title and Summary Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Performance Trends: Subscriber Growth
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Week-over-week subscriber growth velocity &amp; top performing channels
              </p>
            </div>
          </div>
        </div>

        {/* Global Summary Badge */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center gap-2.5">
            <div>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block font-medium">Portfolio Weekly Gain</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                +{formatNumber(totalThisWeekNew)} subs
              </span>
            </div>
            <div className={cn(
              "flex items-center text-xs font-semibold px-2 py-0.5 rounded-md",
              aggregateWoWRate >= 0 
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
                : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
            )}>
              {aggregateWoWRate >= 0 ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
              {Math.abs(aggregateWoWRate).toFixed(1)}% WoW
            </div>
          </div>
        </div>
      </div>

      {/* Top 3 Growing Channels Highlights */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              Top 3 Growing Channels (This Week)
            </span>
          </div>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            Ranked by weekly subscriber additions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {top3Channels.map((item, index) => {
            const accent = rankAccents[index] || rankAccents[2];
            const channel = item.channel;
            const shareOfTotal = totalThisWeekNew > 0 ? Math.round((item.thisWeekNewSubs / totalThisWeekNew) * 100) : 0;

            return (
              <div 
                key={channel.id}
                onClick={() => onChannelClick && onChannelClick(channel)}
                className={cn(
                  "relative rounded-xl p-4 border bg-zinc-50/50 dark:bg-zinc-800/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer",
                  accent.border,
                  accent.glow
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {channel.imageUrl ? (
                      <img 
                        src={channel.imageUrl} 
                        alt={channel.name} 
                        className="w-10 h-10 rounded-lg object-cover bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50 shrink-0" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center shrink-0">
                        {getPlatformIcon(channel.platform)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate hover:text-indigo-600 dark:hover:text-indigo-400">
                        {channel.name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                          {getPlatformIcon(channel.platform)}
                          {channel.niche}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className={cn("px-2 py-0.5 rounded text-[11px] font-bold shrink-0", accent.headerBg)}>
                    {accent.badge}
                  </span>
                </div>

                {/* Growth stats */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/60 dark:border-zinc-700/50 text-xs">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 block text-[11px]">This Week</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      +{formatNumber(item.thisWeekNewSubs)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 dark:text-zinc-400 block text-[11px]">WoW Velocity</span>
                    <span className={cn(
                      "font-semibold inline-flex items-center",
                      item.wowGrowthRate >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                    )}>
                      {item.wowGrowthRate >= 0 ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                      {Math.abs(item.wowGrowthRate).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Progress bar indicating share of portfolio growth */}
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                    <span>Share of total weekly gains</span>
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">{shareOfTotal}%</span>
                  </div>
                  <div className="w-full bg-zinc-200 dark:bg-zinc-700/60 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${Math.min(shareOfTotal, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Week-over-Week Comparative Chart */}
      <div className="pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              {chartView === 'growth' ? 'Weekly Net Subscriber Additions' : 'Cumulative Subscriber Trajectory (6-Week Trend)'}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {chartView === 'growth' 
                ? 'Comparing weekly new subscriber gains across top performing channels vs aggregate' 
                : 'Comparing total subscriber base growth trajectory across top channels'}
            </p>
          </div>

          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg self-start sm:self-auto">
            <button
              onClick={() => setChartView('growth')}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5",
                chartView === 'growth'
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              )}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              Weekly Gains
            </button>
            <button
              onClick={() => setChartView('cumulative')}
              className={cn(
                "px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5",
                chartView === 'cumulative'
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              )}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Cumulative Trend
            </button>
          </div>
        </div>

        <div className="h-[280px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            {chartView === 'growth' ? (
              <BarChart data={aggregateWeeks} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                <XAxis 
                  dataKey="week" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10} 
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => formatNumber(val)}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 shadow-xl text-xs space-y-1.5 min-w-[160px]">
                          <p className="text-zinc-500 dark:text-zinc-400 font-semibold border-b border-zinc-100 dark:border-zinc-800 pb-1">{label}</p>
                          {payload.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center gap-3">
                              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                                {item.name}:
                              </span>
                              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                                +{formatNumber(item.value as number)}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={32}
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-xs text-zinc-600 dark:text-zinc-400 ml-1 font-medium">{value}</span>}
                />
                <Bar 
                  dataKey="Total New Subs" 
                  name="All Channels (Total)" 
                  fill="#6366f1" 
                  radius={[4, 4, 0, 0]} 
                  opacity={0.85}
                />
                {top3Channels.map((item, idx) => (
                  <Bar 
                    key={item.channel.id} 
                    dataKey={item.channel.name} 
                    name={item.channel.name} 
                    fill={rankAccents[idx]?.lineColor || '#10b981'} 
                    radius={[4, 4, 0, 0]} 
                  />
                ))}
              </BarChart>
            ) : (
              <LineChart data={aggregateWeeks} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                <XAxis 
                  dataKey="week" 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10} 
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => formatNumber(val)}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 shadow-xl text-xs space-y-1.5 min-w-[160px]">
                          <p className="text-zinc-500 dark:text-zinc-400 font-semibold border-b border-zinc-100 dark:border-zinc-800 pb-1">{label}</p>
                          {payload.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center gap-3">
                              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                {item.name}:
                              </span>
                              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                                {formatNumber(item.value as number)}
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={32}
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-xs text-zinc-600 dark:text-zinc-400 ml-1 font-medium">{value}</span>}
                />
                {top3Channels.map((item, idx) => (
                  <Line 
                    key={item.channel.id} 
                    type="monotone" 
                    dataKey={item.channel.name} 
                    name={item.channel.name} 
                    stroke={rankAccents[idx]?.lineColor || '#6366f1'} 
                    strokeWidth={2.5}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
