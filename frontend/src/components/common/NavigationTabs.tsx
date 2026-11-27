import React, { useState } from 'react';
import { Layers, FileSpreadsheet, TrendingUp, AlertTriangle, History, Menu } from 'lucide-react';

export type TabKey = 'console' | 'custom-data' | 'analytics' | 'advisories' | 'history';

interface NavigationTabsProps {
  activeTab?: TabKey;
  setActiveTab?: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'console', label: 'Overview', icon: <Layers className="w-4 h-4" /> },
  { key: 'analytics', label: 'Weather & snow', icon: <TrendingUp className="w-4 h-4" /> },
  { key: 'advisories', label: 'Safety', icon: <AlertTriangle className="w-4 h-4" /> },
  { key: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
  { key: 'custom-data', label: 'Your data', icon: <FileSpreadsheet className="w-4 h-4" /> },
];

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab = 'console',
  setActiveTab,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <nav
      className="primary-nav sidebar-nav"
      aria-label="Primary application views"
    >
      <button type="button" className="mobile-nav-toggle" aria-expanded={menuOpen} aria-controls="sidebar-links" onClick={() => setMenuOpen(!menuOpen)}>
        <Menu size={18} /> Menu <span>{TABS.find((tab) => tab.key === activeTab)?.label}</span>
      </button>
      <div id="sidebar-links" className={`sidebar-links ${menuOpen ? 'sidebar-links-open' : ''}`}>
        <div className="sidebar-heading">EXPLORE</div>
        {TABS.map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => { setActiveTab?.(t.key); setMenuOpen(false); }}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-item tap gap-2 px-4 py-2 whitespace-nowrap transition-all ${isActive ? 'nav-item-active' : ''}`}
            >
              <span>
                {t.icon}
              </span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
