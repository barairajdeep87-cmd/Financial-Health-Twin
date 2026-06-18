import React, { useState } from 'react';

export default function Header({ pageTitle, score, setActiveTab, setPreFilledQuery }) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.strip && !searchQuery.trim()) return;
    setPreFilledQuery(searchQuery);
    setActiveTab('advisor');
    setSearchQuery('');
  };

  return (
    <header className="fixed top-0 right-0 left-64 h-20 bg-surface-bright/80 backdrop-blur-md border-b border-outline-variant flex items-center justify-between px-lg z-40">
      <div className="flex items-center gap-lg">
        <h2 className="font-headline-md text-headline-md font-bold text-primary">{pageTitle}</h2>
        
        <form onSubmit={handleSearchSubmit} className="relative w-64">
          <input
            className="w-full bg-surface-container-low border-none rounded-full py-xs pl-xl pr-md text-body-sm focus:ring-2 focus:ring-secondary/20 outline-none"
            placeholder="Ask AI anything..."
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
            search
          </span>
        </form>
      </div>

      <div className="flex items-center gap-lg">
        <div className="flex items-center gap-xs bg-secondary/10 px-md py-xs rounded-full">
          <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            bolt
          </span>
          <span className="font-label-md text-label-md text-secondary font-bold">Score: {score}</span>
        </div>
        
        <button
          onClick={() => setActiveTab('advisor')}
          className="font-label-md text-label-md text-on-primary-container hover:text-secondary transition-colors"
        >
          Ask Advisor
        </button>

        <div className="flex items-center gap-md border-l border-outline-variant pl-lg">
          <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:opacity-80">
            notifications
          </span>
          <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:opacity-80">
            account_circle
          </span>
        </div>
      </div>
    </header>
  );
}
