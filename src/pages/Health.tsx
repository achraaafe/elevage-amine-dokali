import React, { useEffect, useState } from 'react'
import { healthTreatmentsApi, healthCampaignsApi } from '../api/health'
import { animalsApi } from '../api/animals'
import { groupsApi } from '../api/groups'
import { texts } from '../lib/texts'
import { HealthTreatment, HealthTreatmentInput, HealthCampaign, HealthCampaignInput } from '../types/health'
import { Animal } from '../types/animals'
import { AnimalGroup } from '../types/groups'
import { PageHeader } from '../ui/PageHeader'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Modal } from '../ui/Modal'
import { Card } from '../ui/Card'
import { EarTagBadge } from '../ui/EarTagBadge'
import { EmptyState } from '../ui/EmptyState'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Tabs } from '../ui/Tabs'
import { AnimalMultiSelect } from '../ui/AnimalMultiSelect'

export const Health: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'treatments' | 'campaigns'>('treatments')
  const [treatments, setTreatments] = useState<HealthTreatment[]>([])
  const [campaigns, setCampaigns] = useState<HealthCampaign[]>([])
  const [animals, setAnimals] = useState<Animal[]>([])
  const [groups, setGroups] = useState<AnimalGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Treatment modal
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false)
  const [editingTreatment, setEditingTreatment] = useState<HealthTreatment | null>(null)
  const [savingTreatment, setSavingTreatment] = useState(false)
  const [deleteTreatmentConfirm, setDeleteTreatmentConfirm] = useState<HealthTreatment | null>(null)
  
  const [treatmentFormData, setTreatmentFormData] = useState<HealthTreatmentInput>({
    animal_id: '',
    treatment_type: '',
    medication_name: '',
    dosage: '',
    administered_date: new Date().toISOString().slice(0, 10),
    withdrawal_days: undefined,
    withdrawal_end_date: undefined,
    vet_name: '',
    cost: undefined,
    notes: '',
  })

  // Campaign modal
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<HealthCampaign | null>(null)
  const [savingCampaign, setSavingCampaign] = useState(false)
  const [deleteCampaignConfirm, setDeleteCampaignConfirm] = useState<HealthCampaign | null>(null)
  
  const [campaignFormData, setCampaignFormData] = useState<HealthCampaignInput & { selected_animals?: string[] }>({
    name: '',
    dosage: '',
    date_administered: new Date().toISOString().slice(0, 10),
    rappel_date: '',
    withdrawal_days: undefined,
    treated_animal_ids: '',
    notes: '',
    selected_animals: [],
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [treatmentsData, campaignsData, animalsData, groupsData] = await Promise.all([
        healthTreatmentsApi.getAll(),
        healthCampaignsApi.getAll(),
        animalsApi.getAll(),
        groupsApi.getAll(),
      ])
      setTreatments(treatmentsData)
      setCampaigns(campaignsData)
      setAnimals(animalsData)
      setGroups(groupsData)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Load health error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenTreatmentModal = (treatment?: HealthTreatment) => {
    if (treatment) {
      setEditingTreatment(treatment)
      setTreatmentFormData({
        animal_id: treatment.animal_id,
        treatment_type: treatment.treatment_type,
        medication_name: treatment.medication_name || '',
        dosage: treatment.dosage || '',
        administered_date: treatment.administered_date,
        withdrawal_days: treatment.withdrawal_days,
        withdrawal_end_date: treatment.withdrawal_end_date,
        vet_name: treatment.vet_name || '',
        cost: treatment.cost,
        notes: treatment.notes || '',
      })
    } else {
      setEditingTreatment(null)
      setTreatmentFormData({
        animal_id: '',
        treatment_type: '',
        medication_name: '',
        dosage: '',
        administered_date: new Date().toISOString().slice(0, 10),
        withdrawal_days: undefined,
        withdrawal_end_date: undefined,
        vet_name: '',
        cost: undefined,
        notes: '',
      })
    }
    setIsTreatmentModalOpen(true)
  }

  const handleSaveTreatment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingTreatment(true)
    setError('')

    try {
      if (editingTreatment) {
        await healthTreatmentsApi.update(editingTreatment.id, treatmentFormData)
      } else {
        await healthTreatmentsApi.create(treatmentFormData)
      }
      await loadData()
      setIsTreatmentModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save treatment error:', err)
    } finally {
      setSavingTreatment(false)
    }
  }

  const handleDeleteTreatment = async () => {
    if (!deleteTreatmentConfirm) return

    try {
      await healthTreatmentsApi.delete(deleteTreatmentConfirm.id)
      await loadData()
      setDeleteTreatmentConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete treatment error:', err)
    }
  }

  const handleOpenCampaignModal = (campaign?: HealthCampaign) => {
    if (campaign) {
      setEditingCampaign(campaign)
      const animalIds = campaign.treated_animal_ids ? campaign.treated_animal_ids.split(',') : []
      setCampaignFormData({
        name: campaign.name,
        dosage: campaign.dosage || '',
        date_administered: campaign.date_administered,
        rappel_date: campaign.rappel_date || '',
        withdrawal_days: campaign.withdrawal_days,
        treated_animal_ids: campaign.treated_animal_ids || '',
        notes: campaign.notes || '',
        selected_animals: animalIds,
      })
    } else {
      setEditingCampaign(null)
      setCampaignFormData({
        name: '',
        dosage: '',
        date_administered: new Date().toISOString().slice(0, 10),
        rappel_date: '',
        withdrawal_days: undefined,
        treated_animal_ids: '',
        notes: '',
        selected_animals: [],
      })
    }
    setIsCampaignModalOpen(true)
  }

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingCampaign(true)
    setError('')

    try {
      const animalIdsString = (campaignFormData.selected_animals || []).join(',')
      const dataToSave = {
        ...campaignFormData,
        treated_animal_ids: animalIdsString,
      }
      if (editingCampaign) {
        await healthCampaignsApi.update(editingCampaign.id, dataToSave)
      } else {
        await healthCampaignsApi.create(dataToSave)
      }
      await loadData()
      setIsCampaignModalOpen(false)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Save campaign error:', err)
    } finally {
      setSavingCampaign(false)
    }
  }

  const handleDeleteCampaign = async () => {
    if (!deleteCampaignConfirm) return

    try {
      await healthCampaignsApi.delete(deleteCampaignConfirm.id)
      await loadData()
      setDeleteCampaignConfirm(null)
    } catch (err: any) {
      setError(err.message || texts.error)
      console.error('Delete campaign error:', err)
    }
  }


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
        <PageHeader title={texts.health} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={texts.health} />

      <Tabs
        tabs={[
          { label: texts.treatments, value: 'treatments' },
          { label: texts.campaigns, value: 'campaigns' },
        ]}
        activeTab={activeTab}
        onChange={(value) => setActiveTab(value as 'treatments' | 'campaigns')}
      />

      {activeTab === 'treatments' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenTreatmentModal()}>
              {texts.addTreatment}
            </Button>
          </div>

          {treatments.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>}
              title={texts.empty}
              description="لا توجد سجلات علاجات"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {treatments.map((treatment) => {
                const animal = animals.find(a => a.id === treatment.animal_id)
                return (
                  <Card key={treatment.id}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{treatment.treatment_type}</h3>
                          {treatment.medication_name && (
                            <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{treatment.medication_name}</p>
                          )}
                        </div>
                        {animal && <EarTagBadge tagNumber={animal.tag_number} />}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.administeredDate}:</span>
                          <span className="mr-2" style={{ color: 'var(--tx)' }}>{treatment.administered_date}</span>
                        </div>
                      </div>

                      {treatment.withdrawal_end_date && (
                        <div className="text-sm">
                          <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.withdrawalEndDate}:</span>
                          <span className="mr-2" style={{ color: 'var(--tx)' }}>{treatment.withdrawal_end_date}</span>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          onClick={() => handleOpenTreatmentModal(treatment)}
                          className="flex-1 text-sm"
                        >
                          تعديل
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => setDeleteTreatmentConfirm(treatment)}
                          className="px-3 text-sm"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        </Button>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'campaigns' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => handleOpenCampaignModal()}>
              {texts.addCampaign}
            </Button>
          </div>

          {campaigns.length === 0 ? (
            <EmptyState
              icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>}
              title={texts.empty}
              description="لا توجد حملات صحية"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {campaigns.map((campaign) => (
                <Card key={campaign.id}>
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{campaign.name}</h3>
                        {campaign.dosage && (
                          <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{campaign.dosage}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.administeredDate}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{campaign.date_administered}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{texts.rappelDate}:</span>
                        <span className="mr-2" style={{ color: 'var(--tx)' }}>{campaign.rappel_date || '-'}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        onClick={() => handleOpenCampaignModal(campaign)}
                        className="flex-1 text-sm"
                      >
                        تعديل
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => setDeleteCampaignConfirm(campaign)}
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

      {/* Treatment Modal */}
      <Modal
        isOpen={isTreatmentModalOpen}
        onClose={() => setIsTreatmentModalOpen(false)}
        title={editingTreatment ? 'تعديل العلاج' : texts.addTreatment}
      >
        <form onSubmit={handleSaveTreatment}>
          <Select
            label={texts.animals}
            value={treatmentFormData.animal_id}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, animal_id: e.target.value })}
            required
          >
            <option value="">اختر حيوان</option>
            {animals.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.tag_number} - {animal.name || ''}
              </option>
            ))}
          </Select>
          <Input
            label={texts.treatmentType}
            value={treatmentFormData.treatment_type}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, treatment_type: e.target.value })}
            required
          />
          <Input
            label={texts.medicationName}
            value={treatmentFormData.medication_name}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, medication_name: e.target.value })}
          />
          <Input
            label={texts.dosage}
            value={treatmentFormData.dosage}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, dosage: e.target.value })}
          />
          <Input
            label={texts.administeredDate}
            type="date"
            value={treatmentFormData.administered_date}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, administered_date: e.target.value })}
            required
          />
          <Input
            label={texts.withdrawalDays}
            type="number"
            value={treatmentFormData.withdrawal_days || ''}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, withdrawal_days: e.target.value ? parseInt(e.target.value) : undefined })}
          />
          <Input
            label={`${texts.withdrawalEndDate} (تلقائي)`}
            type="text"
            value={treatmentFormData.withdrawal_end_date || ''}
            disabled
            style={{
              background: 'var(--line)',
              color: 'var(--mut)',
            }}
          />
          <Input
            label={texts.vetName}
            value={treatmentFormData.vet_name}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, vet_name: e.target.value })}
          />
          <Input
            label={texts.cost}
            type="number"
            step="0.01"
            value={treatmentFormData.cost || ''}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, cost: e.target.value ? parseFloat(e.target.value) : undefined })}
          />
          <Textarea
            label={texts.notes}
            value={treatmentFormData.notes}
            onChange={(e) => setTreatmentFormData({ ...treatmentFormData, notes: e.target.value })}
            rows={3}
          />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingTreatment} className="flex-1">
              {texts.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTreatmentModalOpen(false)}
              className="flex-1"
            >
              {texts.cancel}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTreatmentConfirm}
        onClose={() => setDeleteTreatmentConfirm(null)}
        onConfirm={handleDeleteTreatment}
        title={texts.confirmDelete}
        message={`${deleteTreatmentConfirm?.treatment_type} - ${deleteTreatmentConfirm?.medication_name || ''}`}
      />

      {/* Campaign Modal */}
      <Modal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        title={editingCampaign ? 'تعديل الحملة' : texts.addCampaign}
      >
        <form onSubmit={handleSaveCampaign}>
          <Input
            label={texts.campaignName}
            value={campaignFormData.name}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, name: e.target.value })}
            required
          />
          <Input
            label={texts.dosage}
            value={campaignFormData.dosage}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, dosage: e.target.value })}
          />
          <Input
            label={texts.administeredDate}
            type="date"
            value={campaignFormData.date_administered}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, date_administered: e.target.value })}
            required
          />
          <Input
            label={texts.rappelDate}
            type="date"
            value={campaignFormData.rappel_date}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, rappel_date: e.target.value })}
          />
          <Input
            label={texts.withdrawalDays}
            type="number"
            value={campaignFormData.withdrawal_days || ''}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, withdrawal_days: e.target.value ? parseInt(e.target.value) : undefined })}
          />
          <AnimalMultiSelect
            animals={animals}
            groups={groups}
            selectedIds={campaignFormData.selected_animals || []}
            onChange={(ids) => setCampaignFormData({ ...campaignFormData, selected_animals: ids })}
          />
          <Textarea
            label={texts.notes}
            value={campaignFormData.notes}
            onChange={(e) => setCampaignFormData({ ...campaignFormData, notes: e.target.value })}
            rows={3}
          />
          {error && <ErrorBanner message={error} />}
          <div className="flex gap-2">
            <Button type="submit" loading={savingCampaign} className="flex-1">
              {texts.save}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCampaignModalOpen(false)}
              className="flex-1"
            >
              {texts.cancel}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteCampaignConfirm}
        onClose={() => setDeleteCampaignConfirm(null)}
        onConfirm={handleDeleteCampaign}
        title={texts.confirmDelete}
        message={deleteCampaignConfirm?.name || ''}
      />
    </div>
  )
}
