import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { transactionsApi } from '../api/finance'
import { animalsApi } from '../api/animals'
import { texts } from '../lib/texts'
import { Transaction, TransactionInput, TransactionType } from '../types/finance'
import { Animal } from '../types/animals'
import { PageHeader } from '../ui/PageHeader'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Modal } from '../ui/Modal'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../ui/EmptyState'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { StatCard } from '../ui/StatCard'

export const Finance: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [financialSummary, setFinancialSummary] = useState<any>(null)
  const [profitLossSummary, setProfitLossSummary] = useState<any>(null)
  const [animalMargins, setAnimalMargins] = useState<any[]>([])
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Transaction | null>(null)
  
  const [formData, setFormData] = useState<TransactionInput>({
    type: 'expense',
    category: '',
    amount: 0,
    description: '',
    transaction_date: new Date().toISOString().slice(0, 10),
    reference: '',
    animal_id: undefined,
    counterparty: '',
    payment_method: '',
    notes: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [transactionsData, animalsData] = await Promise.all([
        transactionsApi.getAll(),
        animalsApi.getAll(),
      ])
      setTransactions(transactionsData)
      setAnimals(animalsData)
      
      // Load financial views (handle errors gracefully)
      try {
        const summaryData = await supabase.from('financial_summary').select('*').single()
        if (summaryData.data) setFinancialSummary(summaryData.data)
      } catch (e) {
        console.error('Error loading financial_summary:', e)
      }
      
      try {
        const profitLossData = await supabase.from('profit_loss_summary').select('*').single()
        if (profitLossData.data) setProfitLossSummary(profitLossData.data)
      } catch (e) {
        console.error('Error loading profit_loss_summary:', e)
      }
      
      try {
        const marginsData = await supabase.from('animal_sale_margins').select('*')
        if (marginsData.data) setAnimalMargins(marginsData.data)
      } catch (e) {
        console.error('Error loading animal_sale_margins:', e)
      }
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load transactions error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (transaction?: Transaction) => {
    // Don't allow editing auto transactions
    if (transaction && transaction.is_auto) {
      return
    }
    
    if (transaction) {
      setEditingTransaction(transaction)
      setFormData({
        type: transaction.type,
        category: transaction.category,
        amount: transaction.amount,
        description: transaction.description || '',
        transaction_date: transaction.transaction_date,
        reference: transaction.reference || '',
        animal_id: transaction.animal_id,
        counterparty: transaction.counterparty || '',
        payment_method: transaction.payment_method || '',
        notes: transaction.notes || '',
      })
    } else {
      setEditingTransaction(null)
      setFormData({
        type: 'expense',
        category: '',
        amount: 0,
        description: '',
        transaction_date: new Date().toISOString().slice(0, 10),
        reference: '',
        animal_id: undefined,
        counterparty: '',
        payment_method: '',
        notes: '',
      })
    }
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingTransaction) {
        await transactionsApi.update(editingTransaction.id, formData)
      } else {
        await transactionsApi.create(formData)
      }
      await loadData()
      setIsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save transaction error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      await transactionsApi.delete(deleteConfirm.id)
      await loadData()
      setDeleteConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete transaction error:', err)
    }
  }

  const getAnimalName = (animalId?: string) => {
    if (!animalId) return '-'
    const animal = animals.find(a => a.id === animalId)
    return animal ? `${animal.tag_number} - ${animal.name || ''}` : animalId
  }

  const filteredTransactions = transactions.filter((t) => {
    return filterType === 'all' || t.type === filterType
  })
  
  const manualTransactions = filteredTransactions.filter(t => !t.is_auto)

  const totalIncome = financialSummary?.total_income || 0
  const totalExpense = financialSummary?.total_expenses || 0
  const balance = financialSummary?.balance || 0
  const profitTotal = profitLossSummary?.profit_total || 0
  const lossTotal = profitLossSummary?.loss_total || 0

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-tile animate-pulse" style={{ background: 'var(--gb)' }} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.finance} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.finance}
        action={{
          label: texts.addTransaction,
          onClick: () => handleOpenModal(),
        }}
      />

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
          value={`${totalIncome.toFixed(2)} MAD`}
          label={texts.income}
          variant="green"
        />
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
          value={`${totalExpense.toFixed(2)} MAD`}
          label={texts.expense}
          variant="red"
        />
      </div>
      <StatCard
        icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="10" width="20" height="8" rx="2" /><path d="M12 2v8" /><path d="M8 6h8" /></svg>}
        value={`${balance.toFixed(2)} MAD`}
        label="الرصيد"
        variant={balance >= 0 ? 'green' : 'red'}
      />
      
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>}
          value={`${profitTotal.toFixed(2)} MAD`}
          label="الربح الإجمالي"
          variant="green"
        />
        <StatCard
          icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>}
          value={`${lossTotal.toFixed(2)} MAD`}
          label="الخسارة الإجمالية"
          variant="red"
        />
      </div>

      <Card>
        <div className="flex gap-4 mb-4">
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">{texts.filter}: {texts.transactionType}</option>
            <option value="income">{texts.income}</option>
            <option value="expense">{texts.expense}</option>
          </Select>
        </div>

        {manualTransactions.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" /><path d="M4 6v12c0 1.1.9 2 2 2h14v-4" /><path d="M18 12a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v-8Z" /></svg>}
            title={texts.empty}
            description="لا توجد معاملات يدوية"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {manualTransactions.map((transaction) => (
              <Card key={transaction.id}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{transaction.category}</h3>
                      <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{transaction.description || '-'}</p>
                    </div>
                    <Badge
                      variant={transaction.type === 'income' ? 'green' : 'red'}
                    >
                      {transaction.type === 'income' ? texts.income : texts.expense}
                    </Badge>
                  </div>
                  
                  <div className="text-2xl font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{transaction.amount.toFixed(2)} MAD</div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.animal}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(transaction.animal_id)}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.counterparty}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{transaction.counterparty || '-'}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.transactionDate}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{transaction.transaction_date}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleOpenModal(transaction)}
                      className="flex-1 text-sm"
                    >
                      تعديل
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setDeleteConfirm(transaction)}
                      className="px-3 text-sm"
                      aria-label="حذف"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTransaction ? 'تعديل المعاملة' : texts.addTransaction}
      >
        <form onSubmit={handleSave}>
          <Select
            label={texts.transactionType}
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as TransactionType })}
          >
            <option value="expense">{texts.expense}</option>
            <option value="income">{texts.income}</option>
          </Select>
          <Input
            label={texts.category}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
          />
          <Input
            label={texts.amount}
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
            required
          />
          <Input
            label={texts.description}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <Select
            label={texts.animal}
            value={formData.animal_id || ''}
            onChange={(e) => setFormData({ ...formData, animal_id: e.target.value || undefined })}
          >
            <option value="">بدون حيوان</option>
            {animals.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.tag_number} - {animal.name || ''}
              </option>
            ))}
          </Select>
          <Input
            label={texts.counterparty}
            value={formData.counterparty}
            onChange={(e) => setFormData({ ...formData, counterparty: e.target.value })}
          />
          <Select
            label={texts.paymentMethod}
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
          >
            <option value="">اختر طريقة الدفع</option>
            <option value="cash">{texts.cash}</option>
            <option value="bank_transfer">{texts.bankTransfer}</option>
            <option value="check">{texts.check}</option>
          </Select>
          <Input
            label={texts.transactionDate}
            type="date"
            value={formData.transaction_date}
            onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
            required
          />
          <Input
            label={texts.reference}
            value={formData.reference}
            onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
          />
          <Textarea
            label={texts.notes}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
          />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={saving} className="flex-1">
              {texts.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              {texts.cancel}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={texts.confirmDelete}
        message={`${deleteConfirm?.category} - ${deleteConfirm?.amount.toFixed(2)} MAD`}
      />
      
      {/* Profit/Loss per animal table */}
      {animalMargins.length > 0 && (
        <Card>
          <h3 className="font-bold text-lg mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الربح / الخسارة لكل حيوان مباع</h3>
          <div className="space-y-3">
            {animalMargins.map((margin) => (
              <div key={margin.sale_id} className="flex items-center justify-between p-3 rounded" style={{ background: 'var(--gb)' }}>
                <div className="flex-1">
                  <div className="font-medium" style={{ color: 'var(--tx)' }}>{margin.tag_number} - {margin.name || ''}</div>
                  <div className="text-sm" style={{ color: 'var(--mut)' }}>
                    سعر البيع: {margin.sale_price?.toFixed(2) || '0'} | التكلفة: {margin.cost?.toFixed(2) || '0'}
                  </div>
                </div>
                <div className="font-bold" style={{ color: (margin.margin || 0) >= 0 ? 'var(--g)' : 'var(--d)' }}>
                  {(margin.margin || 0) >= 0 ? '+' : ''}{(margin.margin || 0).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
