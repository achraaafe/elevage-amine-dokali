import React, { useEffect, useState } from 'react'
import { animalsApi } from '../api/animals'
import { weightsApi } from '../api/weights'
import { groupsApi } from '../api/groups'
import { texts } from '../lib/texts'
import { Animal, AnimalInput, AnimalSex, AnimalSource, AnimalStatus } from '../types/animals'
import { Weight } from '../types/weights'
import { AnimalGroup } from '../types/groups'
import { PageHeader } from '../ui/PageHeader'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Modal } from '../ui/Modal'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { EarTagBadge } from '../ui/EarTagBadge'
import { Chip } from '../ui/Chip'
import { EmptyState } from '../ui/EmptyState'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export const Animals: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterSex, setFilterSex] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Animal | null>(null)
  
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  const [historyAnimal, setHistoryAnimal] = useState<Animal | null>(null)
  const [weightHistory, setWeightHistory] = useState<Weight[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false)
  const [weightAnimal, setWeightAnimal] = useState<Animal | null>(null)
  const [savingWeight, setSavingWeight] = useState(false)
  const [weightFormData, setWeightFormData] = useState({
    weight: 0,
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  })
  
  const [groups, setGroups] = useState<AnimalGroup[]>([])
  
  const [formData, setFormData] = useState<AnimalInput>({
    tag_number: '',
    name: '',
    breed: 'Sardi',
    sex: 'F',
    birth_date: '',
    source: 'born_on_farm',
    initial_weight: undefined,
    notes: '',
    status: 'active',
    mother_id: undefined,
    father_id: undefined,
    group_id: undefined,
    current_weight: undefined,
    photo_url: undefined,
    purchase_price: undefined,
    purchase_date: undefined,
    souk_name: undefined,
    seller_name: undefined,
  })

  useEffect(() => {
    loadAnimals()
    loadGroups()
  }, [])

  const loadGroups = async () => {
    try {
      const data = await groupsApi.getAll()
      setGroups(data)
    } catch (err: any) {
      console.error('Load groups error:', err)
    }
  }

  const loadAnimals = async () => {
    try {
      setLoading(true)
      const data = await animalsApi.getAll()
      setAnimals(data)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load animals error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (animal?: Animal) => {
    if (animal) {
      setEditingAnimal(animal)
      setFormData({
        tag_number: animal.tag_number,
        name: animal.name || '',
        breed: animal.breed,
        sex: animal.sex,
        birth_date: animal.birth_date || '',
        source: animal.source || 'born_on_farm',
        initial_weight: animal.initial_weight,
        notes: animal.notes || '',
        status: animal.status,
        mother_id: animal.mother_id,
        father_id: animal.father_id,
        group_id: animal.group_id,
        current_weight: animal.current_weight,
        photo_url: animal.photo_url,
        purchase_price: animal.purchase_price,
        purchase_date: animal.purchase_date,
        souk_name: animal.souk_name,
        seller_name: animal.seller_name,
      })
    } else {
      setEditingAnimal(null)
      setFormData({
        tag_number: '',
        name: '',
        breed: 'Sardi',
        sex: 'F',
        birth_date: '',
        source: 'born_on_farm',
        initial_weight: undefined,
        notes: '',
        status: 'active',
        mother_id: undefined,
        father_id: undefined,
        group_id: undefined,
        current_weight: undefined,
        photo_url: undefined,
        purchase_price: undefined,
        purchase_date: undefined,
        souk_name: undefined,
        seller_name: undefined,
      })
    }
    setIsModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (editingAnimal) {
        await animalsApi.update(editingAnimal.id, formData)
      } else {
        await animalsApi.create(formData)
      }
      await loadAnimals()
      setIsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save animal error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      await animalsApi.delete(deleteConfirm.id)
      await loadAnimals()
      setDeleteConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete animal error:', err)
    }
  }

  const handleViewHistory = async (animal: Animal) => {
    setHistoryAnimal(animal)
    setLoadingHistory(true)
    try {
      const history = await weightsApi.getByAnimalId(animal.id)
      setWeightHistory(history)
      setIsHistoryModalOpen(true)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load weight history error:', err)
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleOpenWeightModal = (animal: Animal) => {
    setWeightAnimal(animal)
    setWeightFormData({
      weight: animal.current_weight || 0,
      date: new Date().toISOString().slice(0, 10),
      notes: '',
    })
    setIsWeightModalOpen(true)
  }

  const handleSaveWeight = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!weightAnimal) return
    
    setSavingWeight(true)
    setError('')

    try {
      await weightsApi.setAnimalWeight(
        weightAnimal.id,
        weightFormData.weight,
        weightFormData.date,
        weightFormData.notes
      )
      await loadAnimals()
      setIsWeightModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save weight error:', err)
    } finally {
      setSavingWeight(false)
    }
  }

  const handleDeleteWeight = async (weightId: string) => {
    try {
      await weightsApi.deleteEntry(weightId)
      if (historyAnimal) {
        const history = await weightsApi.getByAnimalId(historyAnimal.id)
        setWeightHistory(history)
      }
      await loadAnimals()
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete weight error:', err)
    }
  }

  const getLastWeightDate = (animal: Animal) => {
    const history = weightHistory.filter(w => w.animal_id === animal.id)
    return history.length > 0 ? history[0].date : '-'
  }

  const filteredAnimals = animals.filter((animal) => {
    const matchesSearch = animal.tag_number.includes(search) ||
      (animal.name && animal.name.includes(search))
    const matchesSex = filterSex === 'all' || animal.sex === filterSex
    const matchesStatus = filterStatus === 'all' || animal.status === filterStatus
    return matchesSearch && matchesSex && matchesStatus
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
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
        <PageHeader title={texts.animals} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.animals}
        action={{
          label: texts.addAnimal,
          onClick: () => handleOpenModal(),
        }}
      />

      {/* Search and Filters - horizontal scroll on phone */}
      <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
        <Input
          placeholder={texts.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-0 flex-1 min-w-[200px]"
        />
        <Chip
          label={filterSex === 'all' ? 'الجنس' : filterSex === 'M' ? texts.male : texts.female}
          active={filterSex !== 'all'}
          onClick={() => setFilterSex(filterSex === 'all' ? 'M' : 'all')}
        />
        <Chip
          label={filterStatus === 'all' ? texts.filterByStatus : filterStatus === 'active' ? texts.active : filterStatus === 'sold' ? texts.animalSold : filterStatus === 'dead' ? texts.dead : filterStatus === 'sick' ? texts.sick : texts.transferred}
          active={filterStatus !== 'all'}
          onClick={() => setFilterStatus(filterStatus === 'all' ? 'active' : 'all')}
        />
      </div>

        {filteredAnimals.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M5 22v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7" /><path d="M7 12h10" /></svg>}
            title={texts.empty}
            description="لا توجد حيوانات مطابقة للبحث"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredAnimals.map((animal, index) => (
              <Card key={animal.id} style={{ animationDelay: `${index * 50}ms` }}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <EarTagBadge tagNumber={animal.tag_number} />
                      {animal.name && (
                        <p className="text-sm mt-2" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{animal.name}</p>
                      )}
                    </div>
                    <Badge
                      variant={
                        animal.status === 'active' ? 'green' :
                        animal.status === 'sold' ? 'wheat' :
                        animal.status === 'dead' ? 'red' :
                        animal.status === 'sick' ? 'red' : 'wheat'
                      }
                    >
                      {animal.status === 'active' ? texts.active :
                       animal.status === 'sold' ? texts.animalSold :
                       animal.status === 'dead' ? texts.dead :
                       animal.status === 'sick' ? texts.sick : texts.transferred}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.breed}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{animal.breed}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.sex}:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{animal.sex === 'M' ? texts.male : texts.female}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الوزن الحالي:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{animal.current_weight || '-'} kg</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>آخر وزن:</span>
                      <span className="mr-2" style={{ color: 'var(--tx)' }}>{getLastWeightDate(animal)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleOpenModal(animal)}
                      className="flex-1 text-sm"
                    >
                      {texts.editAnimal}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleOpenWeightModal(animal)}
                      className="flex-1 text-sm"
                    >
                      تحديث الوزن
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleViewHistory(animal)}
                      className="flex-1 text-sm"
                    >
                      السجل
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setDeleteConfirm(animal)}
                      className="px-3 text-sm"
                      aria-label="حذف"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAnimal ? texts.editAnimal : texts.addAnimal}
      >
        <form onSubmit={handleSave}>
          <Input
            label={texts.tagNumber}
            value={formData.tag_number}
            onChange={(e) => setFormData({ ...formData, tag_number: e.target.value })}
            required
          />
          <Input
            label={texts.name}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label={texts.breed}
            value={formData.breed}
            onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
          />
          <Select
            label={texts.sex}
            value={formData.sex}
            onChange={(e) => setFormData({ ...formData, sex: e.target.value as AnimalSex })}
          >
            <option value="F">{texts.female}</option>
            <option value="M">{texts.male}</option>
          </Select>
          <Input
            label={texts.birthDate}
            type="date"
            value={formData.birth_date}
            onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
          />
          <Select
            label={texts.source}
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value as AnimalSource })}
          >
            <option value="born_on_farm">{texts.bornOnFarm}</option>
            <option value="purchased">{texts.purchased}</option>
          </Select>
          <Input
            label={texts.initialWeight}
            type="number"
            step="0.1"
            value={formData.initial_weight || ''}
            onChange={(e) => setFormData({ ...formData, initial_weight: e.target.value ? parseFloat(e.target.value) : undefined })}
            disabled={editingAnimal !== null}
          />
          <Select
            label={texts.status}
            value={formData.status || 'active'}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as AnimalStatus })}
          >
            <option value="active">{texts.active}</option>
            <option value="sold">{texts.animalSold}</option>
            <option value="dead">{texts.dead}</option>
            <option value="sick">{texts.sick}</option>
            <option value="transferred">{texts.transferred}</option>
          </Select>
          
          {/* Conditional purchase fields */}
          {formData.source === 'purchased' && (
            <>
              <Input
                label={texts.purchasePrice}
                type="number"
                step="0.01"
                value={formData.purchase_price || ''}
                onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value ? parseFloat(e.target.value) : undefined })}
              />
              <Input
                label={texts.purchaseDate}
                type="date"
                value={formData.purchase_date || ''}
                onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
              />
              <Input
                label={texts.soukName}
                value={formData.souk_name || ''}
                onChange={(e) => setFormData({ ...formData, souk_name: e.target.value })}
              />
              <Input
                label={texts.sellerName}
                value={formData.seller_name || ''}
                onChange={(e) => setFormData({ ...formData, seller_name: e.target.value })}
              />
            </>
          )}
          
          {/* Mother selector (females only) */}
          <Select
            label="الأم"
            value={formData.mother_id || ''}
            onChange={(e) => setFormData({ ...formData, mother_id: e.target.value || undefined })}
          >
            <option value="">بدون أم</option>
            {animals.filter(a => a.sex === 'F').map((a) => <option key={a.id} value={a.id}>{a.tag_number} - {a.name || ''}</option>)}
          </Select>
          
          {/* Father selector (males only) */}
          <Select
            label="الأب"
            value={formData.father_id || ''}
            onChange={(e) => setFormData({ ...formData, father_id: e.target.value || undefined })}
          >
            <option value="">بدون أب</option>
            {animals.filter(a => a.sex === 'M').map((a) => <option key={a.id} value={a.id}>{a.tag_number} - {a.name || ''}</option>)}
          </Select>
          
          {/* Group selector */}
          <Select
            label={texts.group}
            value={formData.group_id || ''}
            onChange={(e) => setFormData({ ...formData, group_id: e.target.value || undefined })}
          >
            <option value="">بدون مجموعة</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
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
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={texts.confirmDelete}
        message={`${deleteConfirm?.tag_number} - ${deleteConfirm?.name || ''}`}
      />

      {/* Weight History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title={`${texts.weightHistory}: ${historyAnimal?.tag_number} - ${historyAnimal?.name || ''}`}
      >
        <div className="space-y-4">
          {loadingHistory ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <LoadingSkeleton key={i} className="h-16" />
              ))}
            </div>
          ) : weightHistory.length === 0 ? (
            <EmptyState
              title={texts.empty}
              description="لا توجد سجلات أوزان لهذا الحيوان"
            />
          ) : (
            <div className="space-y-3">
              {weightHistory.map((weight) => {
                const difference = weight.previous_weight ? weight.weight - weight.previous_weight : 0
                return (
                  <Card key={weight.id}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{weight.weight} kg</p>
                          {weight.previous_weight && (
                            <div className="flex items-center gap-1" style={{ color: difference > 0 ? 'var(--g)' : difference < 0 ? 'var(--d)' : 'var(--mut)' }}>
                              {difference > 0 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 15l-6-6-6 6" /></svg>}
                              {difference < 0 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 9l6 6 6-6" /></svg>}
                              <span className="text-sm">({difference > 0 ? '+' : ''}{difference.toFixed(1)} kg)</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{weight.date}</p>
                        {weight.notes && (
                          <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{weight.notes}</p>
                        )}
                      </div>
                      <Button
                        variant="danger"
                        onClick={() => handleDeleteWeight(weight.id)}
                        className="px-2 text-sm"
                        aria-label="حذف سجل الوزن"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsHistoryModalOpen(false)}
              className="flex-1"
            >
              {texts.close}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Update Weight Modal */}
      <Modal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        title={`تحديث وزن: ${weightAnimal?.tag_number} - ${weightAnimal?.name || ''}`}
      >
        <form onSubmit={handleSaveWeight}>
          <div className="space-y-4">
            <div className="p-4" style={{ background: 'var(--gb)', borderRadius: 'var(--radius-card)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الوزن الحالي:</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{weightAnimal?.current_weight || 0} kg</p>
            </div>
            
            <Input
              label="الوزن الجديد"
              type="number"
              step="0.1"
              value={weightFormData.weight}
              onChange={(e) => setWeightFormData({ ...weightFormData, weight: parseFloat(e.target.value) })}
              required
            />
            
            {weightAnimal?.current_weight && (
              <div className="flex items-center gap-2" style={{ color: (weightFormData.weight - (weightAnimal.current_weight || 0)) > 0 ? 'var(--g)' : (weightFormData.weight - (weightAnimal.current_weight || 0)) < 0 ? 'var(--d)' : 'var(--mut)' }}>
                {(weightFormData.weight - (weightAnimal.current_weight || 0)) > 0 && <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 15l-6-6-6 6" /></svg>}
                {(weightFormData.weight - (weightAnimal.current_weight || 0)) < 0 && <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 9l6 6 6-6" /></svg>}
                <span className="font-bold">{(weightFormData.weight - (weightAnimal.current_weight || 0)) > 0 ? '+' : ''}{(weightFormData.weight - (weightAnimal.current_weight || 0)).toFixed(1)} kg</span>
              </div>
            )}
            
            <Input
              label="التاريخ"
              type="date"
              value={weightFormData.date}
              onChange={(e) => setWeightFormData({ ...weightFormData, date: e.target.value })}
              required
            />
            
            <Textarea
              label="ملاحظات"
              value={weightFormData.notes}
              onChange={(e) => setWeightFormData({ ...weightFormData, notes: e.target.value })}
              rows={2}
            />
            
            {error && <ErrorBanner message={error} />}
            
            <div className="flex gap-2">
              <Button type="submit" loading={savingWeight} className="flex-1">
                {texts.save}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsWeightModalOpen(false)}
                className="flex-1"
              >
                {texts.cancel}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
