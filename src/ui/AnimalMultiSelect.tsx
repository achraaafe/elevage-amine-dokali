import React, { useState, useMemo } from 'react'
import { Animal } from '../types/animals'
import { AnimalGroup } from '../types/groups'
import { Button } from './Button'
import { Input } from './Input'
import { Select } from './Select'
import { Badge } from './Badge'
import { Card } from './Card'
import { Modal } from './Modal'
import { Chip } from './Chip'

interface AnimalMultiSelectProps {
  animals: Animal[]
  groups: AnimalGroup[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  label?: string
  placeholder?: string
}

export const AnimalMultiSelect: React.FC<AnimalMultiSelectProps> = ({
  animals,
  groups,
  selectedIds,
  onChange,
  label = 'الحيوانات',
  placeholder = 'اختر الحيوانات',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filterSex, setFilterSex] = useState<string>('all')
  const [filterGroup, setFilterGroup] = useState<string>('all')
  const [lambMonths, setLambMonths] = useState(6)

  const filteredAnimals = useMemo(() => {
    return animals.filter((animal) => {
      const matchesSearch = animal.tag_number.includes(search) ||
        (animal.name && animal.name.includes(search))
      const matchesSex = filterSex === 'all' || animal.sex === filterSex
      const matchesGroup = filterGroup === 'all' || animal.group_id === filterGroup
      return matchesSearch && matchesSex && matchesGroup
    })
  }, [animals, search, filterSex, filterGroup])

  const isLamb = (animal: Animal) => {
    if (!animal.birth_date) return false
    const birthDate = new Date(animal.birth_date)
    const monthsSinceBirth = (Date.now() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
    return monthsSinceBirth < lambMonths
  }

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((i) => i !== id))
    } else {
      onChange([...selectedIds, id])
    }
  }

  const handleSelectAll = () => {
    onChange(filteredAnimals.map((a) => a.id))
  }

  const handleSelectEwes = () => {
    onChange(filteredAnimals.filter((a) => a.sex === 'F').map((a) => a.id))
  }

  const handleSelectRams = () => {
    onChange(filteredAnimals.filter((a) => a.sex === 'M').map((a) => a.id))
  }

  const handleSelectLambs = () => {
    onChange(filteredAnimals.filter(isLamb).map((a) => a.id))
  }

  const handleClear = () => {
    onChange([])
  }

  const selectedCount = selectedIds.length
  const selectedAnimals = animals.filter((a) => selectedIds.includes(a.id))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium" style={{ color: 'var(--tx)', fontFamily: 'var(--font)' }}>
          {label}
        </label>
        <Badge variant="wheat">{selectedCount} محددة</Badge>
      </div>
      
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="w-full justify-start text-left"
      >
        {selectedCount === 0 ? placeholder : `${selectedCount} حيوان محدد`}
      </Button>

      {selectedCount > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedAnimals.slice(0, 5).map((animal) => (
            <div key={animal.id} className="flex items-center gap-1">
              <Chip
                label={`${animal.tag_number} ${animal.name ? `(${animal.name})` : ''}`}
                active
                onClick={() => handleToggle(animal.id)}
              />
            </div>
          ))}
          {selectedCount > 5 && (
            <Chip label={`+${selectedCount - 5} آخرين`} active />
          )}
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
      >
        <div className="space-y-4">
          {/* Search and filters */}
          <div className="space-y-2">
            <Input
              placeholder="بحث بالرقم أو الاسم"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="flex gap-2 flex-wrap">
              <Chip
                label={filterSex === 'all' ? 'الجنس: الكل' : filterSex === 'M' ? 'ذكر' : 'أنثى'}
                active={filterSex !== 'all'}
                onClick={() => setFilterSex(filterSex === 'all' ? 'M' : filterSex === 'M' ? 'F' : 'all')}
              />
              <Select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="flex-1 min-w-[150px]"
              >
                <option value="all">المجموعة: الكل</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </Select>
            </div>
          </div>

          {/* Quick selection buttons */}
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={handleSelectAll} className="text-sm">
              الكل
            </Button>
            <Button variant="outline" onClick={handleSelectEwes} className="text-sm">
              كل الإناث
            </Button>
            <Button variant="outline" onClick={handleSelectRams} className="text-sm">
              كل الذكور
            </Button>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={lambMonths}
                onChange={(e) => setLambMonths(Math.max(1, parseInt(e.target.value) || 6))}
                className="w-20 text-sm"
              />
              <span className="text-sm" style={{ color: 'var(--mut)' }}>شهر</span>
            </div>
            <Button variant="outline" onClick={handleSelectLambs} className="text-sm">
              الحملان
            </Button>
            <Button variant="outline" onClick={handleClear} className="text-sm">
              مسح
            </Button>
          </div>

          {/* Animal list */}
          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredAnimals.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--mut)' }}>
                لا توجد حيوانات مطابقة
              </div>
            ) : (
              filteredAnimals.map((animal) => (
                <div
                  key={animal.id}
                  onClick={() => handleToggle(animal.id)}
                  className="cursor-pointer"
                >
                  <Card
                    className={`transition-all ${
                      selectedIds.includes(animal.id) ? 'ring-2' : ''
                    }`}
                    style={{
                      borderColor: selectedIds.includes(animal.id) ? 'var(--g)' : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(animal.id)}
                        onChange={() => handleToggle(animal.id)}
                        className="w-5 h-5 rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium" style={{ color: 'var(--tx)' }}>
                            {animal.tag_number}
                          </span>
                          {animal.name && (
                            <span style={{ color: 'var(--mut)' }}>({animal.name})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--mut)' }}>
                          <Badge
                            variant={animal.sex === 'M' ? 'wheat' : 'green'}
                            className="text-xs"
                          >
                            {animal.sex === 'M' ? 'ذكر' : 'أنثى'}
                          </Badge>
                          {animal.birth_date && isLamb(animal) && (
                            <Badge variant="wheat" className="text-xs">حمل</Badge>
                          )}
                          <span>{animal.breed}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--gb)' }}>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              إلغاء
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              تأكيد ({selectedCount})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
