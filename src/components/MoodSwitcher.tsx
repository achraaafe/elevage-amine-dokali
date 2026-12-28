import React, { useEffect, useState } from 'react'

const moods = [
  { id: 'aurora', color: '#6ea8ff' },
  { id: 'dune', color: '#ffb347' },
  { id: 'neon', color: '#39ff9c' },
  { id: 'paper', color: '#667a52' },
]

export const MoodSwitcher: React.FC = () => {
  const [currentMood, setCurrentMood] = useState('aurora')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mood')
      if (saved && moods.find(m => m.id === saved)) {
        setCurrentMood(saved)
        document.documentElement.setAttribute('data-m', saved)
      }
    } catch (e) {
      // Ignore localStorage errors
    }
  }, [])

  const setMood = (moodId: string) => {
    setCurrentMood(moodId)
    document.documentElement.setAttribute('data-m', moodId)
    try {
      localStorage.setItem('mood', moodId)
    } catch (e) {
      // Ignore localStorage errors
    }
  }

  return (
    <div className="flex gap-2">
      {moods.map((mood) => (
        <button
          key={mood.id}
          onClick={() => setMood(mood.id)}
          className={`w-4 h-4 rounded-full transition-transform hover:scale-125 ${
            currentMood === mood.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--bg)]' : ''
          }`}
          style={{ backgroundColor: mood.color }}
          aria-label={`Switch to ${mood.id} mood`}
        />
      ))}
    </div>
  )
}
