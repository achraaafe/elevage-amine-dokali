import React, { useEffect, useState } from 'react'
import { customersApi, salesApi, paymentsApi, eidSettingsApi } from '../api/eid'
import { animalsApi } from '../api/animals'
import { texts } from '../lib/texts'
import { Customer, CustomerInput, Sale, SaleInput, SaleStatus, EidSettings, EidSettingsInput, Payment, PaymentInput } from '../types/eid'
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
import { Tabs } from '../ui/Tabs'
import { StatCard } from '../ui/StatCard'

export const Eid: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'sales' | 'payments'>('dashboard')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [animals, setAnimals] = useState<Animal[]>([])
  const [eidSettings, setEidSettings] = useState<EidSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [savingCustomer, setSavingCustomer] = useState(false)
  const [deleteCustomerConfirm, setDeleteCustomerConfirm] = useState<Customer | null>(null)
  
  const [customerFormData, setCustomerFormData] = useState<CustomerInput>({
    name: '',
    phone: '',
    address: '',
    notes: '',
  })

  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false)
  const [editingSale, setEditingSale] = useState<Sale | null>(null)
  const [savingSale, setSavingSale] = useState(false)
  const [deleteSaleConfirm, setDeleteSaleConfirm] = useState<Sale | null>(null)
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null)
  const [savingPayment, setSavingPayment] = useState(false)
  const [deletePaymentConfirm, setDeletePaymentConfirm] = useState<Payment | null>(null)
  
  const [paymentFormData, setPaymentFormData] = useState<PaymentInput>({
    sale_id: undefined,
    customer_id: undefined,
    amount: 0,
    payment_date: new Date().toISOString().slice(0, 10),
    payment_method: '',
    notes: '',
    kind: 'advance',
  })
  
  const [saleFormData, setSaleFormData] = useState<SaleInput>({
    customer_id: '',
    animal_id: '',
    price: 0,
    sale_date: new Date().toISOString().slice(0, 10),
    status: 'reserved',
    season_year: undefined,
    delivery_date: '',
    notes: '',
  })

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  
  const [settingsFormData, setSettingsFormData] = useState<EidSettingsInput>({
    target_animals: undefined,
    target_revenue: undefined,
    eid_date: '',
    notes: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [customersData, salesData, paymentsData, animalsData, settingsData] = await Promise.all([
        customersApi.getAll(),
        salesApi.getAll(),
        paymentsApi.getAll(),
        animalsApi.getAll(),
        eidSettingsApi.get(),
      ])
      setCustomers(customersData)
      setSales(salesData)
      setPayments(paymentsData)
      setAnimals(animalsData)
      setEidSettings(settingsData)
      if (settingsData) {
        setSettingsFormData({
          target_animals: settingsData.target_animals,
          target_revenue: settingsData.target_revenue,
          eid_date: settingsData.eid_date || '',
          notes: settingsData.notes || '',
        })
      }
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load eid error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCustomerModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer)
      setCustomerFormData({
        name: customer.name,
        phone: customer.phone || '',
        address: customer.address || '',
        notes: customer.notes || '',
      })
    } else {
      setEditingCustomer(null)
      setCustomerFormData({ name: '', phone: '', address: '', notes: '' })
    }
    setIsCustomerModalOpen(true)
  }

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingCustomer(true)
    setError('')
    try {
      if (editingCustomer) {
        await customersApi.update(editingCustomer.id, customerFormData)
      } else {
        await customersApi.create(customerFormData)
      }
      await loadData()
      setIsCustomerModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
    } finally {
      setSavingCustomer(false)
    }
  }

  const handleDeleteCustomer = async () => {
    if (!deleteCustomerConfirm) return
    try {
      await customersApi.delete(deleteCustomerConfirm.id)
      await loadData()
      setDeleteCustomerConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
    }
  }

  const handleOpenSaleModal = (sale?: Sale) => {
    if (sale) {
      setEditingSale(sale)
      setSaleFormData({
        customer_id: sale.customer_id || '',
        animal_id: sale.animal_id || '',
        price: sale.price,
        sale_date: sale.sale_date,
        status: sale.status,
        season_year: sale.season_year,
        delivery_date: sale.delivery_date || '',
        notes: sale.notes || '',
      })
    } else {
      setEditingSale(null)
      setSaleFormData({
        customer_id: '',
        animal_id: '',
        price: 0,
        sale_date: new Date().toISOString().slice(0, 10),
        status: 'reserved',
        season_year: undefined,
        delivery_date: '',
        notes: '',
      })
    }
    setIsSaleModalOpen(true)
  }

  const handleSaveSale = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSale(true)
    setError('')
    try {
      if (editingSale) {
        await salesApi.update(editingSale.id, saleFormData)
      } else {
        await salesApi.create(saleFormData)
      }
      await loadData()
      setIsSaleModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
    } finally {
      setSavingSale(false)
    }
  }

  const handleDeleteSale = async () => {
    if (!deleteSaleConfirm) return
    try {
      await salesApi.delete(deleteSaleConfirm.id)
      await loadData()
      setDeleteSaleConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
    }
  }

  const handleOpenPaymentModal = (payment?: Payment) => {
    if (payment) {
      setEditingPayment(payment)
      setPaymentFormData({
        sale_id: payment.sale_id,
        customer_id: payment.customer_id,
        amount: payment.amount,
        payment_date: payment.payment_date,
        payment_method: payment.payment_method || '',
        notes: payment.notes || '',
        kind: payment.kind || 'advance',
      })
    } else {
      setEditingPayment(null)
      setPaymentFormData({
        sale_id: undefined,
        customer_id: undefined,
        amount: 0,
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: '',
        notes: '',
        kind: 'advance',
      })
    }
    setIsPaymentModalOpen(true)
  }

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingPayment(true)
    setError('')
    try {
      if (editingPayment) {
        await paymentsApi.update(editingPayment.id, paymentFormData)
      } else {
        await paymentsApi.create(paymentFormData)
      }
      await loadData()
      setIsPaymentModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
    } finally {
      setSavingPayment(false)
    }
  }

  const handleDeletePayment = async () => {
    if (!deletePaymentConfirm) return
    try {
      await paymentsApi.delete(deletePaymentConfirm.id)
      await loadData()
      setDeletePaymentConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
    }
  }

  const handleOpenSettingsModal = () => {
    if (eidSettings) {
      setSettingsFormData({
        target_animals: eidSettings.target_animals,
        target_revenue: eidSettings.target_revenue,
        eid_date: eidSettings.eid_date || '',
        notes: eidSettings.notes || '',
      })
    }
    setIsSettingsModalOpen(true)
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    setError('')
    try {
      if (eidSettings) {
        await eidSettingsApi.update(settingsFormData)
      } else {
        await eidSettingsApi.create(settingsFormData)
      }
      await loadData()
      setIsSettingsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
    } finally {
      setSavingSettings(false)
    }
  }

  const getCustomerName = (customerId?: string) => {
    if (!customerId) return '-'
    const customer = customers.find(c => c.id === customerId)
    return customer ? customer.name : customerId
  }

  const getAnimalName = (animalId?: string) => {
    if (!animalId) return '-'
    const animal = animals.find(a => a.id === animalId)
    return animal ? `${animal.tag_number} - ${animal.name || ''}` : animalId
  }

  const getSaleInfo = (saleId?: string) => {
    if (!saleId) return '-'
    const sale = sales.find(s => s.id === saleId)
    return sale ? `${sale.price.toFixed(2)} MAD - ${sale.sale_date}` : saleId
  }

  const totalRevenue = sales.filter(s => s.status === 'sold').reduce((sum, s) => sum + s.price, 0)
  const totalAdvances = payments.filter(p => p.kind === 'advance').reduce((sum, p) => sum + p.amount, 0)
  const totalPayments = payments.filter(p => p.kind === 'payment').reduce((sum, p) => sum + p.amount, 0)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-tile animate-pulse" style={{ background: 'var(--gb)' }} />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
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
        <PageHeader title={texts.eid} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.eid}
        action={{
          label: 'الإعدادات',
          onClick: handleOpenSettingsModal,
        }}
      />

      <Tabs
        tabs={[
          { label: 'لوحة القيادة', value: 'dashboard' },
          { label: texts.customers, value: 'customers' },
          { label: texts.sales, value: 'sales' },
          { label: 'الدفعات', value: 'payments' },
        ]}
        activeTab={activeTab}
        onChange={(value) => setActiveTab(value as 'dashboard' | 'customers' | 'sales' | 'payments')}
      />

      {activeTab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
              value={customers.length}
              label={texts.customers}
              variant="green"
            />
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              value={`${totalRevenue.toFixed(2)} MAD`}
              label="إجمالي المبيعات"
              variant="green"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V9" /><path d="M19 21V5" /><path d="M12 21V3" /></svg>}
              value={sales.filter(s => s.status === 'reserved').length}
              label={texts.reserved}
              variant="wheat"
            />
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              value={sales.filter(s => s.status === 'sold').length}
              label={texts.sold}
              variant="green"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              value={`${totalAdvances.toFixed(2)} MAD`}
              label="إجمالي الدفعات المقدمة"
              variant="wheat"
            />
            <StatCard
              icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              value={`${totalPayments.toFixed(2)} MAD`}
              label="إجمالي المدفوعات"
              variant="green"
            />
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenCustomerModal()}>{texts.addCustomer}</Button>
          </div>
          {customers.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
              title={texts.empty}
              description="لا توجد عملاء"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {customers.map((customer) => (
                <Card key={customer.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{customer.name}</h3>
                        {customer.phone && (
                          <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{customer.phone}</p>
                        )}
                      </div>
                    </div>
                    {customer.address && (
                      <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{customer.address}</p>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenCustomerModal(customer)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteCustomerConfirm(customer)}
                        className="px-3 text-sm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'sales' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenSaleModal()}>{texts.addSale}</Button>
          </div>
          {sales.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" /><path d="M4 6v12c0 1.1.9 2 2 2h14v-4" /><path d="M18 12a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2v-8Z" /></svg>}
              title={texts.empty}
              description="لا توجد مبيعات"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sales.map((sale) => (
                <Card key={sale.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{sale.price.toFixed(2)} MAD</h3>
                        <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{sale.sale_date}</p>
                      </div>
                      <Badge
                        variant={sale.status === 'sold' ? 'green' : sale.status === 'reserved' ? 'wheat' : 'red'}
                      >
                        {sale.status === 'reserved' ? texts.reserved : sale.status === 'sold' ? texts.sold : texts.cancelled}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.customers}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{getCustomerName(sale.customer_id)}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.animals}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(sale.animal_id)}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenSaleModal(sale)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteSaleConfirm(sale)}
                        className="px-3 text-sm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenPaymentModal()}>إضافة دفعة</Button>
          </div>
          {payments.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              title={texts.empty}
              description="لا توجد دفعات"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {payments.map((payment) => (
                <Card key={payment.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{payment.amount.toFixed(2)} MAD</h3>
                        <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{payment.payment_date}</p>
                      </div>
                      <Badge
                        variant={payment.kind === 'advance' ? 'wheat' : 'green'}
                      >
                        {payment.kind === 'advance' ? 'دفعة مقدمة' : 'دفعة نهائية'}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>العميل:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{getCustomerName(payment.customer_id)}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>البيع:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{payment.sale_id ? getSaleInfo(payment.sale_id) : '-'}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenPaymentModal(payment)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeletePaymentConfirm(payment)}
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
        </div>
      )}

      {/* Customer Modal */}
      <Modal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} title={editingCustomer ? 'تعديل العميل' : texts.addCustomer}>
        <form onSubmit={handleSaveCustomer}>
          <Input label={texts.customerName} value={customerFormData.name} onChange={(e) => setCustomerFormData({ ...customerFormData, name: e.target.value })} required />
          <Input label={texts.phone} value={customerFormData.phone} onChange={(e) => setCustomerFormData({ ...customerFormData, phone: e.target.value })} />
          <Input label={texts.address} value={customerFormData.address} onChange={(e) => setCustomerFormData({ ...customerFormData, address: e.target.value })} />
          <Textarea label={texts.notes} value={customerFormData.notes} onChange={(e) => setCustomerFormData({ ...customerFormData, notes: e.target.value })} rows={3} />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingCustomer} className="flex-1">{texts.save}</Button>
            <Button type="button" variant="outline" onClick={() => setIsCustomerModalOpen(false)} className="flex-1">{texts.cancel}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteCustomerConfirm}
        onClose={() => setDeleteCustomerConfirm(null)}
        onConfirm={handleDeleteCustomer}
        title={texts.confirmDelete}
        message={deleteCustomerConfirm?.name || ''}
      />

      {/* Sale Modal */}
      <Modal isOpen={isSaleModalOpen} onClose={() => setIsSaleModalOpen(false)} title={editingSale ? 'تعديل البيع' : texts.addSale}>
        <form onSubmit={handleSaveSale}>
          <Select label={texts.customers} value={saleFormData.customer_id} onChange={(e) => setSaleFormData({ ...saleFormData, customer_id: e.target.value })}>
            <option value="">اختر عميل</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select label={texts.animals} value={saleFormData.animal_id} onChange={(e) => setSaleFormData({ ...saleFormData, animal_id: e.target.value })}>
            <option value="">اختر حيوان</option>
            {animals.map((a) => <option key={a.id} value={a.id}>{a.tag_number} - {a.name || ''}</option>)}
          </Select>
          <Input label={texts.salePrice} type="number" step="0.01" value={saleFormData.price} onChange={(e) => setSaleFormData({ ...saleFormData, price: parseFloat(e.target.value) })} required />
          <Input label={texts.saleDate} type="date" value={saleFormData.sale_date} onChange={(e) => setSaleFormData({ ...saleFormData, sale_date: e.target.value })} required />
          <Input label={texts.seasonYear} type="number" value={saleFormData.season_year || ''} onChange={(e) => setSaleFormData({ ...saleFormData, season_year: e.target.value ? parseInt(e.target.value) : undefined })} />
          <Input label={texts.deliveryDate} type="date" value={saleFormData.delivery_date} onChange={(e) => setSaleFormData({ ...saleFormData, delivery_date: e.target.value })} />
          <Select label={texts.saleStatus} value={saleFormData.status} onChange={(e) => setSaleFormData({ ...saleFormData, status: e.target.value as SaleStatus })}>
            <option value="reserved">{texts.reserved}</option>
            <option value="sold">{texts.sold}</option>
            <option value="cancelled">{texts.cancelled}</option>
          </Select>
          <Textarea label={texts.notes} value={saleFormData.notes} onChange={(e) => setSaleFormData({ ...saleFormData, notes: e.target.value })} rows={3} />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingSale} className="flex-1">{texts.save}</Button>
            <Button type="button" variant="outline" onClick={() => setIsSaleModalOpen(false)} className="flex-1">{texts.cancel}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteSaleConfirm}
        onClose={() => setDeleteSaleConfirm(null)}
        onConfirm={handleDeleteSale}
        title={texts.confirmDelete}
        message={`${deleteSaleConfirm?.price.toFixed(2)} MAD`}
      />

      {/* Settings Modal */}
      <Modal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} title="إعدادات العيد">
        <form onSubmit={handleSaveSettings}>
          <Input label={texts.targetAnimals} type="number" value={settingsFormData.target_animals || ''} onChange={(e) => setSettingsFormData({ ...settingsFormData, target_animals: e.target.value ? parseInt(e.target.value) : undefined })} />
          <Input label={texts.targetRevenue} type="number" step="0.01" value={settingsFormData.target_revenue || ''} onChange={(e) => setSettingsFormData({ ...settingsFormData, target_revenue: e.target.value ? parseFloat(e.target.value) : undefined })} />
          <Input label={texts.eidDate} type="date" value={settingsFormData.eid_date} onChange={(e) => setSettingsFormData({ ...settingsFormData, eid_date: e.target.value })} />
          <Textarea label={texts.notes} value={settingsFormData.notes} onChange={(e) => setSettingsFormData({ ...settingsFormData, notes: e.target.value })} rows={3} />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingSettings} className="flex-1">{texts.save}</Button>
            <Button type="button" variant="outline" onClick={() => setIsSettingsModalOpen(false)} className="flex-1">{texts.cancel}</Button>
          </div>
        </form>
      </Modal>

      {/* Payment Modal */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title={editingPayment ? 'تعديل الدفعة' : 'إضافة دفعة'}>
        <form onSubmit={handleSavePayment}>
          <Select label="نوع الدفعة" value={paymentFormData.kind} onChange={(e) => setPaymentFormData({ ...paymentFormData, kind: e.target.value as any })}>
            <option value="advance">دفعة مقدمة</option>
            <option value="payment">دفعة نهائية</option>
          </Select>
          <Select label={texts.customers} value={paymentFormData.customer_id || ''} onChange={(e) => setPaymentFormData({ ...paymentFormData, customer_id: e.target.value || undefined })}>
            <option value="">اختر عميل</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          {paymentFormData.kind === 'payment' && (
            <Select label={texts.sales} value={paymentFormData.sale_id || ''} onChange={(e) => setPaymentFormData({ ...paymentFormData, sale_id: e.target.value || undefined })}>
              <option value="">اختر بيع</option>
              {sales.map((s) => <option key={s.id} value={s.id}>{s.price.toFixed(2)} MAD - {s.sale_date}</option>)}
            </Select>
          )}
          <Input label="المبلغ" type="number" step="0.01" value={paymentFormData.amount} onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: parseFloat(e.target.value) })} required />
          <Input label="تاريخ الدفع" type="date" value={paymentFormData.payment_date} onChange={(e) => setPaymentFormData({ ...paymentFormData, payment_date: e.target.value })} required />
          <Select label="طريقة الدفع" value={paymentFormData.payment_method} onChange={(e) => setPaymentFormData({ ...paymentFormData, payment_method: e.target.value })}>
            <option value="">اختر طريقة الدفع</option>
            <option value="cash">نقداً</option>
            <option value="bank_transfer">تحويل بنكي</option>
            <option value="check">شيك</option>
          </Select>
          <Textarea label={texts.notes} value={paymentFormData.notes} onChange={(e) => setPaymentFormData({ ...paymentFormData, notes: e.target.value })} rows={3} />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingPayment} className="flex-1">{texts.save}</Button>
            <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)} className="flex-1">{texts.cancel}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletePaymentConfirm}
        onClose={() => setDeletePaymentConfirm(null)}
        onConfirm={handleDeletePayment}
        title={texts.confirmDelete}
        message={`${deletePaymentConfirm?.amount.toFixed(2)} MAD`}
      />
    </div>
  )
}
