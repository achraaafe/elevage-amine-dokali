import React, { useState, useEffect } from 'react';

interface AppShellProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
}

const navItems = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg> },
  { id: 'animals', label: 'الحيوانات', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" /><circle cx="9" cy="8" r="1" /><circle cx="15" cy="8" r="1" /></svg> },
  { id: 'weights', label: 'الأوزان', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="10" width="20" height="8" rx="2" /><path d="M12 2v8" /><path d="M8 6h8" /></svg> },
  { id: 'health', label: 'الصحة', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg> },
  { id: 'feeding', label: 'التغذية', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg> },
  { id: 'finance', label: 'المالية', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg> },
  { id: 'eid', label: 'الأضحى', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" /></svg> },
  { id: 'groups', label: 'المجموعات', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> },
  { id: 'breeding', label: 'التربية', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" /><circle cx="9" cy="8" r="1" /><circle cx="15" cy="8" r="1" /></svg> },
  { id: 'gestations', label: 'الحمل', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /></svg> },
  { id: 'births', label: 'الولادات', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z" /></svg> },
  { id: 'calendar', label: 'التقويم', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg> },
  { id: 'genealogy', label: 'الأنساب', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="3" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="12" x2="7" y2="17" /><line x1="12" y1="12" x2="17" y2="17" /><circle cx="7" cy="20" r="3" /><circle cx="17" cy="20" r="3" /></svg> },
  { id: 'reports', label: 'التقارير', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg> },
  { id: 'settings', label: 'الإعدادات', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg> },
];

const bottomNavItems = navItems.slice(0, 5);
const moreNavItems = navItems.slice(5);

export const AppShell: React.FC<AppShellProps> = ({
  children,
  currentPage,
  onPageChange,
  onLogout,
}) => {
  const [theme, setTheme] = useState<'light' | 'night'>('light');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme') as 'light' | 'night' | null;
      if (savedTheme) {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      }
    } catch (e) {
      // Ignore localStorage errors
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'night' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem('theme', newTheme);
    } catch (e) {
      // Ignore localStorage errors
    }
  };

  const isDesktop = window.innerWidth >= 860;

  if (isDesktop) {
    return (
      <div className="flex min-h-screen" style={{ direction: 'rtl' }}>
        {/* Desktop Sidebar */}
        <aside
          className="sticky top-0 h-screen overflow-y-auto"
          style={{
            width: '240px',
            background: 'var(--card)',
            border: '1px solid var(--line)',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Brand */}
          <div className="flex items-center gap-3 mb-6">
            <div
              style={{
                width: '38px',
                height: '38px',
                background: 'var(--g)',
                borderRadius: '12px',
 display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" />
                <circle cx="9" cy="8" r="1" />
                <circle cx="15" cy="8" r="1" />
              </svg>
            </div>
            <span
              className="font-bold"
              style={{
                color: 'var(--tx)',
                fontFamily: 'var(--font)',
                fontSize: '18px',
              }}
            >
              Sardi Farm
            </span>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className="flex items-center gap-3 w-full px-3 py-2 font-bold transition-all"
                style={{
                  background: currentPage === item.id ? 'var(--g)' : 'transparent',
                  color: currentPage === item.id ? '#ffffff' : 'var(--mut)',
                  borderRadius: '12px',
                  fontFamily: 'var(--font)',
                }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Theme Toggle & Logout */}
          <div className="pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 w-full px-3 py-2 font-bold transition-all mb-2"
              style={{
                background: 'transparent',
                color: 'var(--mut)',
                borderRadius: '12px',
                fontFamily: 'var(--font)',
              }}
            >
              {theme === 'light' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
              {theme === 'light' ? 'الوضع الليلي' : 'الوضع النهاري'}
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-3 w-full px-3 py-2 font-bold transition-all"
              style={{
                background: 'transparent',
                color: 'var(--red)',
                borderRadius: '12px',
                fontFamily: 'var(--font)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              تسجيل الخروج
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main
          style={{
            flex: 1,
            maxWidth: '1100px',
            padding: '26px 30px',
            paddingBottom: 'calc(30px + env(safe-area-inset-bottom))',
          }}
        >
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ direction: 'rtl', paddingBottom: '100px' }}>
      {/* Top Bar */}
      <header
        className="sticky top-0 z-40 px-4 py-3"
        style={{
          background: 'var(--bg)',
          paddingTop: 'calc(12px + env(safe-area-inset-top))',
        }}
      >
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <h1
            className="text-xl font-bold"
            style={{
              color: 'var(--tx)',
              fontFamily: 'var(--font)',
            }}
          >
            {navItems.find((item) => item.id === currentPage)?.label || 'Sardi Farm'}
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4 max-w-4xl mx-auto">{children}</main>

      {/* Bottom Navigation */}
      <nav
        className="fixed bottom-4 left-4 right-4 z-50"
        style={{
          background: 'var(--card)',
          border: '1px solid var(--line)',
          borderRadius: '20px',
          padding: '8px',
          paddingBottom: 'calc(8px + env(safe-area-inset-bottom))',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}
      >
        {bottomNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className="flex flex-col items-center gap-1 px-3 py-2"
            style={{
              background: 'transparent',
              color: currentPage === item.id ? 'var(--g)' : 'var(--mut)',
              border: 'none',
              cursor: 'pointer',
              minWidth: '44px',
              minHeight: '44px',
            }}
            aria-label={item.label}
          >
            {item.icon}
          </button>
        ))}
        <button
          onClick={() => setShowMoreMenu(true)}
          className="flex flex-col items-center gap-1 px-3 py-2"
          style={{
            background: 'transparent',
            color: 'var(--mut)',
            border: 'none',
            cursor: 'pointer',
            minWidth: '44px',
            minHeight: '44px',
          }}
          aria-label="المزيد"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
          </svg>
        </button>
      </nav>

      {/* More Menu Bottom Sheet */}
      {showMoreMenu && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setShowMoreMenu(false)}
          style={{ background: 'var(--overlay)' }}
        >
          <div
            className="fade-in-up w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--card)',
              borderRadius: '24px 24px 0 0',
              padding: '20px',
              paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
            }}
          >
            <div
              className="w-12 h-1 mx-auto mb-4"
              style={{ background: 'var(--line)', borderRadius: '4px' }}
            />
            <h2
              className="text-xl font-bold mb-4"
              style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}
            >
              المزيد
            </h2>
            <div className="space-y-2">
              {moreNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onPageChange(item.id);
                    setShowMoreMenu(false);
                  }}
                  className="flex items-center gap-3 w-full px-4 py-3 font-bold"
                  style={{
                    background: 'transparent',
                    color: 'var(--tx)',
                    border: 'none',
                    borderRadius: '12px',
                    fontFamily: 'var(--font)',
                    textAlign: 'right',
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <button
                onClick={toggleTheme}
                className="flex items-center gap-3 w-full px-4 py-3 font-bold"
                style={{
                  background: 'transparent',
                  color: 'var(--tx)',
                  border: 'none',
                  borderRadius: '12px',
                  fontFamily: 'var(--font)',
                  textAlign: 'right',
                }}
              >
                {theme === 'light' ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
                {theme === 'light' ? 'الوضع الليلي' : 'الوضع النهاري'}
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-3 w-full px-4 py-3 font-bold"
                style={{
                  background: 'transparent',
                  color: 'var(--red)',
                  border: 'none',
                  borderRadius: '12px',
                  fontFamily: 'var(--font)',
                  textAlign: 'right',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
