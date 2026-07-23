'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Car } from '@/lib/types'
import { Plus, Pencil, Trash2, X, Upload, Loader2, ImageOff } from 'lucide-react'
import Image from 'next/image'
import { INITIAL_MOCK_CARS } from '@/lib/mockData'

const CATEGORIES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van', 'Other']

const BLANK_CAR: Partial<Car> & { newImages?: File[] } = {
  name: '', category: 'Sedan', price_per_day: 0, discount_price: null,
  is_available: true, description: '', images: [],
  available_from: null, available_to: null, newImages: []
}

const STORAGE_KEY = 'sufyan_cars_fleet_v1'

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editCar, setEditCar] = useState<(Partial<Car> & { newImages?: File[] }) | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  const supabase = createClient()

  const getStoredCars = (): Car[] => {
    if (typeof window === 'undefined') return INITIAL_MOCK_CARS
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try { return JSON.parse(saved) } catch { /* ignore */ }
    }
    return INITIAL_MOCK_CARS
  }

  const saveStoredCars = (newCars: Car[]) => {
    setCars(newCars)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newCars))
    }
  }

  const loadCars = async () => {
    try {
      const { data, error: fetchErr } = await supabase.from('cars').select('*').order('created_at', { ascending: false })
      if (!fetchErr && data && data.length > 0) {
        saveStoredCars(data)
      } else {
        setCars(getStoredCars())
      }
    } catch {
      setCars(getStoredCars())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadCars() }, [])

  const openAdd = () => {
    setEditCar({ ...BLANK_CAR })
    setPreviewUrls([])
    setError('')
    setShowForm(true)
  }

  const openEdit = (car: Car) => {
    setEditCar({ ...car, newImages: [] })
    setPreviewUrls([])
    setError('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditCar(null)
    setPreviewUrls([])
    setError('')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setEditCar(prev => ({ ...prev, newImages: [...(prev?.newImages || []), ...files] }))
    const urls = files.map(f => URL.createObjectURL(f))
    setPreviewUrls(prev => [...prev, ...urls])
  }

  const uploadImages = async (files: File[]): Promise<string[]> => {
    const urls: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error: uploadErr } = await supabase.storage.from('car-images').upload(path, file, {
        cacheControl: '3600',
        upsert: true
      })
      if (uploadErr) {
        console.warn('Supabase storage upload error:', uploadErr.message)
        // Fallback convert image to Data URL if storage bucket fails or not configured
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.readAsDataURL(file)
        })
        urls.push(dataUrl)
      } else {
        const { data } = supabase.storage.from('car-images').getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    return urls
  }

  const handleSave = async () => {
    if (!editCar) return
    setSaving(true)
    setError('')

    if (!editCar.name?.trim()) { setError('Car name is required.'); setSaving(false); return }
    if (!editCar.price_per_day || editCar.price_per_day <= 0) { setError('Valid price is required.'); setSaving(false); return }

    try {
      let newImageUrls: string[] = []
      if (editCar.newImages && editCar.newImages.length > 0) {
        newImageUrls = await uploadImages(editCar.newImages)
      }

      const carId = editCar.id || `car-${Date.now()}`
      const newCarRecord: Car = {
        id: carId,
        name: editCar.name,
        category: editCar.category || 'Sedan',
        price_per_day: Number(editCar.price_per_day),
        discount_price: editCar.discount_price ? Number(editCar.discount_price) : null,
        is_available: editCar.is_available ?? true,
        description: editCar.description || '',
        images: [...(editCar.images || []), ...newImageUrls],
        available_from: editCar.available_from || null,
        available_to: editCar.available_to || null,
        created_at: editCar.created_at || new Date().toISOString()
      }

      // Try saving to Supabase DB
      try {
        if (editCar.id) {
          await supabase.from('cars').update(newCarRecord).eq('id', editCar.id)
        } else {
          await supabase.from('cars').insert([newCarRecord])
        }
      } catch (dbErr) {
        console.warn('Supabase DB sync warning:', dbErr)
      }

      // Update local storage and state
      if (editCar.id) {
        const updated = cars.map(c => c.id === editCar.id ? newCarRecord : c)
        saveStoredCars(updated)
      } else {
        const updated = [newCarRecord, ...cars]
        saveStoredCars(updated)
      }

      closeForm()
    } catch (err: any) {
      setError(err.message || 'Failed to save car.')
    }
    setSaving(false)
  }

  const handleToggleAvail = async (car: Car) => {
    const updatedStatus = !car.is_available
    const updatedCars = cars.map(c => c.id === car.id ? { ...c, is_available: updatedStatus } : c)
    saveStoredCars(updatedCars)

    try {
      await supabase.from('cars').update({ is_available: updatedStatus }).eq('id', car.id)
    } catch { /* ignore */ }
  }

  const handleDelete = async (id: string) => {
    const updatedCars = cars.filter(c => c.id !== id)
    saveStoredCars(updatedCars)
    setDeleteId(null)

    try {
      await supabase.from('cars').delete().eq('id', id)
    } catch { /* ignore */ }
  }

  const removeExistingImage = (url: string) => {
    setEditCar(prev => prev ? { ...prev, images: (prev.images || []).filter(u => u !== url) } : prev)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Cars</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{cars.length} cars in fleet</p>
        </div>
        <button onClick={openAdd} className="btn-gold text-sm" id="add-car-btn">
          <Plus size={16} />
          Add New Car
        </button>
      </div>

      {/* Cars Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : cars.length === 0 ? (
          <div className="p-10 text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚗</div>
            <p style={{ color: 'var(--text-secondary)' }}>No cars yet. Click "Add New Car" to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Car</th>
                  <th>Category</th>
                  <th>Price/Day</th>
                  <th>Discount</th>
                  <th>Available</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cars.map(car => (
                  <tr key={car.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {car.images?.[0] ? (
                          <div style={{ width: 48, height: 36, borderRadius: 6, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                            <Image src={car.images[0]} alt={car.name} fill className="object-cover" sizes="48px" unoptimized />
                          </div>
                        ) : (
                          <div style={{ width: 48, height: 36, borderRadius: 6, background: 'rgba(26,58,107,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <ImageOff size={16} style={{ color: 'var(--text-secondary)' }} />
                          </div>
                        )}
                        <span className="font-semibold text-white">{car.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{car.category}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 600 }}>PKR {Math.round(car.price_per_day).toLocaleString()}</td>
                    <td>
                      {car.discount_price
                        ? <span className="text-green-400 font-semibold">PKR {Math.round(car.discount_price).toLocaleString()}</span>
                        : <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                    </td>
                    <td>
                      <label className="toggle" title={car.is_available ? 'Click to mark unavailable' : 'Click to mark available'}>
                        <input
                          type="checkbox"
                          checked={car.is_available}
                          onChange={() => handleToggleAvail(car)}
                          id={`toggle-car-${car.id}`}
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(car)}
                          className="p-1.5 rounded-lg hover:bg-yellow-500/10 transition-colors"
                          style={{ color: 'var(--gold)' }}
                          title="Edit"
                          id={`edit-car-${car.id}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteId(car.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors text-red-400"
                          title="Delete"
                          id={`delete-car-${car.id}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showForm && editCar && (
        <div className="modal-backdrop">
          <div className="glass-card w-full max-w-xl max-h-[90vh] overflow-y-auto"
            style={{ borderColor: 'rgba(212,160,23,0.3)' }}>
            <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="font-bold text-white text-lg">{editCar.id ? 'Edit Car' : 'Add New Car'}</h2>
              <button onClick={closeForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                aria-label="Close"><X size={20} /></button>
            </div>

            <div style={{ padding: '1.25rem' }} className="space-y-4">
              <div>
                <label htmlFor="car-name" className="input-label">Car Name *</label>
                <input id="car-name" type="text" className="input-field"
                  placeholder="Toyota Corolla GLI 2023"
                  value={editCar.name || ''} onChange={e => setEditCar(p => ({ ...p, name: e.target.value }))} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="car-category" className="input-label">Category</label>
                  <select id="car-category" className="input-field"
                    value={editCar.category || 'Sedan'}
                    onChange={e => setEditCar(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="car-available" className="input-label">Available</label>
                  <select id="car-available" className="input-field"
                    value={editCar.is_available ? 'true' : 'false'}
                    onChange={e => setEditCar(p => ({ ...p, is_available: e.target.value === 'true' }))}>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="car-price" className="input-label">Price Per Day (PKR) *</label>
                  <input id="car-price" type="number" className="input-field"
                    placeholder="5000" min={0}
                    value={editCar.price_per_day || ''}
                    onChange={e => setEditCar(p => ({ ...p, price_per_day: Number(e.target.value) }))} />
                </div>
                <div>
                  <label htmlFor="car-discount" className="input-label">Discount Price (PKR)</label>
                  <input id="car-discount" type="number" className="input-field"
                    placeholder="Optional" min={0}
                    value={editCar.discount_price || ''}
                    onChange={e => setEditCar(p => ({ ...p, discount_price: e.target.value ? Number(e.target.value) : null }))} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="avail-from" className="input-label">Unavailable From</label>
                  <input id="avail-from" type="date" className="input-field"
                    value={editCar.available_from || ''}
                    onChange={e => setEditCar(p => ({ ...p, available_from: e.target.value || null }))} />
                </div>
                <div>
                  <label htmlFor="avail-to" className="input-label">Unavailable Until</label>
                  <input id="avail-to" type="date" className="input-field"
                    value={editCar.available_to || ''}
                    onChange={e => setEditCar(p => ({ ...p, available_to: e.target.value || null }))} />
                </div>
              </div>

              <div>
                <label htmlFor="car-desc" className="input-label">Description</label>
                <textarea id="car-desc" className="input-field" rows={3}
                  placeholder="Automatic, 5 seats, fuel-efficient, AC, Bluetooth..."
                  value={editCar.description || ''}
                  onChange={e => setEditCar(p => ({ ...p, description: e.target.value }))} />
              </div>

              {/* Existing images */}
              {editCar.images && editCar.images.length > 0 && (
                <div>
                  <p className="input-label mb-2">Current Images</p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {editCar.images.map(url => (
                      <div key={url} style={{ position: 'relative', width: 72, height: 56, borderRadius: 8, overflow: 'hidden' }}>
                        <Image src={url} alt="" fill className="object-cover" sizes="72px" unoptimized />
                        <button
                          onClick={() => removeExistingImage(url)}
                          style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: 18, height: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          aria-label="Remove image"
                        >
                          <X size={10} color="white" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload new images */}
              <div>
                <p className="input-label mb-2">Upload New Images</p>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} id="car-image-upload" />
                <button onClick={() => fileRef.current?.click()} className="btn-outline w-full justify-center text-sm">
                  <Upload size={16} />
                  Choose Images
                </button>
                {previewUrls.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {previewUrls.map((url, i) => (
                      <div key={url} style={{ position: 'relative', width: 72, height: 56, borderRadius: 8, overflow: 'hidden' }}>
                        <Image src={url} alt="" fill className="object-cover" sizes="72px" unoptimized />
                        <button
                          onClick={() => {
                            setPreviewUrls(prev => prev.filter((_, idx) => idx !== i))
                            setEditCar(prev => prev ? { ...prev, newImages: (prev.newImages || []).filter((_, idx) => idx !== i) } : prev)
                          }}
                          style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: 18, height: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          aria-label="Remove preview"
                        >
                          <X size={10} color="white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-lg text-sm text-red-400"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={closeForm} className="btn-outline flex-1 justify-center text-sm">Cancel</button>
                <button onClick={handleSave} className="btn-gold flex-1 justify-center text-sm" disabled={saving} id="save-car-btn">
                  {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : (editCar.id ? 'Update Car' : 'Add Car')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteId && (
        <div className="modal-backdrop">
          <div className="glass-card p-6 max-w-sm w-full text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗑️</div>
            <h3 className="font-bold text-white text-lg mb-2">Delete Car?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              This action cannot be undone. All booking history will remain intact.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1 justify-center text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 justify-center text-sm btn-gold"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                id="confirm-delete-btn">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
