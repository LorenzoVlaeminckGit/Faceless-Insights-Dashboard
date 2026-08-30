import { useState, useMemo } from 'react';
import { NICHE_BENCHMARKS } from '../data/benchmarks';
import { Calculator, DollarSign, TrendingUp, Target, Layers, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { formatCurrency, formatNumber } from '../lib/utils';

export function RPMCalculator() {
  const [selectedNicheIndex, setSelectedNicheIndex] = useState(0);
  const [customViews, setCustomViews] = useState(500000);
  const [customRpm, setCustomRpm] = useState<number | null>(null);
  const [sponsorshipMultiplier, setSponsorshipMultiplier] = useState(1.3); // 30% additional from sponsors/affiliates
  
  // Goal Simulator
  const [targetIncome, setTargetIncome] = useState(5000);
  const [activeTab, setActiveTab] = useState<'calculator' | 'goals' | 'benchmarks'>('calculator');

  const currentBenchmark = NICHE_BENCHMARKS[selectedNicheIndex];
  const activeRpm = customRpm !== null ? customRpm : currentBenchmark.avgRpm;

  // AdSense projection
  const estimatedAdRevenue = useMemo(() => {
    return (customViews / 1000) * activeRpm;
  }, [customViews, activeRpm]);

  const totalEstimatedRevenue = useMemo(() => {
    return estimatedAdRevenue * sponsorshipMultiplier;
  }, [estimatedAdRevenue, sponsorshipMultiplier]);

  // Goal calculations
  const requiredViewsForGoal = useMemo(() => {
    if (activeRpm <= 0) return 0;
    const adGoal = targetIncome / sponsorshipMultiplier;
    return (adGoal / activeRpm) * 1000;
  }, [targetIncome, activeRpm, sponsorshipMultiplier]);

  const requiredVideosPerMonth = useMemo(() => {
    // Assume average 35,000 views per video for mature faceless channel
    const avgViewsPerVideo = 35000;
    return Math.ceil(requiredViewsForGoal / avgViewsPerVideo);
  }, [requiredViewsForGoal]);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xs mb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Niche RPM &amp; Revenue Projection Engine
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Simulate AdSense earnings, sponsor multipliers, and calculate view targets for your faceless portfolio
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700/60 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'calculator'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            Revenue Simulator
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'goals'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            Goal Reverse-Engineer
          </button>
          <button
            onClick={() => setActiveTab('benchmarks')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'benchmarks'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            Niche Benchmarks
          </button>
        </div>
      </div>

      {activeTab === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Form */}
          <div className="lg:col-span-7 space-y-5">
            {/* Niche Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                Select Content Niche:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {NICHE_BENCHMARKS.map((b, idx) => (
                  <button
                    key={b.niche}
                    onClick={() => {
                      setSelectedNicheIndex(idx);
                      setCustomRpm(null); // Reset custom RPM when niche changes
                    }}
                    className={`p-2.5 rounded-xl text-left border transition-all ${
                      selectedNicheIndex === idx
                        ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold shadow-xs'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 text-zinc-700 dark:text-zinc-400 hover:border-zinc-300'
                    }`}
                  >
                    <span className="text-xs block line-clamp-1">{b.niche}</span>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">
                      ~${b.avgRpm}/1k
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Monthly Views Slider & Input */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Target Monthly Views:
                </label>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                  {formatNumber(customViews)} views/mo
                </span>
              </div>
              <input
                type="range"
                min={25000}
                max={10000000}
                step={25000}
                value={customViews}
                onChange={(e) => setCustomViews(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                <span>25K</span>
                <span>1M</span>
                <span>5M</span>
                <span>10M+</span>
              </div>
            </div>

            {/* Custom RPM Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Estimated RPM ($ per 1,000 views):
                </label>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  ${activeRpm.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={40.0}
                step={0.5}
                value={activeRpm}
                onChange={(e) => setCustomRpm(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                <span>$1.00 (Gaming/Casual)</span>
                <span>$15.00 (Tech/AI)</span>
                <span>$40.00 (High-Ticket Finance)</span>
              </div>
            </div>

            {/* Monetization Mix Multiplier */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                Monetization Mix (Sponsorships &amp; Affiliates):
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'AdSense Only', value: 1.0, desc: 'Pure ad revenue' },
                  { label: 'Ads + Affiliates', value: 1.3, desc: '+30% bonus' },
                  { label: 'Full Stack (Ads+Sponsors)', value: 1.7, desc: '+70% bonus' }
                ].map(tier => (
                  <button
                    key={tier.label}
                    onClick={() => setSponsorshipMultiplier(tier.value)}
                    className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                      sponsorshipMultiplier === tier.value
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    <span className="block font-medium">{tier.label}</span>
                    <span className="text-[10px] opacity-75">{tier.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Outcome Projection Cards */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 bg-gradient-to-br from-indigo-500/5 via-emerald-500/5 to-transparent border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Projected Total Monthly Income
              </span>
              <div className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight my-2">
                {formatCurrency(totalEstimatedRevenue)}
                <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400 ml-2">/ month</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Annual Run-Rate: <strong>{formatCurrency(totalEstimatedRevenue * 12)} / year</strong>
              </p>

              {/* Breakdown */}
              <div className="mt-6 space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800/80 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-600 dark:text-zinc-400">Base AdSense Revenue:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">{formatCurrency(estimatedAdRevenue)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-600 dark:text-zinc-400">Affiliate &amp; Brand Sponsorships:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    +{formatCurrency(totalEstimatedRevenue - estimatedAdRevenue)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-600 dark:text-zinc-400">Selected Niche:</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">{currentBenchmark.niche}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-600 dark:text-zinc-400">Faceless Viability Rating:</span>
                  <span className="font-semibold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    {currentBenchmark.facelessViability}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              💡 <strong>Top Sponsors in {currentBenchmark.niche}:</strong> {currentBenchmark.topSponsorshipTypes.join(', ')}.
            </div>
          </div>
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                What is your target monthly income?
              </label>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[1000, 3000, 5000, 10000, 20000, 50000].map(val => (
                  <button
                    key={val}
                    onClick={() => setTargetIncome(val)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      targetIncome === val
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    ${val.toLocaleString()} / mo
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">$</span>
                <input
                  type="number"
                  value={targetIncome}
                  onChange={(e) => setTargetIncome(Math.max(100, Number(e.target.value)))}
                  className="w-full pl-8 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                Assumed Niche &amp; RPM:
              </label>
              <select
                value={selectedNicheIndex}
                onChange={(e) => setSelectedNicheIndex(Number(e.target.value))}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 font-medium"
              >
                {NICHE_BENCHMARKS.map((b, i) => (
                  <option key={b.niche} value={i}>
                    {b.niche} (RPM ~${b.avgRpm})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Goal Blueprint Result */}
          <div className="p-6 bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Target className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                Blueprint to Hit ${targetIncome.toLocaleString()} / Month
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                <span className="text-[11px] text-zinc-500 block mb-1">Required Monthly Views</span>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                  {formatNumber(Math.round(requiredViewsForGoal))}
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                <span className="text-[11px] text-zinc-500 block mb-1">Estimated Uploads / Mo</span>
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                  ~{requiredVideosPerMonth} videos
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                Posting Cadence: <strong>{Math.max(1, Math.round(requiredVideosPerMonth / 4))} videos per week</strong>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                Target average views per video: <strong>~35,000 views</strong>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                Audience Tier: <strong>{currentBenchmark.audienceDemographics}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'benchmarks' && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-4">Niche</th>
                <th className="py-3 px-4">RPM Range</th>
                <th className="py-3 px-4">Average RPM</th>
                <th className="py-3 px-4">Sponsor Match</th>
                <th className="py-3 px-4">Faceless Suitability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {NICHE_BENCHMARKS.map((b) => (
                <tr key={b.niche} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {b.niche}
                  </td>
                  <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-300">
                    ${b.rpmMin.toFixed(1)} - ${b.rpmMax.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ${b.avgRpm.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                    {b.topSponsorshipTypes.slice(0, 2).join(', ')}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded font-semibold text-[11px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                      {b.facelessViability}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
