import React, { useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { texts } from '../lib/texts'
import { Sidebar } from './Sidebar'

export const Shell: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  // Set mood on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mood')
      if (saved) {
        document.documentElement.setAttribute('data-m', saved)
      }
    } catch (e) {
      // Ignore localStorage errors
    }
  }, [])

  const getAddButtonLabel = () => {
    const path = location.pathname
    if (path === '/animals') return texts.addAnimal
    if (path === '/health') return 'إضافة حملة'
    if (path === '/feeding') return 'إضافة علف'
    if (path === '/finance') return 'إضافة معاملة'
    if (path === '/eid') return texts.addSale
    return null
  }

  return (
    <div className="flex min-h-screen relative overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col relative z-10">
        <header className="glass px-6 py-4 flex items-center justify-between" style={{ paddingTop: `calc(1rem + env(safe-area-inset-top))` }}>
          <div className="flex items-center gap-4 flex-1">
            <div className="glass px-4 py-2 rounded-pill flex items-center gap-2 flex-1 max-w-md">
              <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span className="opacity-60 text-sm">بحث...</span>
              <kbd className="ml-auto text-xs opacity-40 px-2 py-0.5 rounded bg-[var(--gb)]">Ctrl K</kbd>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {getAddButtonLabel() && (
              <button className="px-6 py-2 rounded-pill font-medium transition-all hover:scale-105 shadow-lg" style={{
                background: 'linear-gradient(90deg, var(--a), var(--b), var(--d))',
                backgroundSize: '200%',
              }}>
                {getAddButtonLabel()}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="text-sm opacity-80 hover:opacity-100 transition-opacity"
            >
              {texts.logout}
            </button>
          </div>
        </header>
        
        <main className="flex-1 p-6 overflow-auto" style={{ paddingBottom: `calc(1.5rem + env(safe-area-inset-bottom))` }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
