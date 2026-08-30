import { useMemo, useState, useEffect } from 'react';
import { Channel, HistoricalMetricRecord } from '../types';
import { X, ExternalLink, Calendar, Users, TrendingUp, TrendingDown, DollarSign, Activity, Save, CheckCircle2, Sparkles, Trash2, Loader2, ArrowRight, BarChart3, Eye, ArrowUpRight, Plus, AlertCircle } from 'lucide-react';
import { formatNumber, formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface ChannelModalProps {
  channel: Channel;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (channel: Channel) => void;
  onQuickUpdate: (channelId: string, updates: Partial<Channel>, silent?: boolean) => void;
  onDelete?: (channelId: string) => void;
}

type ChartMetric = 'revenue' | 'subscribers' | 'views' | 'rpm';

export function ChannelModal({ channel, isOpen, onClose, onEdit, onQuickUpdate, onDelete }: ChannelModalProps) {
  const [notes, setNotes] = useState(channel.strategyNotes || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('revenue');
  const [showTableBreakdown, setShowTableBreakdown] = useState(false);

  // Sync local notes if channel changes from outside (e.g., initial open or edit modal save)
  useEffect(() => {
    setNotes(channel.strategyNotes || '');
    setAiSuggestions(null);
    setConfirmDelete(false);
  }, [channel.id, channel.strategyNotes]);

  // Debounced auto-save
  useEffect(() => {
    if (notes === (channel.strategyNotes || '')) return;
    
    const timeoutId = setTimeout(() => {
      setIsSaving(true);
      onQuickUpdate(channel.id, { strategyNotes: notes }, true);
      setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }, 400); // Small UI delay to show saving state
    }, 1000);
    
    return () => clearTimeout(timeoutId);
  }, [notes, channel.strategyNotes, channel.id, onQuickUpdate]);

  const handleGenerateAIStrategy = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel })
      });
      if (!response.ok) {
        throw new Error('Failed to generate analysis');
      }
      const data = await response.json();
      if (data.analysis) {
        setAiSuggestions(data.analysis);
      }
    } catch (err) {
      console.error(err);
      alert('Could not generate AI strategy suggestions at this time.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAppendAIToNotes = () => {
    if (!aiSuggestions) return;
    const header = `\n\n--- 🤖 AI Strategy Analysis (${new Date().toLocaleDateString()}) ---\n`;
    const updated = (notes ? notes.trim() + header : header.trim() + '\n') + aiSuggestions;
    setNotes(updated);
    onQuickUpdate(channel.id, { strategyNotes: updated }, false);
  };

  // Structured Historical Data (or synthesized realistic trajectory if historical records are missing)
  const historicalData = useMemo(() => {
    if (channel.revenueHistory && channel.revenueHistory.length > 0) {
      return channel.revenueHistory.map((item) => {
        const rpm = (item.views && item.views > 0) ? (item.revenue / (item.views / 1000)) : 0;
        return {
          month: item.month,
          Revenue: item.revenue,
          Subscribers: item.subscribers ?? channel.subscriberCount,
          Views: item.views ?? channel.monthlyViews,
          RPM: parseFloat(rpm.toFixed(2)),
        };
      });
    }

    // Fallback progression based on current numbers
    const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const currentRev = channel.monthlyRevenueEst;
    const currentSubs = channel.subscriberCount;
    const currentViews = channel.monthlyViews;
    
    const revBase = currentRev > 0 ? currentRev * 0.35 : 0;
    const subBase = currentSubs > 1000 ? currentSubs * 0.4 : 50;
    const viewsBase = currentViews > 1000 ? currentViews * 0.35 : 100;

    return months.map((m, i) => {
      const isLast = i === months.length - 1;
      const factor = isLast ? 1 : (0.4 + (i / 5) * 0.6);
      const rev = isLast ? currentRev : Math.round(revBase + (currentRev - revBase) * factor);
      const views = isLast ? currentViews : Math.round(viewsBase + (currentViews - viewsBase) * factor);
      const subs = isLast ? currentSubs : Math.round(subBase + (currentSubs - subBase) * factor);
      const rpm = views > 0 ? (rev / (views / 1000)) : 0;

      return {
        month: m,
        Revenue: rev,
        Subscribers: subs,
        Views: views,
        RPM: parseFloat(rpm.toFixed(2)),
      };
    });
  }, [channel.revenueHistory, channel.monthlyRevenueEst, channel.subscriberCount, channel.monthlyViews]);

  // Derived Trend Metrics
  const trendStats = useMemo(() => {
    if (historicalData.length === 0) {
      return { totalRevenue: 0, avgMonthly: 0, peakMonth: 'N/A', peakRevenue: 0, momGrowth: 0 };
    }
    const revenues = historicalData.map(d => d.Revenue);
    const totalRevenue = revenues.reduce((a, b) => a + b, 0);
    const avgMonthly = Math.round(totalRevenue / historicalData.length);
    
    let peakIndex = 0;
    revenues.forEach((rev, idx) => {
      if (rev > revenues[peakIndex]) peakIndex = idx;
    });
    const peakMonth = historicalData[peakIndex].month;
    const peakRevenue = revenues[peakIndex];

    const latest = historicalData[historicalData.length - 1]?.Revenue || 0;
    const previous = historicalData[historicalData.length - 2]?.Revenue || 0;
    const momGrowth = previous > 0 ? ((latest - previous) / previous) * 100 : (latest > 0 ? 100 : 0);

    return { totalRevenue, avgMonthly, peakMonth, peakRevenue, momGrowth };
  }, [historicalData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-zinc-900/40 dark:bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl shadow-2xl p-6 md:p-8 my-8 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-4">
            {channel.imageUrl ? (
              <img src={channel.imageUrl} alt={channel.name} className="w-16 h-16 rounded-xl object-cover bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50 shrink-0" referrerPolicy="no-referrer" />
            ) : null}
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{channel.name}</h2>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs border border-zinc-200 dark:border-zinc-700/50">
                  {channel.platform}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                  {channel.niche}
                </span>
              </div>
              {channel.referenceLink && (
                <a 
                  href={channel.referenceLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
                  title="Open Reference Link"
                >
                  <ExternalLink className="w-4 h-4" />
                  {channel.referenceLink.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={() => onEdit(channel)}
                className="px-3.5 py-2 text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-700"
              >
                Edit
            </button>
            <button 
              onClick={onClose}
              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
           <div className="bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
              <Users className="w-4 h-4 text-zinc-500 mb-2" />
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{formatNumber(channel.subscriberCount)}</p>
              <p className="text-xs text-zinc-500">Subs / Followers</p>
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
              <Eye className="w-4 h-4 text-sky-500 mb-2" />
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{formatNumber(channel.monthlyViews)}</p>
              <p className="text-xs text-zinc-500">Monthly Views</p>
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
              <DollarSign className="w-4 h-4 text-emerald-500 mb-2" />
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(channel.monthlyRevenueEst)}</p>
              <p className="text-xs text-zinc-500">Monthly Revenue</p>
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
              <Activity className="w-4 h-4 text-indigo-500 mb-2" />
              <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{channel.postingFrequency}</p>
              <p className="text-xs text-zinc-500 mt-0.5">Cadence</p>
           </div>
        </div>

        {/* Historical Revenue & Performance Visualizer (Recharts) */}
        <div className="mb-6 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-5 shadow-xs">
          
          {/* Chart Header & Metric Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Historical Performance &amp; Revenue Trends
                </h3>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {channel.revenueHistory ? 'Tracked 6-Month Ledger Records' : 'Calculated 6-Month Trajectory'}
              </p>
            </div>

            {/* Metric Tabs */}
            <div className="flex items-center bg-zinc-200/70 dark:bg-zinc-900 p-1 rounded-xl gap-1 self-start sm:self-auto border border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => setActiveMetric('revenue')}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1",
                  activeMetric === 'revenue' 
                    ? "bg-emerald-600 text-white shadow-xs" 
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <DollarSign className="w-3.5 h-3.5" />
                Revenue
              </button>
              <button
                onClick={() => setActiveMetric('subscribers')}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1",
                  activeMetric === 'subscribers' 
                    ? "bg-indigo-600 text-white shadow-xs" 
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <Users className="w-3.5 h-3.5" />
                Subs
              </button>
              <button
                onClick={() => setActiveMetric('views')}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1",
                  activeMetric === 'views' 
                    ? "bg-sky-600 text-white shadow-xs" 
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <Eye className="w-3.5 h-3.5" />
                Views
              </button>
              <button
                onClick={() => setActiveMetric('rpm')}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1",
                  activeMetric === 'rpm' 
                    ? "bg-amber-600 text-white shadow-xs" 
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                )}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                RPM
              </button>
            </div>
          </div>

          {/* Quick Metric Summary Pill Ribbon */}
          {activeMetric === 'revenue' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 p-3 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800">
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">6-Mo Total</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{formatCurrency(trendStats.totalRevenue)}</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">6-Mo Average</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(trendStats.avgMonthly)}/mo</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">Peak Month</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{trendStats.peakMonth} ({formatCurrency(trendStats.peakRevenue)})</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">MoM Momentum</p>
                <div className="flex items-center gap-1">
                  {trendStats.momGrowth >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                  )}
                  <span className={cn(
                    "text-sm font-bold",
                    trendStats.momGrowth >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  )}>
                    {trendStats.momGrowth >= 0 ? `+${trendStats.momGrowth.toFixed(1)}%` : `${trendStats.momGrowth.toFixed(1)}%`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Recharts Area / Line Chart Canvas */}
          <div className="h-[210px] w-full pt-1 pb-1">
            <ResponsiveContainer width="100%" height="100%">
              {activeMetric === 'revenue' ? (
                <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#71717a" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    dy={6}
                  />
                  <YAxis 
                    stroke="#71717a" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(val) => `$${formatNumber(val)}`}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const dataPoint = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-xl text-xs space-y-1">
                            <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm border-b border-zinc-100 dark:border-zinc-800 pb-1 mb-1.5 flex items-center justify-between gap-4">
                              <span>{label} Record</span>
                              <span className="text-[10px] text-zinc-400 font-normal">{channel.name}</span>
                            </p>
                            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm flex items-center justify-between gap-3">
                              <span className="text-zinc-500 font-normal">Revenue:</span>
                              <span>{formatCurrency(dataPoint.Revenue)}</span>
                            </p>
                            <p className="text-zinc-600 dark:text-zinc-300 flex items-center justify-between gap-3">
                              <span className="text-zinc-500 font-normal">Monthly Views:</span>
                              <span className="font-semibold">{formatNumber(dataPoint.Views)}</span>
                            </p>
                            <p className="text-amber-600 dark:text-amber-400 flex items-center justify-between gap-3">
                              <span className="text-zinc-500 font-normal">Implied RPM:</span>
                              <span className="font-semibold">${dataPoint.RPM.toFixed(2)}</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#10b981', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="Revenue" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              ) : activeMetric === 'subscribers' ? (
                <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="subGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                  <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={6} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => formatNumber(val)} />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-xl text-xs">
                            <p className="text-zinc-500 dark:text-zinc-400 mb-1 font-medium">{label} Subscribers</p>
                            <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                              {new Intl.NumberFormat('en-US').format(payload[0].value as number)} Subs
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#6366f1', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  />
                  <Area type="monotone" dataKey="Subscribers" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#subGradient)" dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#ffffff' }} />
                </AreaChart>
              ) : activeMetric === 'views' ? (
                <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                  <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={6} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => formatNumber(val)} />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-xl text-xs">
                            <p className="text-zinc-500 dark:text-zinc-400 mb-1 font-medium">{label} Monthly Views</p>
                            <p className="text-sky-600 dark:text-sky-400 font-bold text-sm">
                              {formatNumber(payload[0].value as number)} Views
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#0284c7', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  />
                  <Area type="monotone" dataKey="Views" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#viewsGradient)" dot={{ r: 4, fill: '#0284c7', strokeWidth: 2, stroke: '#ffffff' }} />
                </AreaChart>
              ) : (
                <BarChart data={historicalData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} vertical={false} className="dark:stroke-zinc-800" />
                  <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={6} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-xl text-xs">
                            <p className="text-zinc-500 dark:text-zinc-400 mb-1 font-medium">{label} RPM (Rev / 1k views)</p>
                            <p className="text-amber-600 dark:text-amber-400 font-bold text-sm">
                              ${(payload[0].value as number).toFixed(2)} RPM
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="RPM" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Table Breakdown Toggle */}
          <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
            <button
              onClick={() => setShowTableBreakdown(!showTableBreakdown)}
              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-medium flex items-center gap-1 transition-colors"
            >
              {showTableBreakdown ? 'Hide Monthly Table' : 'View Monthly Table Breakdown'}
              <ArrowRight className={cn("w-3.5 h-3.5 transition-transform", showTableBreakdown && "rotate-90")} />
            </button>
            <span className="text-[11px] text-zinc-400">
              Updated {format(new Date(channel.lastUpdated), 'MMM d, yyyy')}
            </span>
          </div>

          {/* Optional Month-by-Month Detailed Table */}
          {showTableBreakdown && (
            <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 animate-in fade-in duration-150">
              <table className="w-full text-xs text-left">
                <thead className="bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-2 px-3">Month</th>
                    <th className="py-2 px-3">Revenue</th>
                    <th className="py-2 px-3">Views</th>
                    <th className="py-2 px-3">Subscribers</th>
                    <th className="py-2 px-3">RPM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {historicalData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                      <td className="py-2 px-3 font-semibold text-zinc-900 dark:text-zinc-100">{row.month}</td>
                      <td className="py-2 px-3 font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(row.Revenue)}</td>
                      <td className="py-2 px-3 text-zinc-700 dark:text-zinc-300">{formatNumber(row.Views)}</td>
                      <td className="py-2 px-3 text-zinc-700 dark:text-zinc-300">{formatNumber(row.Subscribers)}</td>
                      <td className="py-2 px-3 text-amber-600 dark:text-amber-400 font-medium">${row.RPM.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* AI Strategy Advisor & Content Blueprint Section */}
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-200 dark:border-indigo-500/20">
          <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Gemini AI Growth &amp; Content Studio
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateAIStrategy}
                disabled={isAnalyzing}
                className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {isAnalyzing ? 'Analyzing Channel...' : 'Channel Strategy'}
              </button>
            </div>
          </div>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">
            Get instant algorithmic hooks, viral topics, and monetization multipliers tailored for {channel.niche}.
          </p>

          {aiSuggestions && (
            <div className="mt-3 p-4 bg-white dark:bg-zinc-950 rounded-xl border border-indigo-200/80 dark:border-zinc-800 space-y-3">
              <div className="text-xs leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap">
                {aiSuggestions}
              </div>
              <div className="flex justify-end pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  onClick={handleAppendAIToNotes}
                  className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors flex items-center gap-1"
                >
                  Append suggestions to notes <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Strategy Notes */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Strategy Notes</h3>
            <div className="flex items-center gap-2 text-xs font-medium h-5">
              {isSaving && (
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 animate-pulse">
                  <Save className="w-3.5 h-3.5" /> Saving...
                </span>
              )}
              {!isSaving && saveSuccess && (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 transition-opacity">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>
          </div>
          <div className="relative">
            <textarea
              className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 text-zinc-900 dark:text-zinc-100 text-sm leading-relaxed min-h-[140px] resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:italic placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              placeholder="Write your rich strategy notes here... (Auto-saves continuously)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              spellCheck={false}
            />
          </div>
        </div>

        {/* Footer info & Delete */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              Status: 
              <span className={cn(
                "font-medium px-2 py-0.5 rounded flex items-center gap-1.5",
                channel.isMonetized ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10 border border-emerald-200 dark:border-transparent" : "text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-400/10 border border-rose-200 dark:border-transparent"
              )}>
                <span className={cn("w-1.5 h-1.5 rounded-full inline-block", channel.isMonetized ? "bg-emerald-500 dark:bg-emerald-400" : "bg-rose-500 dark:bg-rose-400")}></span>
                {channel.isMonetized ? 'Monetized' : 'Not Monetized'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Last Updated: {format(new Date(channel.lastUpdated), 'MMM d, yyyy')}
            </div>
          </div>

          {onDelete && (
            <div>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-rose-600 dark:text-rose-400 font-medium">Delete channel?</span>
                  <button
                    onClick={() => {
                      onDelete(channel.id);
                      onClose();
                    }}
                    className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs font-semibold hover:bg-rose-700 transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded text-xs hover:bg-zinc-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Channel
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}


