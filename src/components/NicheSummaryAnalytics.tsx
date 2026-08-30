import { useMemo, useState } from 'react';
import { Channel } from '../types';
import { formatCurrency, formatNumber, cn } from '../lib/utils';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, DollarSign, Users, Sparkles, Layers } from 'lucide-react';

interface NicheSummaryAnalyticsProps {
  channels: Channel[];
  onSelectNicheFilter?: (niche: string) => void;
}

const NICHE_COLORS: Record<string, string> = {
  AI: '#6366f1', // Indigo
  Finance: '#10b981', // Emerald
  History: '#f59e0b', // Amber
  'Scary Stories': '#8b5cf6', // Violet
  Tech: '#0ea5e9', // Sky
  Health: '#ec4899', // Pink
  'Reddit Narrations': '#f97316', // Orange
  Luxury: '#eab308', // Yellow
  Gaming: '#14b8a6', // Teal
  Other: '#71717a', // Zinc
};

export function NicheSummaryAnalytics({ channels, onSelectNicheFilter }: NicheSummaryAnalyticsProps) {
  const [chartMode, setChartMode] = useState<'comparison' | 'revenue-share' | 'subs-share'>('comparison');
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Aggregate stats per niche
  const nicheData = useMemo(() => {
    const map = new Map<string, { niche: string; totalRevenue: number; totalSubs: number; totalViews: number; count: number }>();

    channels.forEach((c) => {
      const existing = map.get(c.niche) || {
        niche: c.niche,
        totalRevenue: 0,
        totalSubs: 0,
        totalViews: 0,
        count: 0,
      };
      existing.totalRevenue += c.monthlyRevenueEst;
      existing.totalSubs += c.subscriberCount;
      existing.totalViews += c.monthlyViews;
      existing.count += 1;
      map.set(c.niche, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [channels]);

  // Overall totals
  const totalRevenue = useMemo(() => nicheData.reduce((acc, n) => acc + n.totalRevenue, 0), [nicheData]);
  const totalSubs = useMemo(() => nicheData.reduce((acc, n) => acc + n.totalSubs, 0), [nicheData]);

  // Data formatted for Recharts
  const chartData = useMemo(() => {
    return nicheData.map((item) => ({
      name: item.niche,
      Revenue: item.totalRevenue,
      Subscribers: item.totalSubs,
      Views: item.totalViews,
      Channels: item.count,
      color: NICHE_COLORS[item.niche] || '#6366f1',
      revenueShare: totalRevenue > 0 ? parseFloat(((item.totalRevenue / totalRevenue) * 100).toFixed(1)) : 0,
      subsShare: totalSubs > 0 ? parseFloat(((item.totalSubs / totalSubs) * 100).toFixed(1)) : 0,
      avgRPM: item.totalViews > 0 ? parseFloat((item.totalRevenue / (item.totalViews / 1000)).toFixed(2)) : 0,
    }));
  }, [nicheData, totalRevenue, totalSubs]);

  if (channels.length === 0) return null;

  return (
    <div className="mb-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-5 md:p-6 shadow-xs">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              Niche Portfolio Performance Summary
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                {nicheData.length} Niches
              </span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Aggregate monthly revenue, subscriber distribution, and audience reach across all niches
            </p>
          </div>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 self-start sm:self-auto">
          <button
            onClick={() => { setChartMode('comparison'); setIsCollapsed(false); }}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              chartMode === 'comparison' && !isCollapsed
                ? "bg-white dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Revenue &amp; Subs Bar
          </button>
          <button
            onClick={() => { setChartMode('revenue-share'); setIsCollapsed(false); }}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              chartMode === 'revenue-share' && !isCollapsed
                ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Revenue Share %
          </button>
          <button
            onClick={() => { setChartMode('subs-share'); setIsCollapsed(false); }}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5",
              chartMode === 'subs-share' && !isCollapsed
                ? "bg-white dark:bg-zinc-800 text-sky-600 dark:text-sky-400 shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            )}
          >
            <Users className="w-3.5 h-3.5" />
            Subs Share %
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-5">
          {/* Main Chart Canvas */}
          {chartMode === 'comparison' ? (
            <div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 20, right: 20, left: -5, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.6} vertical={false} className="dark:stroke-zinc-800" />
                    <XAxis
                      dataKey="name"
                      stroke="#71717a"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dy={8}
                    />
                    <YAxis
                      yAxisId="left"
                      orientation="left"
                      stroke="#10b981"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `$${formatNumber(val)}`}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#6366f1"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => formatNumber(val)}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-xl text-xs space-y-2 min-w-[200px]">
                              <div className="border-b border-zinc-100 dark:border-zinc-800 pb-1.5 flex items-center justify-between">
                                <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{label} Niche</span>
                                <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                                  {data.Channels} {data.Channels === 1 ? 'channel' : 'channels'}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <p className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-between">
                                  <span className="text-zinc-500 font-normal">Monthly Revenue:</span>
                                  <span>{formatCurrency(data.Revenue)} ({data.revenueShare}%)</span>
                                </p>
                                <p className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-between">
                                  <span className="text-zinc-500 font-normal">Subscribers:</span>
                                  <span>{formatNumber(data.Subscribers)} ({data.subsShare}%)</span>
                                </p>
                                <p className="text-sky-600 dark:text-sky-400 flex items-center justify-between">
                                  <span className="text-zinc-500 font-normal">Monthly Views:</span>
                                  <span className="font-semibold">{formatNumber(data.Views)}</span>
                                </p>
                                <p className="text-amber-600 dark:text-amber-400 flex items-center justify-between">
                                  <span className="text-zinc-500 font-normal">Niche Avg RPM:</span>
                                  <span className="font-semibold">${data.avgRPM}</span>
                                </p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      wrapperStyle={{ paddingBottom: 12, fontSize: 12 }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="Revenue"
                      name="Monthly Revenue ($)"
                      fill="#10b981"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={38}
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="Subscribers"
                      name="Subscribers / Followers"
                      fill="#6366f1"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={38}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Donut Chart */}
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey={chartMode === 'revenue-share' ? 'Revenue' : 'Subscribers'}
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const val = chartMode === 'revenue-share' ? formatCurrency(data.Revenue) : formatNumber(data.Subscribers);
                          const share = chartMode === 'revenue-share' ? data.revenueShare : data.subsShare;
                          return (
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-xl text-xs">
                              <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm mb-1">{data.name}</p>
                              <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                                {val} ({share}%)
                              </p>
                              <p className="text-zinc-500 mt-1">{data.Channels} channels</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend & Breakdown List */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                  {chartMode === 'revenue-share' ? 'Revenue Distribution by Niche' : 'Audience Distribution by Niche'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {chartData.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => onSelectNicheFilter && onSelectNicheFilter(item.name)}
                      className={cn(
                        "p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50 flex items-center justify-between cursor-pointer hover:border-indigo-500/50 transition-colors group"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          {chartMode === 'revenue-share' ? formatCurrency(item.Revenue) : formatNumber(item.Subscribers)}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          {chartMode === 'revenue-share' ? `${item.revenueShare}%` : `${item.subsShare}%`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Summary Cards Beneath Chart */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Top Revenue Niche</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {chartData[0]?.name || 'N/A'} ({formatCurrency(chartData[0]?.Revenue || 0)})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Top Audience Niche</p>
              <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                {[...chartData].sort((a, b) => b.Subscribers - a.Subscribers)[0]?.name || 'N/A'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Highest RPM Niche</p>
              <p className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {[...chartData].sort((a, b) => b.avgRPM - a.avgRPM)[0]?.name || 'N/A'} (${[...chartData].sort((a, b) => b.avgRPM - a.avgRPM)[0]?.avgRPM || 0})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/40 border border-zinc-100 dark:border-zinc-800/60">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Active Niches</p>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {nicheData.length} Niches ({channels.length} channels)
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
