import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { texts } from '../lib/texts'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Card } from '../ui/Card'
import { ErrorBanner } from '../ui/ErrorBanner'

export const Login: React.FC = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      navigate('/')
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'var(--bg)',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <Card className="w-full max-w-md">
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center mb-4"
            style={{
              width: '64px',
              height: '64px',
              background: 'var(--g)',
              borderRadius: '20px',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--card)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" />
              <circle cx="9" cy="8" r="1" />
              <circle cx="15" cy="8" r="1" />
            </svg>
          </div>
          <h1
            className="text-2xl font-bold"
            style={{
              color: 'var(--tx)',
              fontFamily: 'var(--font)',
            }}
          >
            {texts.appName}
          </h1>
          <p
            className="text-sm mt-2"
            style={{
              color: 'var(--mut)',
              fontFamily: 'var(--font)',
            }}
          >
            تسجيل الدخول لإدارة المزرعة
          </p>
        </div>
        <form onSubmit={handleLogin}>
          <Input
            label={texts.email}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            inputMode="email"
          />
          <Input
            label={texts.password}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <ErrorBanner message={error} />}
          <Button
            type="submit"
            loading={loading}
            fullWidth
          >
            {texts.loginButton}
          </Button>
        </form>
      </Card>
    </div>
  )
}
