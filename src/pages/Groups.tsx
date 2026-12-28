import React, { useEffect, useState } from 'react'
import { groupsApi } from '../api/groups'
import { texts } from '../lib/texts'
import { AnimalGroup, AnimalGroupInput, GroupType } from '../types/groups'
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

export const Groups: React.FC = () => {
  const [groups, setGroups] = useState<AnimalGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState<AnimalGroup | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<AnimalGroup | null>(null)
  
  const [formData, setFormData] = useState<AnimalGroupInput>({
    name: '',
    type: undefined,
    capacity: undefined,
    notes: '',
  })

  useEffect(() => {
    loadGroups()
  }, [])

  const loadGroups = async () => {
    try {
      setLoading(true)
      const data = await groupsApi.getAll()
      setGroups(data)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load groups error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (group?: AnimalGroup) => {
    if (group) {
      setEditingGroup(group)
      setFormData({
        name: group.name,
        type: group.type,
        capacity: group.capacity,
        notes: group.notes || '',
      })
    } else {
      setEditingGroup(null)
      setFormData({
        name: '',
        type: undefined,
        capacity: undefined,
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
      if (editingGroup) {
        await groupsApi.update(editingGroup.id, formData)
      } else {
        await groupsApi.create(formData)
      }
      await loadGroups()
      setIsModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save group.error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return

    try {
      await groupsApi.delete(deleteConfirm.id)
      await loadGroups()
      setDeleteConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete group error:', err)
    }
  }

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
        <PageHeader title={texts.groups} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={texts.groups}
        action={{
          label: texts.addGroup,
          onClick: () => handleOpenModal(),
        }}
      />

      {groups.length === 0 ? (
        <EmptyState
          icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
          title={texts.empty}
          description="لا توجد مجموعات"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {groups.map((group) => (
            <Card key={group.id}>
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{group.name}</h3>
                    <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>
                      {group.type === 'barn' ? texts.barn :
                       group.type === 'pasture' ? texts.pasture :
                       group.type === 'pen' ? texts.pen : '-'}
                    </p>
                  </div>
                </div>
                <div className="text-sm">
                  <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.capacity}:</span>
                  <span className="mr-2" style={{ color: 'var(--tx)' }}>{group.capacity || '-'}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => handleOpenModal(group)}
                    className="flex-1 text-sm"
                  >
                    تعديل
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteConfirm(group)}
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
        title={editingGroup ? 'تعديل المجموعة' : texts.addGroup}
      >
        <form onSubmit={handleSave}>
          <Input
            label={texts.groupName}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Select
            label={texts.groupType}
            value={formData.type || ''}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as GroupType })}
          >
            <option value="">اختر النوع</option>
            <option value="barn">{texts.barn}</option>
            <option value="pasture">{texts.pasture}</option>
            <option value="pen">{texts.pen}</option>
          </Select>
          <Input
            label={texts.capacity}
            type="number"
            value={formData.capacity || ''}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value ? parseInt(e.target.value) : undefined })}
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
        message={deleteConfirm?.name || ''}
      />
    </div>
  )
}
