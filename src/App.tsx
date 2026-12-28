import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { Shell } from './components/Shell'
import { Login } from './pages/Login'

const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })))
const Animals = lazy(() => import('./pages/Animals').then(m => ({ default: m.Animals })))
const Health = lazy(() => import('./pages/Health').then(m => ({ default: m.Health })))
const Feeding = lazy(() => import('./pages/Feeding').then(m => ({ default: m.Feeding })))
const Finance = lazy(() => import('./pages/Finance').then(m => ({ default: m.Finance })))
const Eid = lazy(() => import('./pages/Eid').then(m => ({ default: m.Eid })))
const Groups = lazy(() => import('./pages/Groups').then(m => ({ default: m.Groups })))
const BreedingPage = lazy(() => import('./pages/Breeding').then(m => ({ default: m.BreedingPage })))
const Births = lazy(() => import('./pages/Births').then(m => ({ default: m.Births })))
const Calendar = lazy(() => import('./pages/Calendar').then(m => ({ default: m.Calendar })))
const Genealogy = lazy(() => import('./pages/Genealogy').then(m => ({ default: m.Genealogy })))
const Reports = lazy(() => import('./pages/Reports').then(m => ({ default: m.Reports })))

function PageLoader() {
  return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(!!session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(!!session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (session === null) {
    return <div className="min-h-screen flex items-center justify-center">جاري التحميل...</div>
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Shell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="/animals" element={<Suspense fallback={<PageLoader />}><Animals /></Suspense>} />
          <Route path="/weights" element={<Navigate to="/animals" replace />} />
          <Route path="/health" element={<Suspense fallback={<PageLoader />}><Health /></Suspense>} />
          <Route path="/feeding" element={<Suspense fallback={<PageLoader />}><Feeding /></Suspense>} />
          <Route path="/finance" element={<Suspense fallback={<PageLoader />}><Finance /></Suspense>} />
          <Route path="/eid" element={<Suspense fallback={<PageLoader />}><Eid /></Suspense>} />
          <Route path="/groups" element={<Suspense fallback={<PageLoader />}><Groups /></Suspense>} />
          <Route path="/breeding" element={<Suspense fallback={<PageLoader />}><BreedingPage /></Suspense>} />
          <Route path="/gestations" element={<Navigate to="/breeding" replace />} />
          <Route path="/births" element={<Suspense fallback={<PageLoader />}><Births /></Suspense>} />
          <Route path="/calendar" element={<Suspense fallback={<PageLoader />}><Calendar /></Suspense>} />
          <Route path="/genealogy" element={<Suspense fallback={<PageLoader />}><Genealogy /></Suspense>} />
          <Route path="/reports" element={<Suspense fallback={<PageLoader />}><Reports /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
