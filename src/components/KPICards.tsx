import { useMemo } from 'react';
import { Channel } from '../types';
import { formatNumber, formatCurrency } from '../lib/utils';
import { Hash, Eye, DollarSign, Activity } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';
import { PerformanceTrendsCard } from './PerformanceTrendsCard';

interface KPICardsProps {
  channels: Channel[];
  onChannelClick?: (channel: Channel) => void;
}

export function KPICards({ channels, onChannelClick }: KPICardsProps) {
  const totalChannels = channels.length;
  const aggregateViews = channels.reduce((sum, c) => sum + (c.monthlyViews || 0), 0);
  const totalRevenue = channels.reduce((sum, c) => sum + (c.monthlyRevenueEst || 0), 0);
  const monetizedCount = channels.filter(c => c.isMonetized).length;
  const monetizationRate = totalChannels > 0 ? Math.round((monetizedCount / totalChannels) * 100) : 0;

  const chartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const data = [];
    const currentRevenue = channels.reduce((sum, c) => sum + (c.monthlyRevenueEst || 0), 0);
    // Base starting point
    const revBase = currentRevenue > 100 ? currentRevenue * 0.4 : 0;
    
    for (let i = 0; i < 6; i++) {
      const isLast = i === 5;
      const pseudoRandom = (i % 3) * 0.1; 
      const revenue = isLast 
        ? currentRevenue 
        : Math.round(revBase + (currentRevenue - revBase) * (i / 5) * (0.8 + pseudoRandom));
      
      data.push({
        name: months[i],
        Revenue: Math.max(revenue, 0)
      });
    }
    return data;
  }, [channels]);

  const revenueByNiche = useMemo(() => {
    const nicheMap: Record<string, number> = {};
    channels.forEach(c => {
      const rev = c.monthlyRevenueEst || 0;
      if (rev > 0) {
        nicheMap[c.niche] = (nicheMap[c.niche] || 0) + rev;
      }
    });
    
    return Object.entries(nicheMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [channels]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#0ea5e9', '#14b8a6', '#f43f5e'];

  return (
    <div className="space-y-4 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Tracked</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">{totalChannels}</p>
          </div>
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg">
            <Hash className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          </div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Monthly Views</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">{formatNumber(aggregateViews)}</p>
          </div>
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg">
            <Eye className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Est. Revenue</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg">
            <DollarSign className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Monetization Rate</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">{monetizationRate}%</p>
          </div>
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg">
            <Activity className="w-5 h-5 text-rose-500 dark:text-rose-400" />
          </div>
        </div>
      </div>
      </div>

      {channels.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Revenue Over Time (Simulated)</h3>
            <div className="h-[250px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                  <XAxis 
                    dataKey="name" 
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
                    tickFormatter={(val) => `$${formatNumber(val)}`}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 shadow-lg">
                            <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-1">{label}</p>
                            <p className="text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(payload[0].value as number)} Revenue
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{stroke: '#a1a1aa', strokeWidth: 1, strokeDasharray: '4 4'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Revenue" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorRev)"
                    activeDot={{ r: 6, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Revenue by Niche</h3>
            <div className="h-[250px] w-full mt-2 flex flex-col items-center justify-center">
              {revenueByNiche.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByNiche}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {revenueByNiche.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)}
                      contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e4e4e7', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#18181b', fontWeight: 600 }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      iconType="circle"
                      formatter={(value, entry, index) => <span className="text-sm text-zinc-600 dark:text-zinc-400 ml-1">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-zinc-400 dark:text-zinc-500 text-sm italic py-10">No revenue data available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {channels.length > 0 && (
        <PerformanceTrendsCard channels={channels} onChannelClick={onChannelClick} />
      )}
    </div>
  );
}
