import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { texts } from '../lib/texts'
import { MoodSwitcher } from './MoodSwitcher'

export const Sidebar: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const menuItems = [
    { path: '/', label: texts.dashboard, icon: 'home' },
    { path: '/animals', label: texts.animals, icon: 'sheep' },
    { path: '/health', label: texts.health, icon: 'heart' },
    { path: '/feeding', label: texts.feeding, icon: 'wheat' },
    { path: '/finance', label: texts.finance, icon: 'wallet' },
    { path: '/eid', label: texts.eid, icon: 'moon' },
    { path: '/groups', label: texts.groups, icon: 'users' },
    { path: '/breeding', label: 'التلقيح والحمل', icon: 'heart-pulse' },
    { path: '/births', label: texts.births, icon: 'sparkles' },
    { path: '/calendar', label: texts.calendar, icon: 'calendar' },
    { path: '/genealogy', label: texts.genealogy, icon: 'tree' },
    { path: '/reports', label: texts.reports, icon: 'bar-chart' },
  ]

  const icons: Record<string, JSX.Element> = {
    home: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
    sheep: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M5 22v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" /><path d="M7 12h10" /></svg>,
    scale: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="10" width="20" height="8" rx="2" /><path d="M12 2v8" /><path d="M8 6h8" /></svg>,
    heart: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>,
    wheat: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M2 22h20" /><path d="M12 2v20" /><path d="m16 6-4-4-4 4" /><path d="m16 10-4-4-4 4" /><path d="m16 14-4-4-4 4" /></svg>,
    wallet: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" /><path d="M4 6v12c0 1.1.9 2 2 2h14v-4" /><path d="M18 12a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v-8Z" /></svg>,
    moon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>,
    users: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
    'heart-pulse': <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /><path d="M22 6.5a2.5 2.5 0 0 0-5 0v2.5" /><path d="M22 9v6" /></svg>,
    baby: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="3" /><path d="M12 8v8" /><path d="M12 16l-4-4" /><path d="M12 16l4-4" /></svg>,
    sparkles: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" /></svg>,
    calendar: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>,
    tree: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-9" /><path d="M12 13c-3.5 0-6-2.5-6-5 0-2.5 2.5-5 6-5s6 2.5 6 5c0 2.5-2.5 5-6 5Z" /><path d="M8 22h8" /></svg>,
    'bar-chart': <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="20" y2="10" /><line x1="18" x2="18" y1="20" y2="4" /><line x1="6" x2="6" y1="20" y2="16" /></svg>,
  }

  return (
    <aside className="hidden md:flex flex-col glass w-[230px] rounded-[28px] p-4 m-4 sticky top-4 h-[calc(100vh-2rem)] z-20">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-10 h-10 rounded-lg" style={{
          background: 'conic-gradient(from 0deg, var(--a), var(--b), var(--c), var(--a))',
          animation: 'spin 10s linear infinite',
        }} />
        <h1 className="text-lg font-bold gradient-text">{texts.appName}</h1>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 flex-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-[var(--ink)] font-bold'
                  : 'opacity-70 hover:opacity-100 hover:translate-x-[-4px]'
              }`}
              style={isActive ? {
                background: 'linear-gradient(90deg, var(--a), var(--b))',
                boxShadow: '0 0 20px var(--b)',
              } : {}}
            >
              {icons[item.icon]}
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Mood Switcher */}
      <div className="pt-4 border-t border-[var(--gb)]">
        <MoodSwitcher />
      </div>
    </aside>
  )
}
