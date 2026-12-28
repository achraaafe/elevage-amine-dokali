import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { animalsApi } from '../api/animals'
import { gestationsApi } from '../api/gestations'
import { feedInventoryApi } from '../api/feeding'
import { salesApi } from '../api/eid'
import { texts } from '../lib/texts'
import { Animal } from '../types/animals'
import { Gestation } from '../types/gestations'
import { PageHeader } from '../ui/PageHeader'
import { HeroCard } from '../ui/HeroCard'
import { StatCard } from '../ui/StatCard'
import { BarChart } from '../ui/BarChart'
import { ReminderItem } from '../ui/ReminderItem'
import { Card } from '../ui/Card'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { EmptyState } from '../ui/EmptyState'

export const Dashboard: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [gestations, setGestations] = useState<Gestation[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [feedInventory, setFeedInventory] = useState<any[]>([])
  const [dashboardSummary, setDashboardSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [animalsData, gestationsData, salesData, feedData, summaryData] = await Promise.all([
        animalsApi.getAll(),
        gestationsApi.getAll(),
        salesApi.getAll(),
        feedInventoryApi.getAll(),
        supabase.from('dashboard_summary').select('*').single(),
      ])
      setAnimals(animalsData)
      setGestations(gestationsData)
      setSales(salesData)
      setFeedInventory(feedData)
      if (summaryData.data) setDashboardSummary(summaryData.data)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }

  const pregnantEwes = gestations.filter(g => g.status === 'active' || g.status === 'confirmed').length
  const activeRams = animals.filter(a => a.sex === 'M' && a.status === 'active').length
  const totalSales = sales.filter(s => s.status === 'sold').reduce((sum, s) => sum + s.price, 0)
  const lowStockItems = feedInventory.filter(f => f.quantity_kg < 100)
  const upcomingBirths = gestations.filter(g => {
    if (!g.expected_due_date) return false
    const today = new Date()
    const due = new Date(g.expected_due_date)
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 14
  })

  // Calculate days until Eid (approximate - next Eid al-Adha)
  const today = new Date()
  const nextEid = new Date(today.getFullYear(), 6, 20) // July 20 (approximate)
  if (today > nextEid) {
    nextEid.setFullYear(today.getFullYear() + 1)
  }
  const daysUntilEid = Math.ceil((nextEid.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
        <LoadingSkeleton className="h-40" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.welcome} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }


  // Calculate average weight
  const animalsWithWeight = animals.filter(a => a.current_weight)
  const avgWeight = animalsWithWeight.length > 0
    ? animalsWithWeight.reduce((sum, a) => sum + (a.current_weight || 0), 0) / animalsWithWeight.length
    : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.welcome}
        subtitle="صباح الخير، إليك ملخص مزرعتك"
      />

      {/* Hero Card */}
      <HeroCard
        farmName="مزرعة السردي"
        animalCount={animals.length}
        onRegisterAnimal={() => {}}
      />

      {/* Stat Cards - 2 per row on phone */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" /><circle cx="9" cy="8" r="1" /><circle cx="15" cy="8" r="1" /></svg>}
          value={dashboardSummary?.total_animals || animals.length}
          label={texts.totalAnimals}
          variant="green"
        />
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /></svg>}
          value={dashboardSummary?.pregnant_ewes || pregnantEwes}
          label={texts.pregnantEwes}
          variant="green"
        />
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c-4 0-7 2-7 5 0 2 2 3 2 3s-1 2-1 4c0 3 3 5 6 5s6-2 6-5c0-2-1-4-1-4s2-1 2-3c0-3-3-5-7-5z" /><circle cx="9" cy="8" r="1" /><circle cx="15" cy="8" r="1" /></svg>}
          value={dashboardSummary?.active_rams || activeRams}
          label={texts.activeRams}
          variant="wheat"
        />
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="10" width="20" height="8" rx="2" /><path d="M12 2v8" /><path d="M8 6h8" /></svg>}
          value={`${dashboardSummary?.avg_weight?.toFixed(1) || avgWeight.toFixed(1)} kg`}
          label="متوسط الوزن"
          variant="wheat"
        />
      </div>

      {/* Bar Chart - Herd Weights */}
      <Card>
        <h3
          className="text-lg font-bold mb-4"
          style={{
            color: 'var(--tx)',
            fontFamily: 'var(--font)',
          }}
        >
          أوزان القطيع (كغ)
        </h3>
        <BarChart
          data={[
            { label: 'يناير', value: dashboardSummary?.weight_jan || 45, color: 'green' },
            { label: 'فبراير', value: dashboardSummary?.weight_feb || 52, color: 'green' },
            { label: 'مارس', value: dashboardSummary?.weight_mar || 48, color: 'green' },
            { label: 'أبريل', value: dashboardSummary?.weight_apr || 55, color: 'green' },
            { label: 'مايو', value: dashboardSummary?.weight_may || 60, color: 'green' },
            { label: 'يونيو', value: dashboardSummary?.weight_jun || 58, color: 'green' },
            { label: 'يوليو', value: dashboardSummary?.avg_weight || avgWeight || 50, color: 'wheat' },
          ]}
          height={160}
        />
      </Card>

      {/* Reminders Card */}
      <Card>
        <h3
          className="text-lg font-bold mb-4"
          style={{
            color: 'var(--tx)',
            fontFamily: 'var(--font)',
          }}
        >
          التذكيرات
        </h3>
        <div className="space-y-1">
          {upcomingBirths.length > 0 && (
            <ReminderItem
              title="ولادات متوقعة"
              date={`${upcomingBirths.length} خلال 14 يوم`}
              variant="green"
            />
          )}
          {lowStockItems.length > 0 && (
            <ReminderItem
              title="مخزون العلف منخفض"
              date={`${lowStockItems.length} أصناف تحتاج إعادة تعبئة`}
              variant="red"
            />
          )}
          <ReminderItem
            title="الحملات النشطة"
              date={`${pregnantEwes} حمل نشط`}
              variant="wheat"
            />
          <ReminderItem
            title="الأضحى القادم"
            date={`${daysUntilEid} يوم متبقي`}
            variant="wheat"
          />
          <ReminderItem
            title="مبيعات العيد"
            date={`${Math.floor(totalSales)} MAD`}
            variant="green"
          />
          {upcomingBirths.length === 0 && lowStockItems.length === 0 && (
            <ReminderItem
              title="لا توجد تنبيهات"
              date="كل شيء على ما يرام"
              variant="green"
            />
          )}
        </div>
      </Card>

      {animals.length === 0 && (
        <EmptyState
          icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M5 22v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" /><path d="M7 12h10" /></svg>}
          title={texts.empty}
          description="ابدأ بإضافة حيواناتك الأولى"
        />
      )}
    </div>
  )
}
