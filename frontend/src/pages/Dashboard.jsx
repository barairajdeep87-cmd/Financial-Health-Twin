import React, { useState, useEffect } from 'react';

export default function Dashboard({ setActiveTab, triggerReload }) {
  const [summary, setSummary] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleTxCount, setVisibleTxCount] = useState(4);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [summaryRes, timelineRes] = await Promise.all([
        fetch('http://localhost:8000/api/dashboard/summary', { headers }),
        fetch('http://localhost:8000/api/dashboard/networth-timeline', { headers })
      ]);

      if (!summaryRes.ok || !timelineRes.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const summaryData = await summaryRes.json();
      const timelineData = await timelineRes.json();

      setSummary(summaryData);
      setTimeline(timelineData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [triggerReload]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-secondary font-bold font-headline-md animate-pulse">Loading core metrics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-xl bg-error-container text-on-error-container rounded-xl m-lg border border-error/20 text-left">
        <h3 className="font-bold font-headline-md mb-xs">Data Fetch Error</h3>
        <p className="font-body-md">{error}</p>
        <button onClick={fetchDashboardData} className="mt-md px-lg py-sm bg-primary text-white rounded-lg font-label-md">
          Retry Connection
        </button>
      </div>
    );
  }

  // Calculate Net Worth Change
  const latestNetWorth = summary?.net_worth || 1248500;
  const accountsCount = summary?.accounts?.length || 0;

  return (
    <div className="space-y-lg text-left">
      {/* Hero Section: Twin Status & Net Worth */}
      <section className="grid grid-cols-12 gap-lg">
        <div className="col-span-12 lg:col-span-8 glass-panel rounded-xl p-xl flex flex-col md:flex-row gap-xl items-center relative overflow-hidden">
          <div className="absolute inset-0 ai-shimmer opacity-10 pointer-events-none"></div>
          
          <div className="flex-1 space-y-md relative z-10 w-full">
            <div className="flex items-center gap-xs">
              <span className="w-2 h-2 bg-secondary rounded-full ai-pulse"></span>
              <span className="font-label-md text-label-md text-secondary tracking-widest uppercase font-semibold">Financial Twin Status</span>
            </div>
            <h3 className="font-display-lg text-display-lg text-primary">Active &amp; Synced</h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              Your AI twin is currently analyzing {accountsCount} linked financial accounts. All credentials and transactions are end-to-end encrypted.
            </p>
            <div className="flex gap-md pt-md">
              <button onClick={() => setActiveTab('reports')} className="bg-secondary hover:bg-on-secondary-container text-white px-lg py-md rounded-lg font-label-md flex items-center gap-xs transition-colors active:scale-95">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                Optimize Twin
              </button>
              <button onClick={() => setActiveTab('ingestion')} className="border border-outline px-lg py-md rounded-lg font-label-md hover:bg-surface-container-low transition-colors">
                View Ingest Logs
              </button>
            </div>
          </div>

          <div className="w-full md:w-80 h-48 glass-panel bg-white/40 rounded-lg p-md border-none flex flex-col justify-between relative z-10">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant">Real-time Net Worth</p>
              <div className="flex items-baseline gap-xs mt-xs">
                <h4 className="font-display-lg text-[32px] text-primary font-bold">
                  ${latestNetWorth.toLocaleString()}
                </h4>
                <span className="text-secondary font-label-md flex items-center font-bold">
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  2.4%
                </span>
              </div>
            </div>
            
            {/* Sparkline Graph: Rendered with dynamic divs representing timelines */}
            <div className="h-16 flex items-end gap-[2px] pt-xs">
              {timeline.map((point, index) => {
                // Calculate height ratio based on min/max of dataset
                const values = timeline.map(t => t.value);
                const minVal = Math.min(...values) * 0.99;
                const maxVal = Math.max(...values);
                const heightPct = Math.max(10, ((point.value - minVal) / (maxVal - minVal)) * 100);
                const isLatest = index === timeline.length - 1;
                
                return (
                  <div
                    key={point.interval}
                    title={`${point.interval}: $${point.value.toLocaleString()}`}
                    className={`flex-1 rounded-t-sm transition-all duration-500 cursor-pointer ${
                      isLatest ? 'bg-secondary' : 'bg-secondary/25 hover:bg-secondary/40'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Side Widget: Goal Progress */}
        <div className="col-span-12 lg:col-span-4 bg-primary-container rounded-xl p-xl text-white flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-lg">
              <h4 className="font-headline-md text-headline-md">Goal Progress</h4>
              <span className="material-symbols-outlined text-surface-container-highest">flag</span>
            </div>
            <div className="space-y-xl">
              {summary?.goals?.map((goal) => (
                <div key={goal.id}>
                  <div className="flex justify-between mb-xs">
                    <span className="font-label-md text-label-md text-surface-dim">{goal.name}</span>
                    <span className="font-label-md text-label-md text-secondary-fixed font-bold">{goal.percentage}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-secondary-fixed h-full transition-all duration-700" 
                      style={{ width: `${goal.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setActiveTab('reports')} className="w-full mt-xl border border-white/20 py-md rounded-lg font-label-md hover:bg-white/5 transition-colors">
            Edit Goal Assets
          </button>
        </div>
      </section>

      {/* Vital Signs Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
        {/* Cash Flow */}
        <div className="bg-white border border-outline-variant p-lg rounded-xl hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-md">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-tighter font-semibold">Cash Flow</span>
            <span className="material-symbols-outlined text-secondary">swap_horiz</span>
          </div>
          <div className="space-y-xs">
            <p className="font-tabular-nums text-[24px] font-bold text-primary">+$12,450.00</p>
            <div className="flex items-center gap-xs text-[12px]">
              <span className="text-secondary font-bold">▲ 12%</span>
              <span className="text-on-surface-variant">vs last month</span>
            </div>
          </div>
          <div className="mt-lg pt-md border-t border-outline-variant flex justify-between">
            <div>
              <p className="text-[10px] text-on-surface-variant uppercase">Monthly Income</p>
              <p className="font-label-md text-primary font-bold">$18.2k</p>
            </div>
            <div>
              <p className="text-[10px] text-on-surface-variant uppercase">Expenses</p>
              <p className="font-label-md text-primary font-bold">$5.8k</p>
            </div>
          </div>
        </div>

        {/* Portfolio Health */}
        <div className="bg-white border border-outline-variant p-lg rounded-xl hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex justify-between items-start mb-md">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-tighter font-semibold">Portfolio Health</span>
            <div className="px-xs py-[2px] glass-panel bg-tertiary-fixed-dim/20 rounded border-none text-[10px] font-bold text-on-tertiary-fixed-variant">AI SCORE</div>
          </div>
          <div className="flex items-end gap-md">
            <h5 className="font-display-lg text-[48px] text-primary leading-none font-bold">92</h5>
            <p className="font-label-md text-secondary mb-xs font-semibold">Excellent</p>
          </div>
          <div className="mt-md">
            <div className="w-full bg-surface-container h-1 rounded-full overflow-hidden">
              <div className="bg-secondary h-full w-[92%]"></div>
            </div>
          </div>
          <p className="text-[12px] text-on-surface-variant mt-md italic">Diversification is optimal for current volatility.</p>
        </div>

        {/* Spending DNA */}
        <div className="bg-white border border-outline-variant p-lg rounded-xl hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-md">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-tighter font-semibold">Spending DNA</span>
            <span className="material-symbols-outlined text-tertiary">fingerprint</span>
          </div>
          <div className="space-y-sm">
            <div className="flex items-center gap-sm">
              <div className="w-3 h-3 rounded-full bg-primary"></div>
              <span className="font-label-md text-label-md flex-1">Fixed Needs</span>
              <span className="font-label-md font-bold">45%</span>
            </div>
            <div className="flex items-center gap-sm">
              <div className="w-3 h-3 rounded-full bg-secondary"></div>
              <span className="font-label-md text-label-md flex-1">Investments</span>
              <span className="font-label-md font-bold">35%</span>
            </div>
            <div className="flex items-center gap-sm">
              <div className="w-3 h-3 rounded-full bg-tertiary-fixed-dim"></div>
              <span className="font-label-md text-label-md flex-1">Lifestyle</span>
              <span className="font-label-md font-bold">20%</span>
            </div>
          </div>
        </div>

        {/* Debt Progress */}
        <div className="bg-white border border-outline-variant p-lg rounded-xl hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-md">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-tighter font-semibold">Debt Progress</span>
            <span className="material-symbols-outlined text-error">account_balance_wallet</span>
          </div>
          <div className="space-y-xs">
            <p className="font-tabular-nums text-[24px] font-bold text-primary">$42,100</p>
            <p className="text-[12px] text-on-surface-variant">Mortgage &amp; Auto Loans</p>
          </div>
          <div className="mt-lg">
            <div className="flex justify-between text-[11px] mb-xs uppercase font-bold text-on-surface-variant">
              <span>Paid (60%)</span>
              <span>Remaining</span>
            </div>
            <div className="flex h-2 rounded-full overflow-hidden bg-surface-container">
              <div className="bg-secondary-fixed-dim w-[60%]"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Lower Section: Alerts & Detailed View */}
      <section className="grid grid-cols-12 gap-lg">
        {/* Anomaly Alerts */}
        <div className="col-span-12 lg:col-span-4 space-y-lg">
          <div className="flex justify-between items-center">
            <h4 className="font-headline-md text-headline-md font-bold">AI Insights</h4>
            <span onClick={() => setActiveTab('advisor')} className="text-secondary font-label-md cursor-pointer hover:underline">Ask Advisor</span>
          </div>
          <div className="space-y-md">
            {summary?.insights?.map((insight) => (
              <div key={insight.id} className={`p-md glass-panel rounded-lg border-l-4 ${
                insight.border_color === 'error' ? 'border-error' : 
                insight.border_color === 'secondary' ? 'border-secondary' : 'border-tertiary'
              } flex gap-md`}>
                <div className={`w-10 h-10 ${
                  insight.border_color === 'error' ? 'bg-error/10 text-error' : 
                  insight.border_color === 'secondary' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'
                } rounded-full flex items-center justify-center shrink-0`}>
                  <span className="material-symbols-outlined">{insight.icon}</span>
                </div>
                <div>
                  <p className="font-label-md text-label-md font-bold text-primary">{insight.title}</p>
                  <p className="text-body-sm text-on-surface-variant text-sm mt-xs">{insight.message}</p>
                  {insight.type === 'anomaly' && (
                    <div className="mt-md flex gap-xs">
                      <button className="text-[12px] bg-primary text-white px-md py-xs rounded hover:opacity-90 active:scale-95 transition-all">Flag Charge</button>
                      <button className="text-[12px] border border-outline px-md py-xs rounded hover:bg-surface-container-low transition-colors">Dismiss</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="col-span-12 lg:col-span-8 bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
          <div>
            <div className="p-lg border-b border-outline-variant flex justify-between items-center">
              <h4 className="font-headline-md text-headline-md font-bold">Recent Transactions</h4>
              <div className="flex gap-md">
                <button className="text-on-surface-variant flex items-center gap-xs font-semibold hover:text-primary transition-colors">
                  <span className="material-symbols-outlined text-[18px]">filter_list</span>
                  Filter
                </button>
              </div>
            </div>
            
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-label-md text-[12px] text-on-surface-variant uppercase tracking-wider">
                <tr>
                  <th className="px-lg py-md">Entity</th>
                  <th className="px-lg py-md">Category</th>
                  <th className="px-lg py-md">Date</th>
                  <th className="px-lg py-md text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body-sm">
                {summary?.transactions?.slice(0, visibleTxCount).map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-low transition-colors group">
                    <td className="px-lg py-md">
                      <div className="flex items-center gap-md">
                        <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px]">
                            {tx.category === 'Lifestyle' ? 'shopping_bag' : 
                             tx.category === 'Salary' ? 'work' : 
                             tx.category === 'Dining' ? 'restaurant' : 
                             tx.category === 'Housing' ? 'bolt' : 
                             tx.category === 'Transport' ? 'directions_car' : 'credit_card'}
                          </span>
                        </div>
                        <span className="font-bold text-primary">{tx.entity}</span>
                      </div>
                    </td>
                    <td className="px-lg py-md">
                      <span className={`px-xs py-[2px] rounded text-[11px] ${
                        tx.category === 'Salary' 
                          ? 'bg-secondary/10 text-secondary' 
                          : 'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                        {tx.category}
                      </span>
                    </td>
                    <td className="px-lg py-md text-on-surface-variant">{tx.date}</td>
                    <td className={`px-lg py-md text-right font-bold font-tabular-nums ${
                      tx.amount < 0 ? 'text-error' : 'text-secondary'
                    }`}>
                      {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-md bg-surface-container-low flex justify-center border-t border-outline-variant">
            {visibleTxCount < (summary?.transactions?.length || 0) ? (
              <button 
                onClick={() => setVisibleTxCount(prev => prev + 4)}
                className="font-label-md text-label-md text-on-surface-variant hover:text-primary font-bold"
              >
                Load More History
              </button>
            ) : (
              <button 
                onClick={() => setVisibleTxCount(4)}
                className="font-label-md text-label-md text-on-surface-variant hover:text-primary font-bold"
              >
                Show Less
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Contextual Floating Action Button */}
      <button 
        onClick={() => setActiveTab('advisor')} 
        className="fixed bottom-lg right-lg w-14 h-14 twin-gradient text-white rounded-full shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-50 hover:shadow-xl"
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
          bolt
        </span>
      </button>
    </div>
  );
}
