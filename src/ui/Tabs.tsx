import React from 'react';

interface TabsProps {
  tabs: { label: string; value: string }[];
  activeTab: string;
  onChange: (value: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
}) => {
  return (
    <div className={`flex gap-2 mb-6 overflow-x-auto ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className="px-4 py-2 font-bold whitespace-nowrap transition-all"
          style={{
            background: activeTab === tab.value ? 'var(--g)' : 'var(--card)',
            color: activeTab === tab.value ? '#ffffff' : 'var(--tx)',
            border: activeTab === tab.value ? '1px solid var(--g)' : '1px solid var(--line)',
            borderRadius: 'var(--radius-button)',
            fontFamily: 'var(--font)',
            borderBottom: activeTab === tab.value ? '3px solid var(--g2)' : 'none',
            borderBottomLeftRadius: activeTab === tab.value ? '0' : 'var(--radius-button)',
            borderBottomRightRadius: activeTab === tab.value ? '0' : 'var(--radius-button)',
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};
