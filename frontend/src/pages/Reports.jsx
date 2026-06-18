import React, { useState, useEffect } from 'react';

export default function Reports({ onActionTriggered, triggerReload }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const fetchReportsData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const response = await fetch('http://localhost:8000/api/reports/vital-signs', { headers });
      if (!response.ok) throw new Error('Failed to fetch reports');

      const resData = await response.json();
      setData(resData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [triggerReload]);

  const handleToggleChecklist = async (id) => {
    setTogglingId(id);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/api/reports/tax-checklist/${id}/toggle`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Checklist toggle failed');
      
      // Update local state and trigger global reload to update score in sidebar/header
      await fetchReportsData();
      onActionTriggered(); 
    } catch (err) {
      alert(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-secondary font-bold font-headline-md animate-pulse">Computing vital sign reports...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-xl bg-error-container text-on-error-container rounded-xl m-lg border border-error/20 text-left">
        <h3 className="font-bold font-headline-md mb-xs">Data Fetch Error</h3>
        <p className="font-body-md">{error}</p>
        <button onClick={fetchReportsData} className="mt-md px-lg py-sm bg-primary text-white rounded-lg font-label-md">
          Retry Connection
        </button>
      </div>
    );
  }

  const { circular_progress, health_factors, radar_data, cash_flow_bars, tax_checklist, asset_allocation, financial_freedom_date } = data;

  // Calculate SVG stroke offset for Health Score Circle
  // Circumference of radius 88 is 2 * pi * 88 = 552.9
  const score = circular_progress.score;
  const maxScore = circular_progress.max;
  const strokeDashoffset = 552.9 - (score / maxScore) * 552.9;

  return (
    <div className="space-y-lg text-left">
      {/* Score Hero Section */}
      <div className="grid grid-cols-12 gap-lg">
        {/* Circle Score Card */}
        <div className="col-span-12 lg:col-span-5 bg-surface-container-lowest p-xl rounded-xl border border-outline-variant relative overflow-hidden flex flex-col justify-center items-center text-center min-h-[290px]">
          <div className="absolute top-0 right-0 p-md">
            <div className="glass px-sm py-1 rounded-full text-[12px] font-bold text-secondary flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              AI Confidence: 98%
            </div>
          </div>
          <h3 className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant mb-xs font-semibold">Monthly Health Score</h3>
          
          <div className="relative mt-md">
            <svg className="w-48 h-48 transform -rotate-90">
              <circle className="text-surface-container-high" cx="96" cy="96" fill="transparent" r="88" stroke="currentColor" strokeWidth="12"></circle>
              <circle 
                className="text-secondary transition-all duration-1000 ease-out" 
                cx="96" 
                cy="96" 
                fill="transparent" 
                r="88" 
                stroke="currentColor" 
                strokeDasharray="552.9" 
                strokeDashoffset={strokeDashoffset} 
                strokeLinecap="round" 
                strokeWidth="12"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display-lg text-display-lg leading-none font-bold text-primary">{score}</span>
              <span className="font-label-md text-label-md text-on-surface-variant mt-xs">/ 100</span>
            </div>
          </div>
          <p className="mt-md font-body-md text-body-md text-on-surface-variant max-w-xs">
            {circular_progress.advice}
          </p>
        </div>

        {/* Health Factors Grid */}
        <div className="col-span-12 lg:col-span-7 grid grid-cols-2 gap-md">
          {health_factors.map((factor) => (
            <div key={factor.name} className="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant relative group hover:border-secondary transition-colors overflow-hidden flex flex-col justify-between min-h-[135px]">
              <div className="flex justify-between items-start">
                <div className={`p-xs bg-surface-container-low rounded-lg ${
                  factor.color === 'secondary' ? 'text-secondary' :
                  factor.color === 'error' ? 'text-error' :
                  factor.color === 'primary' ? 'text-primary' : 'text-on-tertiary-container'
                }`}>
                  <span className="material-symbols-outlined">{factor.icon}</span>
                </div>
                <span className={`font-tabular-nums text-sm font-bold ${
                  factor.color === 'secondary' ? 'text-secondary' :
                  factor.color === 'error' ? 'text-error' : 'text-on-surface-variant'
                }`}>{factor.delta}</span>
              </div>
              <div className="mt-md">
                <p className="font-label-md text-label-md text-on-surface-variant mb-base font-semibold">{factor.name}</p>
                <p className="font-headline-md text-headline-md font-bold text-primary">{factor.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytical Charts Row */}
      <div className="grid grid-cols-12 gap-lg">
        {/* Spending DNA Radar SVG */}
        <div className="col-span-12 lg:col-span-4 bg-surface-container-lowest p-lg rounded-xl border border-outline-variant flex flex-col justify-between min-h-[360px]">
          <div className="flex justify-between items-center mb-md">
            <h4 className="font-headline-md text-headline-md text-[18px] font-bold">Spending DNA</h4>
            <span className="material-symbols-outlined text-outline cursor-help" title="AI analysis of your categorical spending habits">info</span>
          </div>
          <div className="relative w-full aspect-square flex items-center justify-center max-h-[220px]">
            <svg className="w-full h-full max-w-[200px]" viewBox="0 0 200 200">
              <polygon className="radar-grid" points="100,20 180,100 100,180 20,100"></polygon>
              <polygon className="radar-grid" points="100,40 160,100 100,160 40,100"></polygon>
              <polygon className="radar-grid" points="100,60 140,100 100,140 60,100"></polygon>
              <polygon className="radar-area" points={radar_data.points}></polygon>
              
              <text className="text-[10px] fill-on-surface-variant font-label-md font-bold" textAnchor="middle" x="100" y="15">Necessities</text>
              <text className="text-[10px] fill-on-surface-variant font-label-md font-bold" textAnchor="start" x="175" y="105">Lifestyle</text>
              <text className="text-[10px] fill-on-surface-variant font-label-md font-bold" textAnchor="middle" x="100" y="195">Investment</text>
              <text className="text-[10px] fill-on-surface-variant font-label-md font-bold" textAnchor="end" x="25" y="105">Debt</text>
            </svg>
          </div>
          <div className="mt-md space-y-xs pt-md border-t border-outline-variant">
            <div className="flex justify-between text-body-sm">
              <span className="text-on-surface-variant">Lifestyle Flexibility</span>
              <span className="font-bold text-secondary">Optimal (Low Flex)</span>
            </div>
            <div className="flex justify-between text-body-sm">
              <span className="text-on-surface-variant">Investment Velocity</span>
              <span className="font-bold text-primary">Accelerating</span>
            </div>
          </div>
        </div>

        {/* Cash Flow stacked columns */}
        <div className="col-span-12 lg:col-span-8 bg-surface-container-lowest p-lg rounded-xl border border-outline-variant flex flex-col justify-between min-h-[360px]">
          <div className="flex justify-between items-center mb-md">
            <h4 className="font-headline-md text-headline-md text-[18px] font-bold">Cash Flow Projections</h4>
            <div className="flex gap-md">
              <div className="flex items-center gap-xs">
                <div className="w-3 h-3 rounded-full bg-secondary"></div>
                <span className="text-[12px] text-on-surface-variant">Inflow</span>
              </div>
              <div className="flex items-center gap-xs">
                <div className="w-3 h-3 rounded-full bg-surface-container-highest"></div>
                <span className="text-[12px] text-on-surface-variant">Outflow</span>
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between h-48 gap-sm lg:gap-md pt-lg">
            {cash_flow_bars.map((bar) => {
              const inflowPct = bar.inflow;
              const outflowPct = bar.outflow;
              return (
                <div key={bar.month} className="flex-1 flex flex-col items-center gap-xs">
                  <div className={`w-full flex flex-col justify-end h-36 relative ${bar.forecast ? 'border-x border-dashed border-secondary/40 px-[2px]' : ''}`}>
                    <div 
                      className={`w-full bg-surface-container-highest rounded-t-sm transition-all duration-700`}
                      style={{ height: `${outflowPct}%` }}
                    />
                    <div 
                      className={`w-full bg-secondary rounded-b-sm transition-all duration-700 ${bar.forecast ? 'opacity-80' : ''}`}
                      style={{ height: `${inflowPct}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-label-md mt-sm font-semibold ${bar.forecast ? 'text-secondary font-bold' : 'text-on-surface-variant'}`}>
                    {bar.month}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-md p-md twin-ai-layer rounded-lg border border-primary/10 flex items-start gap-md">
            <span className="material-symbols-outlined text-on-tertiary-container">lightbulb</span>
            <p className="text-body-sm text-on-surface-variant">
              <strong>Twin Prediction:</strong> Expected bonus in March could increase net worth by 8.4%. Consider moving 40% of surplus to Equity Funds for 80C compliance.
            </p>
          </div>
        </div>
      </div>

      {/* Tax & Deep Dive Section */}
      <div className="grid grid-cols-12 gap-lg">
        {/* Tax Checklist */}
        <div className="col-span-12 lg:col-span-6 bg-surface-container-lowest p-lg rounded-xl border border-outline-variant">
          <div className="flex items-center gap-md mb-xl">
            <span className="material-symbols-outlined text-secondary">verified_user</span>
            <h4 className="font-headline-md text-headline-md text-[18px] font-bold">Tax Optimization Checklist</h4>
          </div>
          
          <div className="space-y-md">
            {tax_checklist.map((item) => (
              <div 
                key={item.id} 
                onClick={() => handleToggleChecklist(item.id)}
                className={`flex items-start gap-md p-md rounded-lg border transition-all cursor-pointer group ${
                  item.is_completed 
                    ? 'bg-surface-container-low/50 border-outline-variant/30' 
                    : 'hover:bg-surface-container-low border-transparent hover:border-outline-variant'
                }`}
              >
                <button 
                  disabled={togglingId === item.id}
                  className={`mt-1 w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${
                    item.is_completed 
                      ? 'bg-secondary border-secondary text-white' 
                      : 'border-outline group-hover:border-secondary'
                  }`}
                >
                  {item.is_completed && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
                
                <div className="flex-1">
                  <p className={`font-label-md text-label-md font-bold mb-base ${
                    item.is_completed ? 'text-on-surface-variant/50 line-through' : 'text-primary'
                  }`}>{item.item_name}</p>
                  <p className={`text-body-sm text-sm ${
                    item.is_completed ? 'text-on-surface-variant/40' : 'text-on-surface-variant'
                  }`}>{item.description}</p>
                </div>
                
                <span className={`font-tabular-nums text-[12px] font-bold ${
                  item.is_completed ? 'text-on-surface-variant/50' : 'text-secondary'
                }`}>
                  {item.is_completed ? 'COMPLETED' : `SAVE $${item.deduction_amount.toLocaleString()}`}
                </span>
              </div>
            ))}
          </div>

          <button className="w-full mt-lg py-md border border-secondary text-secondary rounded-lg font-label-md text-label-md hover:bg-secondary/5 transition-all font-bold">
            Generate Tax Optimization PDF
          </button>
        </div>

        {/* Detailed Breakdown & FIRE */}
        <div className="col-span-12 lg:col-span-6 space-y-md">
          {/* Asset Allocation progress strip */}
          <div className="bg-surface-container-lowest p-lg rounded-xl border border-outline-variant">
            <h4 className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-lg font-semibold">Asset Allocation (Twin Recommendation)</h4>
            
            <div className="flex h-8 w-full rounded-full overflow-hidden mb-lg">
              {asset_allocation.map((asset) => (
                <div 
                  key={asset.name}
                  className={`h-full ${
                    asset.color === 'secondary' ? 'bg-secondary' :
                    asset.color === 'on-tertiary-container' ? 'bg-on-tertiary-container' :
                    asset.color === 'surface-dim' ? 'bg-surface-dim' : 'bg-inverse-surface'
                  }`}
                  style={{ width: `${asset.value}%` }}
                  title={`${asset.name}: ${asset.value}%`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-md text-sm font-semibold">
              {asset_allocation.map((asset) => (
                <div key={asset.name} className="flex items-center gap-sm">
                  <div className={`w-3 h-3 rounded-full ${
                    asset.color === 'secondary' ? 'bg-secondary' :
                    asset.color === 'on-tertiary-container' ? 'bg-on-tertiary-container' :
                    asset.color === 'surface-dim' ? 'bg-surface-dim' : 'bg-inverse-surface'
                  }`} />
                  <span className="text-on-surface-variant">{asset.name}: {asset.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Core Freedom Date */}
          <div className="bg-primary text-on-primary p-lg rounded-xl border border-outline relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center gap-md mb-md">
                <span className="material-symbols-outlined text-secondary-fixed">auto_awesome</span>
                <h4 className="font-headline-md text-headline-md text-[18px] font-bold text-white">Financial Freedom Date</h4>
              </div>
              <p className="font-display-lg text-display-lg mb-base text-secondary-fixed font-bold">{financial_freedom_date}</p>
              <p className="text-body-sm opacity-80 text-sm">Based on current trajectory, you will reach your corpus goal in 18 years and 10 months.</p>
              
              <button className="mt-lg text-secondary-fixed font-label-md text-label-md flex items-center gap-xs hover:gap-md transition-all font-bold">
                Simulate faster retirement <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
            
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
