import React, { useState, useEffect, useRef } from 'react';

export default function Advisor({ preFilledQuery, setPreFilledQuery, onActionTriggered }) {
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Scenario Modeling State
  const [activeScenario, setActiveScenario] = useState('fire');
  const [scenarioData, setScenarioData] = useState(null);
  const [scenarioLoading, setScenarioLoading] = useState(false);

  const chatFeedEndRef = useRef(null);

  const fetchChatAndScenario = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Load chat history
      const chatRes = await fetch('http://localhost:8000/api/advisor/chat', { headers });
      if (!chatRes.ok) throw new Error('Failed to load chat history');
      const chatData = await chatRes.json();
      setMessages(chatData);

      // Load default scenario (FIRE)
      await runScenario('fire');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const runScenario = async (type) => {
    setActiveScenario(type);
    setScenarioLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8000/api/advisor/scenario', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ scenario_type: type })
      });
      if (!res.ok) throw new Error('Failed to run scenario');
      const data = await res.json();
      setScenarioData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setScenarioLoading(false);
    }
  };

  useEffect(() => {
    fetchChatAndScenario();
  }, []);

  // Handle prefilled search queries from header
  useEffect(() => {
    if (preFilledQuery) {
      setChatInput(preFilledQuery);
      submitMessage(preFilledQuery);
      setPreFilledQuery(''); // clear
    }
  }, [preFilledQuery]);

  // Scroll chat feed
  useEffect(() => {
    chatFeedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const submitMessage = async (queryText) => {
    const textToSend = queryText || chatInput;
    if (!textToSend.trim()) return;

    setChatLoading(true);
    if (!queryText) setChatInput('');

    // Append user message locally first
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/advisor/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query: textToSend })
      });

      if (!response.ok) throw new Error('Failed to submit message to AI');

      const data = await response.json();
      
      // Append AI response
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: data.reply,
        timestamp: data.timestamp
      };
      setMessages(prev => [...prev, aiMsg]);
      
      // Check if query triggers scenario modeling updates
      const q = textToSend.toLowerCase();
      if (q.includes('job loss') || q.includes('emergency')) {
        await runScenario('job_loss');
      } else if (q.includes('car') || q.includes('vehicle')) {
        await runScenario('car');
      } else if (q.includes('investment') || q.includes('real estate')) {
        await runScenario('new_investment');
      }

      onActionTriggered(); // update score, database state
    } catch (err) {
      alert(err.message);
    } finally {
      setChatLoading(false);
    }
  };

  const handleScenarioClick = async (type, desc) => {
    await runScenario(type);
    // Send a message to the advisor to trigger chat update
    await submitMessage(`Simulate scenario: ${desc}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-secondary font-bold font-headline-md animate-pulse">Syncing AI Core Graph...</div>
      </div>
    );
  }

  // Draw SVG lines representing current trajectory vs scenario trajectory
  // Coordinates limits: width 350, height 120
  // Values are typically scaled to fit the SVG coordinates
  const renderSVGChart = () => {
    if (!scenarioData) return null;
    const { path_current, path_scenario } = scenarioData;
    
    const maxVal = Math.max(...path_current, ...path_scenario);
    const minVal = Math.min(...path_current, ...path_scenario);
    const range = maxVal - minVal || 1;
    
    const getPoints = (path) => {
      return path.map((val, index) => {
        const x = (index / (path.length - 1)) * 320 + 15;
        // SVG coordinates are 0 at top, so we subtract from height (110)
        const y = 110 - ((val - minVal) / range) * 90;
        return `${x},${y}`;
      }).join(' ');
    };

    return (
      <svg className="w-full h-32 bg-surface-container-low rounded-lg border border-outline-variant/30" viewBox="0 0 350 120">
        {/* Grid lines */}
        <line x1="15" y1="20" x2="335" y2="20" stroke="#f1f5f9" strokeWidth="1" />
        <line x1="15" y1="50" x2="335" y2="50" stroke="#f1f5f9" strokeWidth="1" />
        <line x1="15" y1="80" x2="335" y2="80" stroke="#f1f5f9" strokeWidth="1" />
        <line x1="15" y1="110" x2="335" y2="110" stroke="#cbd5e1" strokeWidth="1" />
        
        {/* Trajectory lines */}
        <polyline fill="none" stroke="#006c49" strokeWidth="3" points={getPoints(path_current)} />
        <polyline fill="none" stroke="#7073ff" strokeWidth="2.5" strokeDasharray="4" points={getPoints(path_scenario)} />
        
        {/* Data points markers */}
        {path_current.map((val, i) => {
          const x = (i / (path_current.length - 1)) * 320 + 15;
          const y = 110 - ((val - minVal) / range) * 90;
          if (i === path_current.length - 1) {
            return <circle key={`c-${i}`} cx={x} cy={y} r="5" fill="#006c49" stroke="white" strokeWidth="2" />;
          }
          return null;
        })}
        {path_scenario.map((val, i) => {
          const x = (i / (path_scenario.length - 1)) * 320 + 15;
          const y = 110 - ((val - minVal) / range) * 90;
          if (i === path_scenario.length - 1) {
            return <circle key={`s-${i}`} cx={x} cy={y} r="4" fill="#7073ff" stroke="white" strokeWidth="1.5" />;
          }
          return null;
        })}
      </svg>
    );
  };

  return (
    <main className="flex h-[calc(100vh-80px)] overflow-hidden bg-background ml-[-24px] mr-[-24px] mt-[-24px]">
      {/* Conversation Window */}
      <section className="flex-1 flex flex-col h-full border-r border-outline-variant">
        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-lg space-y-xl h-full pr-md">
          {messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div key={msg.id} className={`flex ${isAI ? 'justify-start items-start gap-md' : 'justify-end'}`}>
                {isAI && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-md">
                    <span className="material-symbols-outlined text-white text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                      psychology
                    </span>
                  </div>
                )}
                <div className={`max-w-[75%] ${isAI ? 'space-y-md' : ''}`}>
                  <div className={`px-lg py-md rounded-2xl border shadow-sm ${
                    isAI 
                      ? 'glass-panel rounded-tl-none border-outline-variant/60 text-left' 
                      : 'bg-surface-container-highest rounded-tr-none border-outline-variant text-right'
                  }`}>
                    <p className="font-body-md text-on-surface leading-relaxed whitespace-pre-line text-sm md:text-base">
                      {msg.text}
                    </p>
                    <span className="block mt-xs text-[10px] text-outline opacity-60">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {chatLoading && (
            <div className="flex justify-start items-start gap-md">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-md">
                <span className="material-symbols-outlined text-white text-sm animate-spin">
                  sync
                </span>
              </div>
              <div className="glass-panel px-lg py-md rounded-2xl rounded-tl-none shadow-sm text-left">
                <p className="font-body-md text-on-surface-variant text-sm animate-pulse">
                  FinTwin twin-graph calculating projections...
                </p>
              </div>
            </div>
          )}
          
          <div ref={chatFeedEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-lg border-t border-outline-variant bg-surface-bright">
          <form 
            onSubmit={(e) => { e.preventDefault(); submitMessage(); }}
            className="max-w-4xl mx-auto relative"
          >
            <textarea
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submitMessage();
                }
              }}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-md pr-28 focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all resize-none h-20 outline-none text-body-md"
              placeholder="Type your financial query or model constraint..."
            />
            <div className="absolute right-md bottom-md flex items-center gap-md">
              <button type="button" className="material-symbols-outlined text-outline hover:text-secondary transition-colors">mic</button>
              <button type="button" className="material-symbols-outlined text-outline hover:text-secondary transition-colors">attach_file</button>
              <button 
                type="submit" 
                disabled={chatLoading || !chatInput.trim()}
                className="w-10 h-10 bg-secondary hover:opacity-90 disabled:opacity-50 text-white rounded-lg flex items-center justify-center shadow-lg transition-all active:scale-[0.98]"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                  send
                </span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Right Panel: Scenario Modeling */}
      <aside className="w-80 bg-surface-container-low p-lg flex flex-col gap-xl overflow-y-auto shrink-0 border-l border-outline-variant text-left">
        <div>
          <h3 className="font-headline-md text-label-md font-bold mb-xs uppercase tracking-widest text-on-surface-variant">Scenario Modeling</h3>
          <p className="text-xs text-outline">Simulate macro events against your current wealth trajectory.</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-md">
          {/* Job Loss */}
          <button 
            onClick={() => handleScenarioClick('job_loss', 'Job Loss Stress Test')}
            className={`w-full text-left glass-panel p-md rounded-xl border transition-all group ${
              activeScenario === 'job_loss' ? 'border-secondary bg-secondary/5 shadow-sm' : 'border-outline-variant/60 hover:border-secondary hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between mb-sm">
              <div className="w-10 h-10 rounded-lg bg-error-container/40 flex items-center justify-center text-error">
                <span className="material-symbols-outlined">work_off</span>
              </div>
              <span className={`material-symbols-outlined text-outline ${activeScenario === 'job_loss' ? 'text-secondary' : 'group-hover:text-secondary'}`}>
                {activeScenario === 'job_loss' ? 'check_circle' : 'chevron_right'}
              </span>
            </div>
            <span className="font-label-md text-label-md font-bold block text-primary">Job Loss Stress (3mo)</span>
            <span className="text-xs text-outline">Model emergency reserves buffer</span>
          </button>

          {/* New Investment */}
          <button 
            onClick={() => handleScenarioClick('new_investment', 'New Investment Model')}
            className={`w-full text-left glass-panel p-md rounded-xl border transition-all group ${
              activeScenario === 'new_investment' ? 'border-secondary bg-secondary/5 shadow-sm' : 'border-outline-variant/60 hover:border-secondary hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between mb-sm">
              <div className="w-10 h-10 rounded-lg bg-secondary-container/45 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined">trending_up</span>
              </div>
              <span className={`material-symbols-outlined text-outline ${activeScenario === 'new_investment' ? 'text-secondary' : 'group-hover:text-secondary'}`}>
                {activeScenario === 'new_investment' ? 'check_circle' : 'chevron_right'}
              </span>
            </div>
            <span className="font-label-md text-label-md font-bold block text-primary">New Investment ROI</span>
            <span className="text-xs text-outline">Real-estate or Angel allocations</span>
          </button>

          {/* FIRE Retirement */}
          <button 
            onClick={() => handleScenarioClick('fire', 'FIRE Retirement Modeling')}
            className={`w-full text-left glass-panel p-md rounded-xl border transition-all group ${
              activeScenario === 'fire' ? 'border-secondary bg-secondary/5 shadow-sm' : 'border-outline-variant/60 hover:border-secondary hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between mb-sm">
              <div className="w-10 h-10 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">local_fire_department</span>
              </div>
              <span className={`material-symbols-outlined text-outline ${activeScenario === 'fire' ? 'text-secondary' : 'group-hover:text-secondary'}`}>
                {activeScenario === 'fire' ? 'check_circle' : 'chevron_right'}
              </span>
            </div>
            <span className="font-label-md text-label-md font-bold block text-primary">Early Retirement (FIRE)</span>
            <span className="text-xs text-outline">Calculate asset target corpus</span>
          </button>
        </div>

        {/* Dynamic What-If projection chart */}
        {scenarioData && (
          <div className="glass-panel p-md rounded-xl border border-outline-variant/60 space-y-md">
            <h4 className="font-label-md text-label-md font-bold text-primary">{scenarioData.title}</h4>
            <p className="text-[12px] text-on-surface-variant leading-tight">{scenarioData.description}</p>
            
            {/* SVG lines */}
            <div className="relative pt-xs">
              {renderSVGChart()}
              <div className="absolute top-2 right-2">
                <span className="px-xs py-[2px] bg-white/90 text-secondary border border-outline-variant/20 rounded-full text-[9px] font-bold shadow-sm flex items-center gap-xs">
                  <span className="material-symbols-outlined text-[10px] text-secondary">verified</span>
                  {scenarioData.confidence_badge}
                </span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-sm pt-xs border-t border-outline-variant/30">
              {scenarioData.metrics.map((m, idx) => (
                <div key={idx} className="p-xs bg-surface-container-lowest rounded border border-outline-variant/20">
                  <span className="text-[9px] text-outline uppercase block font-semibold">{m.label}</span>
                  <span className={`font-tabular-nums text-sm font-bold block mt-base ${m.color}`}>
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </main>
  );
}
