import React, { useEffect, useState } from 'react'
import { feedInventoryApi, stockMovementsApi } from '../api/feeding'
import { texts } from '../lib/texts'
import { FeedInventory, FeedInventoryInput, StockMovement, StockMovementInput, MovementType } from '../types/feeding'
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

export const Feeding: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements'>('inventory')
  const [inventory, setInventory] = useState<FeedInventory[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Inventory modal
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<FeedInventory | null>(null)
  const [savingItem, setSavingItem] = useState(false)
  const [deleteItemConfirm, setDeleteItemConfirm] = useState<FeedInventory | null>(null)
  
  const [inventoryFormData, setInventoryFormData] = useState<FeedInventoryInput>({
    name: '',
    type: '',
    quantity: 0,
    unit: 'kg',
    supplier: '',
    purchase_date: '',
    cost_per_unit: undefined,
    expiry_date: '',
    notes: '',
  })

  // Movement modal
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false)
  const [editingMovement, setEditingMovement] = useState<StockMovement | null>(null)
  const [savingMovement, setSavingMovement] = useState(false)
  const [deleteMovementConfirm, setDeleteMovementConfirm] = useState<StockMovement | null>(null)
  
  const [movementFormData, setMovementFormData] = useState<StockMovementInput & { total_cost?: number }>({
    feed_id: '',
    type: 'in',
    quantity: 0,
    date: new Date().toISOString().slice(0, 10),
    notes: '',
    total_cost: undefined,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [inventoryData, movementsData] = await Promise.all([
        feedInventoryApi.getAll(),
        stockMovementsApi.getAll(),
      ])
      setInventory(inventoryData)
      setMovements(movementsData)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load feeding error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenInventoryModal = (item?: FeedInventory) => {
    if (item) {
      setEditingItem(item)
      setInventoryFormData({
        name: item.name,
        type: item.type || '',
        quantity: item.quantity,
        unit: 'kg',
        supplier: item.supplier || '',
        purchase_date: item.purchase_date || '',
        cost_per_unit: item.cost_per_unit,
        expiry_date: item.expiry_date || '',
        notes: item.notes || '',
      })
    } else {
      setEditingItem(null)
      setInventoryFormData({
        name: '',
        type: '',
        quantity: 0,
        unit: 'kg',
        supplier: '',
        purchase_date: '',
        cost_per_unit: undefined,
        expiry_date: '',
        notes: '',
      })
    }
    setIsInventoryModalOpen(true)
  }

  const handleSaveInventory = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingItem(true)
    setError('')

    // Convert empty strings to undefined for date fields
    const dataToSave = {
      ...inventoryFormData,
      purchase_date: inventoryFormData.purchase_date || undefined,
      expiry_date: inventoryFormData.expiry_date || undefined,
    }

    try {
      if (editingItem) {
        await feedInventoryApi.update(editingItem.id, dataToSave)
      } else {
        await feedInventoryApi.create(dataToSave)
      }
      await loadData()
      setIsInventoryModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save inventory error:', err)
    } finally {
      setSavingItem(false)
    }
  }

  const handleDeleteInventory = async () => {
    if (!deleteItemConfirm) return

    try {
      await feedInventoryApi.delete(deleteItemConfirm.id)
      await loadData()
      setDeleteItemConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete inventory error:', err)
    }
  }

  const handleOpenMovementModal = (movement?: StockMovement) => {
    if (movement) {
      setEditingMovement(movement)
      setMovementFormData({
        feed_id: movement.feed_id,
        type: movement.type,
        quantity: movement.quantity,
        date: movement.date,
        notes: movement.notes || '',
        total_cost: (movement as any).total_cost,
      })
    } else {
      setEditingMovement(null)
      setMovementFormData({
        feed_id: '',
        type: 'in',
        quantity: 0,
        date: new Date().toISOString().slice(0, 10),
        notes: '',
        total_cost: undefined,
      })
    }
    setIsMovementModalOpen(true)
  }

  const handleSaveMovement = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingMovement(true)
    setError('')

    try {
      const dataToSave: StockMovementInput = {
        feed_id: movementFormData.feed_id,
        type: movementFormData.type,
        quantity: movementFormData.quantity,
        date: movementFormData.date,
        notes: movementFormData.notes,
      }
      
      if (editingMovement) {
        await stockMovementsApi.update(editingMovement.id, dataToSave)
      } else {
        await stockMovementsApi.create(dataToSave)
      }
      await loadData()
      setIsMovementModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save movement error:', err)
    } finally {
      setSavingMovement(false)
    }
  }

  const handleDeleteMovement = async () => {
    if (!deleteMovementConfirm) return

    try {
      await stockMovementsApi.delete(deleteMovementConfirm.id)
      await loadData()
      setDeleteMovementConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete movement error:', err)
    }
  }

  const getFeedName = (feedId: string) => {
    const feed = inventory.find(f => f.id === feedId)
    return feed ? feed.name : feedId
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-tile animate-pulse" style={{ background: 'var(--gb)' }} />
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
        <PageHeader title={texts.feeding} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={texts.feeding} />

      <Tabs
        tabs={[
          { label: texts.feedInventory, value: 'inventory' },
          { label: texts.stockMovements, value: 'movements' },
        ]}
        activeTab={activeTab}
        onChange={(value) => setActiveTab(value as 'inventory' | 'movements')}
      />

      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenInventoryModal()}>
              {texts.addFeed}
            </Button>
          </div>

          {inventory.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M2 22h20" /><path d="M12 2v20" /><path d="m16 6-4-4-4 4" /><path d="m16 10-4-4-4 4" /><path d="m16 14-4-4-4 4" /></svg>}
              title={texts.empty}
              description="لا توجد مخزون علف"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {inventory.map((item) => (
                <Card key={item.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{item.name}</h3>
                        {item.type && (
                          <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{item.type}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.currentStock}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{item.quantity_kg || item.quantity} kg</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.supplier}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{item.supplier || '-'}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenInventoryModal(item)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteItemConfirm(item)}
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

      {activeTab === 'movements' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenMovementModal()}>
              {texts.addMovement}
            </Button>
          </div>

          {movements.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M2 22h20" /><path d="M12 2v20" /><path d="m16 6-4-4-4 4" /><path d="m16 10-4-4-4 4" /><path d="m16 14-4-4-4 4" /></svg>}
              title={texts.empty}
              description="لا توجد حركات مخزون"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {movements.map((movement) => (
                <Card key={movement.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{getFeedName(movement.feed_id)}</h3>
                        <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{movement.date}</p>
                      </div>
                      <Badge
                        variant={movement.type === 'in' ? 'green' : 'red'}
                      >
                        {movement.type === 'in' ? texts.movementIn : texts.movementOut}
                      </Badge>
                    </div>
                    
                    <div className="text-sm">
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.quantity}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{movement.quantity}</span>
                    </div>
                    
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenMovementModal(movement)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteMovementConfirm(movement)}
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

      {/* Inventory Modal */}
      <Modal
        isOpen={isInventoryModalOpen}
        onClose={() => setIsInventoryModalOpen(false)}
        title={editingItem ? 'تعديل العلف' : texts.addFeed}
      >
        <form onSubmit={handleSaveInventory}>
          <Input
            label={texts.feedName}
            value={inventoryFormData.name}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, name: e.target.value })}
            required
          />
          <Input
            label={texts.feedType}
            value={inventoryFormData.type}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, type: e.target.value })}
          />
          <Input
            label={texts.quantity}
            type="number"
            step="0.01"
            value={inventoryFormData.quantity}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, quantity: parseFloat(e.target.value) })}
            required
          />
          <Input
            label="التكلفة الإجمالية للشراء"
            type="number"
            step="0.01"
            value={inventoryFormData.cost_per_unit || ''}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, cost_per_unit: e.target.value ? parseFloat(e.target.value) : undefined })}
          />
          <Input
            label={texts.supplier}
            value={inventoryFormData.supplier}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, supplier: e.target.value })}
          />
          <Input
            label={texts.purchaseDate}
            type="date"
            value={inventoryFormData.purchase_date}
            onChange={(e) => setInventoryFormData({ ...inventoryFormData, purchase_date: e.target.value })}
          />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingItem} className="flex-1">
              {texts.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsInventoryModalOpen(false)}
              className="flex-1"
            >
              {texts.cancel}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteItemConfirm}
        onClose={() => setDeleteItemConfirm(null)}
        onConfirm={handleDeleteInventory}
        title={texts.confirmDelete}
        message={deleteItemConfirm?.name || ''}
      />

      {/* Movement Modal */}
      <Modal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        title={editingMovement ? 'تعديل الحركة' : texts.addMovement}
      >
        <form onSubmit={handleSaveMovement}>
          <Select
            label={texts.feedName}
            value={movementFormData.feed_id}
            onChange={(e) => setMovementFormData({ ...movementFormData, feed_id: e.target.value })}
            required
          >
            <option value="">اختر العلف</option>
            {inventory.map((feed) => (
              <option key={feed.id} value={feed.id}>
                {feed.name}
              </option>
            ))}
          </Select>
          <Select
            label={texts.movementType}
            value={movementFormData.type}
            onChange={(e) => setMovementFormData({ ...movementFormData, type: e.target.value as MovementType })}
          >
            <option value="in">شراء / إعادة تخزين</option>
            <option value="out">تغذية (استهلاك)</option>
          </Select>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Input
                label={texts.quantity}
                type="number"
                step="0.01"
                value={movementFormData.quantity}
                onChange={(e) => setMovementFormData({ ...movementFormData, quantity: parseFloat(e.target.value) })}
                required
              />
            </div>
            {movementFormData.feed_id && (
              <div className="text-sm p-2 rounded" style={{ background: 'var(--gb)', color: 'var(--mut)' }}>
                المخزون: {inventory.find(f => f.id === movementFormData.feed_id)?.quantity_kg || 0} kg
              </div>
            )}
          </div>
          <Input
            label={texts.movementDate}
            type="date"
            value={movementFormData.date}
            onChange={(e) => setMovementFormData({ ...movementFormData, date: e.target.value })}
            required
          />
          {movementFormData.type === 'in' && (
            <Input
              label="التكلفة الإجمالية"
              type="number"
              step="0.01"
              value={movementFormData.total_cost || ''}
              onChange={(e) => setMovementFormData({ ...movementFormData, total_cost: e.target.value ? parseFloat(e.target.value) : undefined })}
            />
          )}
          <Textarea
            label={texts.notes}
            value={movementFormData.notes}
            onChange={(e) => setMovementFormData({ ...movementFormData, notes: e.target.value })}
            rows={3}
          />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingMovement} className="flex-1">
              {texts.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsMovementModalOpen(false)}
              className="flex-1"
            >
              {texts.cancel}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteMovementConfirm}
        onClose={() => setDeleteMovementConfirm(null)}
        onConfirm={handleDeleteMovement}
        title={texts.confirmDelete}
        message={`${deleteMovementConfirm?.type === 'in' ? texts.movementIn : texts.movementOut} - ${deleteMovementConfirm?.quantity}`}
      />
    </div>
  )
}

