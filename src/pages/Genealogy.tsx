import React, { useEffect, useState } from 'react'
import { animalsApi } from '../api/animals'
import { texts } from '../lib/texts'
import { Animal } from '../types/animals'
import { PageHeader } from '../ui/PageHeader'
import { Select } from '../ui/Select'
import { Card } from '../ui/Card'
import { LoadingSkeleton } from '../ui/LoadingSkeleton'
import { ErrorBanner } from '../ui/ErrorBanner'

export const Genealogy: React.FC = () => {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAnimals()
  }, [])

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

  const getAnimal = (id?: string) => {
    if (!id) return null
    return animals.find(a => a.id === id)
  }

  const getSiblings = (animal: Animal) => {
    if (!animal.mother_id && !animal.father_id) return []
    return animals.filter(a => 
      a.id !== animal.id && 
      (a.mother_id === animal.mother_id || a.father_id === animal.father_id)
    )
  }

  const getOffspring = (animal: Animal) => {
    return animals.filter(a => 
      a.mother_id === animal.id || a.father_id === animal.id
    )
  }

  const AnimalCard = ({ animal, title }: { animal: Animal | null | undefined, title: string }) => {
    if (!animal) return (
      <Card style={{ background: 'var(--gb)', color: 'var(--mut)' }}>
        <p className="font-medium" style={{ fontFamily: 'var(--font)' }}>{title}</p>
        <p className="text-sm" style={{ fontFamily: 'var(--font)' }}>غير محدد</p>
      </Card>
    )

    return (
      <Card style={{ borderRight: '4px solid var(--g)' }}>
        <p className="text-sm mb-1" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{title}</p>
        <p className="font-bold" style={{ color: 'var(--g)', fontFamily: 'var(--font)' }}>{animal.tag_number}</p>
        <p className="text-sm" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{animal.name || '-'}</p>
        <p className="text-xs" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>{animal.sex === 'M' ? 'ذكر' : 'أنثى'}</p>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-8 w-48" />
        <LoadingSkeleton className="h-32" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title={texts.genealogy} />
        <ErrorBanner message={error} onDismiss={() => setError('')} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={texts.genealogy} />

      <Card>
        <Select
          label="اختر حيوان"
          value={selectedAnimal?.id || ''}
          onChange={(e) => setSelectedAnimal(animals.find(a => a.id === e.target.value) || null)}
        >
          <option value="">اختر حيوان</option>
          {animals.map((animal) => (
            <option key={animal.id} value={animal.id}>
              {animal.tag_number} - {animal.name || ''}
            </option>
          ))}
        </Select>
      </Card>

      {selectedAnimal && (
        <div className="space-y-6">
          {/* Selected Animal */}
          <Card style={{ background: 'var(--gl)', border: '2px solid var(--g)' }}>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--g)', fontFamily: 'var(--font)' }}>الحيوان المحدد</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>رقم العلامة</p>
                <p className="font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{selectedAnimal.tag_number}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الاسم</p>
                <p className="font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{selectedAnimal.name || '-'}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>الجنس</p>
                <p className="font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{selectedAnimal.sex === 'M' ? 'ذكر' : 'أنثى'}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: 'var(--mut)', fontFamily: 'var(--font)' }}>تاريخ الميلاد</p>
                <p className="font-bold" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>{selectedAnimal.birth_date || '-'}</p>
              </div>
            </div>
          </Card>

          {/* Parents */}
          <div>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الآباء</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimalCard animal={getAnimal(selectedAnimal.father_id)} title="الأب" />
              <AnimalCard animal={getAnimal(selectedAnimal.mother_id)} title="الأم" />
            </div>
          </div>

          {/* Siblings */}
          <div>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الإخوة والأخوات</h2>
            {getSiblings(selectedAnimal).length === 0 ? (
              <div className="p-4 text-center" style={{ background: 'var(--gb)', color: 'var(--mut)', fontFamily: 'var(--font)', borderRadius: 'var(--radius)' }}>
                لا يوجد إخوة وأخوات
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getSiblings(selectedAnimal).map((sibling) => (
                  <AnimalCard key={sibling.id} animal={sibling} title="أخ/أخت" />
                ))}
              </div>
            )}
          </div>

          {/* Offspring */}
          <div>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>الذرية</h2>
            {getOffspring(selectedAnimal).length === 0 ? (
              <div className="p-4 text-center" style={{ background: 'var(--gb)', color: 'var(--mut)', fontFamily: 'var(--font)', borderRadius: 'var(--radius)' }}>
                لا يوجد ذرية
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getOffspring(selectedAnimal).map((offspring) => (
                  <AnimalCard key={offspring.id} animal={offspring} title="ابن/ابنة" />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
