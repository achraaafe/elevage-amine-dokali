import React, { useEffect, useState } from 'react'
import { breedingsApi } from '../api/breeding'
import { gestationsApi } from '../api/gestations'
import { healthTreatmentsApi } from '../api/health'
import { birthsApi } from '../api/births'
import { texts } from '../lib/texts'
import { PageHeader } from '../ui/PageHeader'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { Badge } from '../ui/Badge'

interface CalendarEvent {
  id: string
  title: string
  date: string
  type: 'breeding' | 'gestation' | 'health' | 'birth'
}

export const Calendar: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      setLoading(true)
      const [breeding, gestations, treatments, births] = await Promise.all([
        breedingsApi.getAll(),
        gestationsApi.getAll(),
        healthTreatmentsApi.getAll(),
        birthsApi.getAll(),
      ])

      const calendarEvents: CalendarEvent[] = []

      breeding.forEach((b: any) => {
        if (b.breeding_date) {
          calendarEvents.push({
            id: b.id,
            title: `تزاوج: ${b.ram_tag}`,
            date: b.breeding_date,
            type: 'breeding',
          })
        }
      })

      gestations.forEach((g: any) => {
        if (g.expected_birth_date) {
          calendarEvents.push({
            id: g.id,
            title: `ولادة متوقعة: ${g.ewe_tag}`,
            date: g.expected_birth_date,
            type: 'gestation',
          })
        }
      })

      treatments.forEach((t: any) => {
        if (t.administered_date) {
          calendarEvents.push({
            id: t.id,
            title: `علاج: ${t.medication_name}`,
            date: t.administered_date,
            type: 'health',
          })
        }
      })

      births.forEach((b: any) => {
        if (b.birth_date) {
          calendarEvents.push({
            id: b.id,
            title: `ولادة: ${b.ewe_tag}`,
            date: b.birth_date,
            type: 'birth',
          })
        }
      })

      setEvents(calendarEvents)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load calendar error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay()
    
    const days = []
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().slice(0, 10)
    return events.filter(e => e.date === dateStr)
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ]

  const days = getDaysInMonth(currentDate)

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
        <LoadingSkeleton className="h-96" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.calendar} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={texts.calendar} />
      <div className="flex justify-end gap-2">
        <Button onClick={previousMonth} variant="outline">السابق</Button>
        <Button onClick={nextMonth} variant="outline">التالي</Button>
      </div>

      <Card>
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(day => (
            <div key={day} className="text-center font-medium text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((date, index) => {
            if (!date) return <div key={index} className="h-24 rounded" style={{ background: 'var(--gb)' }}></div>
            
            const dayEvents = getEventsForDate(date)
            const isToday = new Date().toDateString() === date.toDateString()

            return (
              <div
                key={index}
                className={`h-24 p-2 rounded border ${
                  isToday ? 'border-2' : 'border'
                }`}
                style={{
                  background: isToday ? 'var(--gl)' : 'var(--card)',
                  borderColor: isToday ? 'var(--g)' : 'var(--line)',
                }}
              >
                <div className={`text-sm font-medium ${isToday ? '' : ''}`} style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>
                  {date.getDate()}
                </div>
                <div className="space-y-1 mt-1 overflow-y-auto max-h-16">
                  {dayEvents.slice(0, 3).map(event => (
                    <Badge
                      key={event.id}
                      variant="wheat"
                      className="text-xs truncate block"
                    >
                      {event.title}
                    </Badge>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>
                      +{dayEvents.length - 3} المزيد
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الأحداث القادمة</h3>
        {events.length === 0 ? (
          <div className="text-center py-8" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.empty}</div>
        ) : (
          <div className="space-y-2">
            {events
              .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 10)
              .map(event => (
                <div key={event.id} className="flex items-center gap-3 p-3 rounded" style={{ background: 'var(--gb)' }}>
                  <div className="w-3 h-3 rounded-full" style={{ background: 'var(--w)' }}></div>
                  <div className="flex-1">
                    <p className="font-medium" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{event.title}</p>
                    <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{event.date}</p>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>
    </div>
  )
}
