import React from 'react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, onAddAccount }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'advisor', label: 'Advisor', icon: 'psychology' },
    { id: 'ingestion', label: 'Ingestion', icon: 'database_upload' },
    { id: 'reports', label: 'Reports', icon: 'analytics' }
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest border-r border-outline-variant flex flex-col py-lg px-md z-50">
      <div className="mb-xl px-sm">
        <h1 className="font-headline-md text-headline-md font-bold text-primary">FinTwin</h1>
        <p className="font-label-md text-label-md text-on-surface-variant">AI Financial Core</p>
      </div>

      <nav className="flex-1 space-y-xs">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-md px-sm py-md rounded-lg transition-all text-left ${
                isActive
                  ? 'text-secondary font-bold border-r-4 border-secondary bg-surface-container-high'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                {item.icon}
              </span>
              <span className="font-label-md text-label-md">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-sm space-y-md">
        <button
          onClick={onAddAccount}
          className="w-full twin-gradient text-white py-md rounded-lg font-label-md flex items-center justify-center gap-xs hover:opacity-90 transition-opacity active:scale-[0.98]"
        >
          <span className="material-symbols-outlined">add</span>
          Add Account
        </button>

        <div className="flex items-center gap-md border-t border-outline-variant pt-lg justify-between">
          <div className="flex items-center gap-md">
            <img
              className="w-10 h-10 rounded-full border-2 border-primary-fixed"
              alt="Avatar"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuARJUTfFblfFTLmPiRhIHUabxjR_HWiJq6WFEuNiE7_VduHMD9NRm5f-QVfiRfFmr2c49LAu2E-OauXn5xKsWIYI5difsfS2Bu3kxc8u4W_miNKQ8KBaFGTJsG1FsBsYcqcBYftsJNT5txRmA-GTuTQBf2FSRsUpSEFEoj7Aiuw8FUPV5ihiS4xtD4Nrc9ysIlGyPEEQPtxWb4VAtYp4_g95Z8-oe6Sd767LYmO_0i42ypqCMXWG-tUWugWh82rAavQfD3LwgjwQqU"
            />
            <div>
              <p className="font-label-md text-label-md font-bold">{user?.full_name || 'Alex Chen'}</p>
              <p className="text-[12px] text-on-surface-variant">{user?.plan_tier || 'Pro Tier'}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Log Out"
            className="p-1 hover:text-error text-on-surface-variant transition-colors rounded hover:bg-surface-container-high flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
