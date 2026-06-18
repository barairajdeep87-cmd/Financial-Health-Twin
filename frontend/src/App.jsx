import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Advisor from './pages/Advisor';
import Ingestion from './pages/Ingestion';
import Reports from './pages/Reports';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [preFilledQuery, setPreFilledQuery] = useState('');
  const [reloadCounter, setReloadCounter] = useState(0);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Global Link Bank Modal State
  const [showGlobalLinkModal, setShowGlobalLinkModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState('Citibank Wealth Account');
  const [username, setUsername] = useState('alex_rivera');
  const [password, setPassword] = useState('••••••••');
  const [linking, setLinking] = useState(false);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } catch (err) {
      console.error('Auth verification failed:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const handleActionTriggered = () => {
    // Increment the reload counter to trigger data refreshes across pages
    setReloadCounter(prev => prev + 1);
    // Refresh user object to sync updated scores in Sidebar/Header
    checkAuth();
  };

  const handleGlobalLinkBank = async (e) => {
    e.preventDefault();
    setLinking(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/ingestion/link-bank', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          institution_name: selectedBank,
          username,
          password
        })
      });

      if (!response.ok) throw new Error('Bank connection failed');
      
      setShowGlobalLinkModal(false);
      handleActionTriggered();
      setActiveTab('ingestion'); // Navigate to Ingestion to show the new card
    } catch (err) {
      alert(err.message);
    } finally {
      setLinking(false);
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'FinTwin Dashboard';
      case 'advisor': return 'AI Advisor & Scenarios';
      case 'ingestion': return 'Data Ingestion Hub';
      case 'reports': return 'Financial Vital Signs';
      default: return 'FinTwin Core';
    }
  };

  if (authLoading) {
    return (
      <div className="bg-surface-container-low min-h-screen flex items-center justify-center font-headline-md font-bold text-secondary animate-pulse">
        Initializing secure twin core...
      </div>
    );
  }

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-background font-body-md text-on-surface">
      {/* Sidebar Nav */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
        onAddAccount={() => setShowGlobalLinkModal(true)}
      />

      {/* Header Toolbar */}
      <Header 
        pageTitle={getPageTitle()} 
        score={user.health_score} 
        setActiveTab={setActiveTab} 
        setPreFilledQuery={setPreFilledQuery}
      />

      {/* Main Content Pane */}
      <main className="ml-64 pt-20 p-lg max-w-container-max mx-auto min-h-[calc(100vh-80px)]">
        <div className="p-sm">
          {activeTab === 'dashboard' && (
            <Dashboard 
              setActiveTab={setActiveTab} 
              triggerReload={reloadCounter} 
            />
          )}
          {activeTab === 'advisor' && (
            <Advisor 
              preFilledQuery={preFilledQuery} 
              setPreFilledQuery={setPreFilledQuery} 
              onActionTriggered={handleActionTriggered} 
            />
          )}
          {activeTab === 'ingestion' && (
            <Ingestion 
              onActionTriggered={handleActionTriggered} 
              triggerReload={reloadCounter} 
            />
          )}
          {activeTab === 'reports' && (
            <Reports 
              onActionTriggered={handleActionTriggered} 
              triggerReload={reloadCounter} 
            />
          )}
        </div>
      </main>

      {/* Global Plaid Link Modal */}
      {showGlobalLinkModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] backdrop-blur-sm">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-xl shadow-2xl relative text-left">
            <header className="mb-lg flex justify-between items-center">
              <h3 className="font-headline-md text-headline-md font-bold text-primary">Connect Financial Core</h3>
              <button 
                onClick={() => setShowGlobalLinkModal(false)} 
                className="material-symbols-outlined text-outline hover:text-primary transition-colors"
              >
                close
              </button>
            </header>

            <form onSubmit={handleGlobalLinkBank} className="space-y-md">
              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Select Institution</label>
                <select 
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none"
                >
                  <option value="Citibank Wealth Account">Citibank Wealth Account</option>
                  <option value="HSBC Premier Services">HSBC Premier Services</option>
                  <option value="ICICI Direct Portfolio">ICICI Direct Portfolio</option>
                  <option value="Chase Premium Checking">Chase Premium Checking</option>
                </select>
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Username / Customer ID</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none" 
                  required
                />
              </div>

              <div className="space-y-xs">
                <label className="font-label-md text-label-md uppercase text-outline font-semibold">Credentials / passcode</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-bright border border-outline-variant rounded-lg p-md focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition-all outline-none" 
                  required
                />
              </div>

              <div className="bg-secondary/5 border border-secondary/15 rounded-lg p-sm flex items-center gap-xs text-[12px] text-secondary">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>End-to-End encrypted via Plaid link protocol</span>
              </div>

              <button 
                type="submit" 
                disabled={linking}
                className="w-full bg-secondary hover:opacity-90 text-white font-bold py-md rounded-xl shadow-lg transition-all active:scale-[0.98]"
              >
                {linking ? 'Establishing sync...' : 'Verify & Link Core'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
