import React, { useEffect, useState } from 'react'
import { breedingsApi } from '../api/breeding'
import { gestationsApi } from '../api/gestations'
import { animalsApi } from '../api/animals'
import { texts } from '../lib/texts'
import { Breeding, BreedingInput, BreedingType } from '../types/breeding'
import { Gestation, GestationStatus } from '../types/gestations'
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

export const BreedingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'breeding' | 'pregnancy'>('breeding')
  const [breedings, setBreedings] = useState<Breeding[]>([])
  const [gestations, setGestations] = useState<Gestation[]>([])
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBreeding, setEditingBreeding] = useState<Breeding | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Breeding | null>(null)
  
  const [formData, setFormData] = useState<BreedingInput>({
    ram_id: '',
    ewe_id: '',
    breeding_date: new Date().toISOString().slice(0, 10),
    type: 'natural',
    notes: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [breedingsData, gestationsData, animalsData] = await Promise.all([
        breedingsApi.getAll(),
        gestationsApi.getAll(),
        animalsApi.getAll(),
      ])
      setBreedings(breedingsData)
      setGestations(gestationsData)
      setAnimals(animalsData)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load breeding error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (breeding?: Breeding) => {
    if (breeding) {
      setEditingBreeding(breeding)
      setFormData({
        ram_id: breeding.ram_id,
        ewe_id: breeding.ewe_id,
        breeding_date: breeding.breeding_date,
        type: breeding.type,
        notes: breeding.notes || '',
      })
    } else {
      setEditingBreeding(null)
      setFormData({
        ram_id: '',
        ewe_id: '',
        breeding_date: new Date().toISOString().slice(0, 10),
        type: 'natural',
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
      if (editingBreeding) {
        await breedingsApi.update(editingBreeding.id, formData)
      } else {
        await breedingsApi.create(formData)
      }
      await loadData()
      setIsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save breeding error:', err)
    } finally {
      setSaving(false)
    }
  }

  const getDaysRemaining = (expectedDate: string) => {
    const today = new Date()
    const due = new Date(expectedDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const handleUpdateGestationStatus = async (gestation: Gestation, newStatus: GestationStatus) => {
    try {
      await gestationsApi.update(gestation.id, { status: newStatus })
      await loadData()
    } catch (err: any) {
      setError(err.message || texts.error)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      await breedingsApi.delete(deleteConfirm.id)
      await loadData()
      setDeleteConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete breeding error:', err)
    }
  }

  const getAnimalName = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId)
    return animal ? `${animal.tag_number} - ${animal.name || ''}` : animalId
  }

  const rams = animals.filter(a => a.sex === 'M')
  const ewes = animals.filter(a => a.sex === 'F')

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((i) => (
            <LoadingSkeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.breeding} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="التلقيح والحمل"
        action={{
          label: texts.addBreeding,
          onClick: () => handleOpenModal(),
        }}
      />

      <Tabs
        tabs={[
          { label: 'التلقيح', value: 'breeding' },
          { label: 'الحمل', value: 'pregnancy' },
        ]}
        activeTab={activeTab}
        onChange={(value) => setActiveTab(value as 'breeding' | 'pregnancy')}
      />

      {activeTab === 'breeding' && (
        <>
          {breedings.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              title={texts.empty}
              description="لا توجد عمليات تلقيح"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {breedings.map((breeding) => (
                <Card key={breeding.id}>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.ram}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(breeding.ram_id)}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.ewe}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(breeding.ewe_id)}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.breedingDate}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{breeding.breeding_date}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.breedingType}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{breeding.type === 'natural' ? texts.natural : texts.artificial}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenModal(breeding)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteConfirm(breeding)}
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
        </>
      )}

      {activeTab === 'pregnancy' && (
        <>
          {gestations.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              title={texts.empty}
              description="لا توجد حملات"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {gestations.map((gestation) => {
                const daysRemaining = gestation.expected_due_date ? getDaysRemaining(gestation.expected_due_date) : 0
                const breeding = breedings.find(b => b.id === gestation.breeding_id)
                return (
                  <Card key={gestation.id}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.ewe}:</span>
                            <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(gestation.ewe_id)}</span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الأب:</span>
                            <span className="mr-2" style={{ color: 'var(--tx)' }}>{breeding ? getAnimalName(breeding.ram_id) : '-'}</span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>تاريخ الولادة المتوقع:</span>
                            <span className="mr-2" style={{ color: 'var(--tx)' }}>{gestation.expected_due_date}</span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الأيام المتبقية:</span>
                            <span className="mr-2" style={{ color: daysRemaining <= 7 ? 'var(--d)' : 'var(--tx)' }}>{daysRemaining} يوم</span>
                          </div>
                        </div>
                        <Badge
                          variant={
                            gestation.status === 'active' ? 'wheat' :
                            gestation.status === 'confirmed' ? 'green' :
                            gestation.status === 'completed' ? 'green' :
                            gestation.status === 'lost' || gestation.status === 'aborted' ? 'red' :
                            'wheat'
                          }
                        >
                          {gestation.status === 'active' ? 'نشط' :
                           gestation.status === 'confirmed' ? 'مؤكد' :
                           gestation.status === 'completed' ? 'مكتمل' :
                           gestation.status === 'lost' ? 'فقد' :
                           gestation.status === 'aborted' ? 'إجهاض' :
                           gestation.status === 'born' ? 'مولود' :
                           gestation.status}
                        </Badge>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Select
                          value={gestation.status}
                          onChange={(e) => handleUpdateGestationStatus(gestation, e.target.value as GestationStatus)}
                          className="flex-1 text-sm"
                        >
                          <option value="active">نشط</option>
                          <option value="confirmed">مؤكد</option>
                          <option value="completed">مكتمل</option>
                          <option value="lost">فقد</option>
                          <option value="aborted">إجهاض</option>
                          <option value="born">مولود</option>
                        </Select>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBreeding ? 'تعديل التلقيح' : texts.addBreeding}
      >
        <form onSubmit={handleSave}>
          <Select
            label={texts.ram}
            value={formData.ram_id}
            onChange={(e) => setFormData({ ...formData, ram_id: e.target.value })}
            required
          >
            <option value="">اختر الكبش</option>
            {rams.map((ram) => (
              <option key={ram.id} value={ram.id}>
                {ram.tag_number} - {ram.name || ''}
              </option>
            ))}
          </Select>
          <Select
            label={texts.ewe}
            value={formData.ewe_id}
            onChange={(e) => setFormData({ ...formData, ewe_id: e.target.value })}
            required
          >
            <option value="">اختر النعجة</option>
            {ewes.map((ewe) => (
              <option key={ewe.id} value={ewe.id}>
                {ewe.tag_number} - {ewe.name || ''}
              </option>
            ))}
          </Select>
          <Input
            label={texts.breedingDate}
            type="date"
            value={formData.breeding_date}
            onChange={(e) => setFormData({ ...formData, breeding_date: e.target.value })}
            required
          />
          <Select
            label={texts.breedingType}
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as BreedingType })}
          >
            <option value="natural">{texts.natural}</option>
            <option value="artificial">{texts.artificial}</option>
          </Select>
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
        title={texts.confirmDelete}
        message={deleteConfirm?.breeding_date || ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteConfirm(null)}
      />
    </div>
  )
}
