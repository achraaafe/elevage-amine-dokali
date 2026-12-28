import React, { useEffect, useState } from 'react'
import { birthsApi } from '../api/births'
import { gestationsApi } from '../api/gestations'
import { breedingsApi } from '../api/breeding'
import { animalsApi } from '../api/animals'
import { texts } from '../lib/texts'
import { Birth, BirthInput } from '../types/births'
import { Gestation } from '../types/gestations'
import { Breeding } from '../types/breeding'
import { Animal } from '../types/animals'
import { PageHeader } from '../ui/PageHeader'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Modal } from '../ui/Modal'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export const Births: React.FC = () => {
  const [births, setBirths] = useState<Birth[]>([])
  const [gestations, setGestations] = useState<Gestation[]>([])
  const [breedings, setBreedings] = useState<Breeding[]>([])
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBirth, setEditingBirth] = useState<Birth | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Birth | null>(null)
  
  const [formData, setFormData] = useState<BirthInput & { register_lambs_as_animals?: boolean; lambs_data?: any[] }>({
    ewe_id: '',
    ram_id: undefined,
    father_id: undefined,
    gestation_id: undefined,
    birth_date: new Date().toISOString().slice(0, 10),
    number_of_lambs: 0,
    male_lambs: 0,
    female_lambs: 0,
    live_lambs: 0,
    stillborn_lambs: 0,
    delivery_type: undefined,
    notes: '',
    register_lambs_as_animals: false,
    lambs_data: [],
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [birthsData, gestationsData, breedingsData, animalsData] = await Promise.all([
        birthsApi.getAll(),
        gestationsApi.getAll(),
        breedingsApi.getAll(),
        animalsApi.getAll(),
      ])
      setBirths(birthsData)
      setGestations(gestationsData)
      setBreedings(breedingsData)
      setAnimals(animalsData)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load births error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (birth?: Birth) => {
    if (birth) {
      setEditingBirth(birth)
      setFormData({
        ewe_id: birth.ewe_id,
        ram_id: birth.ram_id,
        father_id: birth.father_id,
        gestation_id: birth.gestation_id,
        birth_date: birth.birth_date,
        number_of_lambs: birth.number_of_lambs,
        male_lambs: birth.male_lambs,
        female_lambs: birth.female_lambs,
        live_lambs: birth.live_lambs,
        stillborn_lambs: birth.stillborn_lambs,
        delivery_type: birth.delivery_type,
        notes: birth.notes || '',
      })
    } else {
      setEditingBirth(null)
      setFormData({
        ewe_id: '',
        ram_id: undefined,
        father_id: undefined,
        gestation_id: undefined,
        birth_date: new Date().toISOString().slice(0, 10),
        number_of_lambs: 0,
        male_lambs: 0,
        female_lambs: 0,
        live_lambs: 0,
        stillborn_lambs: 0,
        delivery_type: undefined,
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
      if (editingBirth) {
        // Update existing birth
        const totalLambs = (formData.male_lambs || 0) + (formData.female_lambs || 0)
        const dataToSave = { ...formData, number_of_lambs: totalLambs }
        await birthsApi.update(editingBirth.id, dataToSave)
      } else {
        // Use registerBirth RPC for new births
        await birthsApi.registerBirth(
          formData.ewe_id,
          formData.ram_id || formData.father_id,
          formData.gestation_id,
          formData.birth_date,
          formData.male_lambs,
          formData.female_lambs,
          formData.stillborn_lambs,
          formData.delivery_type,
          formData.notes,
          formData.register_lambs_as_animals,
          formData.lambs_data
        )
      }
      await loadData()
      setIsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save birth error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      await birthsApi.delete(deleteConfirm.id)
      await loadData()
      setDeleteConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete birth error:', err)
    }
  }

  const handleGestationChange = (gestationId: string) => {
    const gestation = gestations.find(g => g.id === gestationId)
    if (gestation) {
      // Find the breeding for this gestation to get the father
      const breeding = breedings.find(b => b.id === gestation.breeding_id)
      setFormData({
        ...formData,
        gestation_id: gestationId,
        ewe_id: gestation.ewe_id,
        ram_id: breeding?.ram_id,
        father_id: breeding?.ram_id,
      })
    }
  }

  const handleAddLambData = () => {
    setFormData({
      ...formData,
      lambs_data: [...(formData.lambs_data || []), { tag_number: '', sex: 'F', weight: 0 }],
    })
  }

  const handleUpdateLambData = (index: number, field: string, value: any) => {
    const updated = [...(formData.lambs_data || [])]
    updated[index] = { ...updated[index], [field]: value }
    setFormData({ ...formData, lambs_data: updated })
  }

  const handleRemoveLambData = (index: number) => {
    setFormData({
      ...formData,
      lambs_data: (formData.lambs_data || []).filter((_, i) => i !== index),
    })
  }

  const getAnimalName = (animalId: string) => {
    const animal = animals.find(a => a.id === animalId)
    return animal ? `${animal.tag_number} - ${animal.name || ''}` : animalId
  }

  const ewes = animals.filter(a => a.sex === 'F')
  const rams = animals.filter(a => a.sex === 'M')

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
        <PageHeader title={texts.births} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.births}
        action={{
          label: texts.addBirth,
          onClick: () => handleOpenModal(),
        }}
      />

      {births.length === 0 ? (
        <EmptyState
          icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
          title={texts.empty}
          description="لا توجد ولادات"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {births.map((birth) => (
            <Card key={birth.id}>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.mother}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{getAnimalName(birth.ewe_id)}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.father}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{birth.ram_id ? getAnimalName(birth.ram_id) : birth.father_id ? getAnimalName(birth.father_id) : '-'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.birthDateRecord}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{birth.birth_date}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.numberOfLambs}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{birth.number_of_lambs}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.maleLambs}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{birth.male_lambs}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.femaleLambs}:</span>
                    <span className="mr-2" style={{ color: 'var(--tx)' }}>{birth.female_lambs}</span>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => handleOpenModal(birth)}
                    className="flex-1 text-sm"
                  >
                    تعديل
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteConfirm(birth)}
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBirth ? 'تعديل الولادة' : texts.addBirth}
      >
        <form onSubmit={handleSave}>
          <Select
            label="ربط بالحمل (اختياري)"
            value={formData.gestation_id || ''}
            onChange={(e) => handleGestationChange(e.target.value)}
          >
            <option value="">بدون ربط</option>
            {gestations.filter(g => g.status !== 'completed' && g.status !== 'born').map((gestation) => (
              <option key={gestation.id} value={gestation.id}>
                {getAnimalName(gestation.ewe_id)} - {gestation.expected_due_date}
              </option>
            ))}
          </Select>
          <Select
            label={texts.mother}
            value={formData.ewe_id}
            onChange={(e) => setFormData({ ...formData, ewe_id: e.target.value })}
            required
          >
            <option value="">اختر الأم</option>
            {ewes.map((ewe) => (
              <option key={ewe.id} value={ewe.id}>
                {ewe.tag_number} - {ewe.name || ''}
              </option>
            ))}
          </Select>
          <Select
            label={texts.father}
            value={formData.ram_id || formData.father_id || ''}
            onChange={(e) => setFormData({ ...formData, ram_id: e.target.value || undefined, father_id: e.target.value || undefined })}
          >
            <option value="">اختر الأب</option>
            {rams.map((ram) => (
              <option key={ram.id} value={ram.id}>
                {ram.tag_number} - {ram.name || ''}
              </option>
            ))}
          </Select>
          <Input
            label={texts.birthDateRecord}
            type="date"
            value={formData.birth_date}
            onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
            required
          />
          <Input
            label={texts.maleLambs}
            type="number"
            value={formData.male_lambs}
            onChange={(e) => setFormData({ ...formData, male_lambs: parseInt(e.target.value) || 0 })}
          />
          <Input
            label={texts.femaleLambs}
            type="number"
            value={formData.female_lambs}
            onChange={(e) => setFormData({ ...formData, female_lambs: parseInt(e.target.value) || 0 })}
          />
          <Input
            label="المواليد الميتة"
            type="number"
            value={formData.stillborn_lambs || 0}
            onChange={(e) => setFormData({ ...formData, stillborn_lambs: parseInt(e.target.value) || 0 })}
          />
          <Select
            label="نوع الولادة"
            value={formData.delivery_type || ''}
            onChange={(e) => setFormData({ ...formData, delivery_type: e.target.value || undefined })}
          >
            <option value="">اختر النوع</option>
            <option value="natural">طبيعي</option>
            <option value="assisted">بمساعدة</option>
            <option value="cesarean">قيصرية</option>
          </Select>
          <div className="flex items-center gap-2 p-3 rounded" style={{ background: 'var(--gb)' }}>
            <input
              type="checkbox"
              id="register_lambs"
              checked={formData.register_lambs_as_animals || false}
              onChange={(e) => setFormData({ ...formData, register_lambs_as_animals: e.target.checked })}
            />
            <label htmlFor="register_lambs" className="cursor-pointer">تسجيل الحملان كحيوانات جديدة</label>
          </div>
          
          {formData.register_lambs_as_animals && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="font-medium" style={{ color: 'var(--tx)' }}>بيانات الحملان</label>
                <Button
                  variant="outline"
                  onClick={handleAddLambData}
                  className="text-sm"
                >
                  + إضافة حمل
                </Button>
              </div>
              {(formData.lambs_data || []).map((lamb, index) => (
                <div key={index} className="p-3 rounded space-y-2" style={{ background: 'var(--gb)' }}>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">حمل #{index + 1}</span>
                    <Button
                      variant="danger"
                      onClick={() => handleRemoveLambData(index)}
                      className="px-2 text-sm"
                    >
                      حذف
                    </Button>
                  </div>
                  <Input
                    label="رقم العلامة"
                    value={lamb.tag_number}
                    onChange={(e) => handleUpdateLambData(index, 'tag_number', e.target.value)}
                  />
                  <Select
                    label="الجنس"
                    value={lamb.sex}
                    onChange={(e) => handleUpdateLambData(index, 'sex', e.target.value)}
                  >
                    <option value="F">أنثى</option>
                    <option value="M">ذكر</option>
                  </Select>
                  <Input
                    label="الوزن (kg)"
                    type="number"
                    step="0.1"
                    value={lamb.weight}
                    onChange={(e) => handleUpdateLambData(index, 'weight', parseFloat(e.target.value))}
                  />
                </div>
              ))}
            </div>
          )}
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
        message={deleteConfirm?.birth_date || ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteConfirm(null)}
      />
    </div>
  )
}
