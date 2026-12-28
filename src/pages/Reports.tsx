import React, { useEffect, useState } from 'react'
import { animalsApi } from '../api/animals'
import { breedingsApi } from '../api/breeding'
import { healthTreatmentsApi } from '../api/health'
import { birthsApi } from '../api/births'
import { transactionsApi } from '../api/finance'
import { salesApi } from '../api/eid'
import { texts } from '../lib/texts'
import { Animal } from '../types/animals'
import { PageHeader } from '../ui/PageHeader'
import { Card } from '../ui/Card'
import { StatCard } from '../ui/StatCard'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'

export const Reports: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [breedings, setBreedings] = useState<any[]>([])
  const [treatments, setTreatments] = useState<any[]>([])
  const [births, setBirths] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [animalsData, breedingsData, treatmentsData, birthsData, transactionsData, salesData] = await Promise.all([
        animalsApi.getAll(),
        breedingsApi.getAll(),
        healthTreatmentsApi.getAll(),
        birthsApi.getAll(),
        transactionsApi.getAll(),
        salesApi.getAll(),
      ])
      setAnimals(animalsData)
      setBreedings(breedingsData)
      setTreatments(treatmentsData)
      setBirths(birthsData)
      setTransactions(transactionsData)
      setSales(salesData)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load reports error:', err)
    } finally {
      setLoading(false)
    }
  }

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = totalIncome - totalExpense

  const maleAnimals = animals.filter(a => a.sex === 'M').length
  const femaleAnimals = animals.filter(a => a.sex === 'F').length
  const activeAnimals = animals.filter(a => a.status === 'active').length

  // Calculate profit/loss from sold animals (using Eid sales)
  const soldAnimalsWithPurchase = sales.filter(s => s.status === 'sold').map(s => {
    const animal = animals.find(a => a.id === s.animal_id)
    return { salePrice: s.price, purchaseCost: animal?.purchase_price || 0 }
  })
  const totalProfitLoss = soldAnimalsWithPurchase.reduce((sum, item) => sum + (item.salePrice - item.purchaseCost), 0)

  const successfulBreedings = breedings.filter(b => b.status === 'successful').length
  const totalBirths = births.length

  const totalTreatments = treatments.length

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.reports} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={texts.reports} />

      {/* Animal Statistics */}
      <Card>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>إحصائيات الحيوانات</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
            value={animals.length}
            label="إجمالي الحيوانات"
            variant="green"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v8" /><path d="M8 12h8" /></svg>}
            value={maleAnimals}
            label="الذكور"
            variant="wheat"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v12" /></svg>}
            value={femaleAnimals}
            label="الإناث"
            variant="wheat"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4L12 14.01l-3-3" /></svg>}
            value={activeAnimals}
            label="النشطة"
            variant="green"
          />
        </div>
      </Card>

      {/* Financial Summary */}
      <Card>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الملخص المالي</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
            value={`${totalIncome.toFixed(2)} MAD`}
            label="إجمالي الدخل"
            variant="green"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
            value={`${totalExpense.toFixed(2)} MAD`}
            label="إجمالي المصروفات"
            variant="red"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="10" width="20" height="8" rx="2" /><path d="M12 2v8" /><path d="M8 6h8" /></svg>}
            value={`${balance.toFixed(2)} MAD`}
            label="الرصيد"
            variant={balance >= 0 ? 'green' : 'red'}
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
            value={`${totalProfitLoss.toFixed(2)} MAD`}
            label="الربح/الخسارة من المبيعات"
            variant={totalProfitLoss >= 0 ? 'green' : 'red'}
          />
        </div>
      </Card>

      {/* Breeding Statistics */}
      <Card>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>إحصائيات التربية</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
            value={successfulBreedings}
            label="التزاوج الناجح"
            variant="wheat"
          />
          <StatCard
            icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
            value={totalBirths}
            label="إجمالي الولادات"
            variant="wheat"
          />
        </div>
      </Card>

      {/* Health Summary */}
      <Card>
        <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>ملخص الصحة</h2>
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
          value={totalTreatments}
          label="إجمالي العلاجات"
          variant="wheat"
        />
      </Card>
    </div>
  )
}
