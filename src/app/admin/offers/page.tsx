'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Offer, Car } from '@/lib/types'
import { Plus, Pencil, Trash2, X, Loader2 } from 'lucide-react'

import { INITIAL_MOCK_OFFERS, INITIAL_MOCK_CARS } from '@/lib/mockData'

const BLANK_OFFER: Partial<Offer> = {
  car_id: null, title: '', discount_percent: 10,
  start_date: '', end_date: '', is_active: true
}

export default function AdminOffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [cars, setCars] = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editOffer, setEditOffer] = useState<Partial<Offer> | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const supabase = createClient()

  const loadData = async () => {
    try {
      const [{ data: offersData }, { data: carsData }] = await Promise.all([
        supabase.from('offers').select('*').order('created_at' as any, { ascending: false }),
        supabase.from('cars').select('id, name').order('name'),
      ])
      setOffers(offersData && offersData.length > 0 ? offersData : INITIAL_MOCK_OFFERS)
      setCars(carsData && carsData.length > 0 ? (carsData as any) : INITIAL_MOCK_CARS)
    } catch {
      setOffers(INITIAL_MOCK_OFFERS)
      setCars(INITIAL_MOCK_CARS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const openAdd = () => { setEditOffer({ ...BLANK_OFFER }); setError(''); setShowForm(true) }
  const openEdit = (o: Offer) => { setEditOffer({ ...o }); setError(''); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditOffer(null); setError('') }

  const handleSave = async () => {
    if (!editOffer) return
    setSaving(true)
    setError('')
    if (!editOffer.title?.trim()) { setError('Title is required.'); setSaving(false); return }
    if (!editOffer.start_date || !editOffer.end_date) { setError('Start and end dates are required.'); setSaving(false); return }
    if (editOffer.end_date! < editOffer.start_date!) { setError('End date must be after start date.'); setSaving(false); return }

    const payload = {
      car_id: editOffer.car_id || null,
      title: editOffer.title,
      discount_percent: editOffer.discount_percent || 10,
      start_date: editOffer.start_date,
      end_date: editOffer.end_date,
      is_active: editOffer.is_active ?? true,
    }

    if (editOffer.id) {
      await supabase.from('offers').update(payload).eq('id', editOffer.id)
    } else {
      await supabase.from('offers').insert(payload)
    }
    await loadData()
    closeForm()
    setSaving(false)
  }

  const handleToggle = async (o: Offer) => {
    await supabase.from('offers').update({ is_active: !o.is_active }).eq('id', o.id)
    setOffers(prev => prev.map(x => x.id === o.id ? { ...x, is_active: !x.is_active } : x))
  }

  const handleDelete = async (id: string) => {
    await supabase.from('offers').delete().eq('id', id)
    setOffers(prev => prev.filter(o => o.id !== id))
    setDeleteId(null)
  }

  const now = new Date()
  const isActiveNow = (o: Offer) =>
    o.is_active && new Date(o.start_date) <= now && new Date(o.end_date) >= now

  const carName = (id: string | null) =>
    id ? cars.find(c => c.id === id)?.name || 'Unknown Car' : 'All Cars'

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Offers</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{offers.length} offers created</p>
        </div>
        <button onClick={openAdd} className="btn-gold text-sm" id="add-offer-btn">
          <Plus size={16} />
          New Offer
        </button>
      </div>

      {/* Offers Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : offers.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎁</div>
          <p style={{ color: 'var(--text-secondary)' }}>No offers yet. Click "New Offer" to create a discount.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {offers.map(o => (
            <div key={o.id} className="glass-card p-5"
              style={{ borderColor: isActiveNow(o) ? 'rgba(16,185,129,0.3)' : 'rgba(212,160,23,0.15)' }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white mb-1">{o.title}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{carName(o.car_id)}</span>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #d4a017, #f0c040)',
                  color: '#0a1628', fontWeight: 800, fontSize: '1.1rem',
                  padding: '0.25rem 0.6rem', borderRadius: 8
                }}>
                  -{o.discount_percent}%
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <span>📅 {o.start_date}</span>
                <span>→</span>
                <span>{o.end_date}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className={`badge ${isActiveNow(o) ? 'badge-confirmed' : o.is_active ? 'badge-pending' : 'badge-cancelled'}`}>
                  {isActiveNow(o) ? '✓ Live Now' : o.is_active ? 'Scheduled' : 'Inactive'}
                </span>

                <div className="flex items-center gap-2">
                  <label className="toggle">
                    <input type="checkbox" checked={o.is_active} onChange={() => handleToggle(o)} id={`toggle-offer-${o.id}`} />
                    <span className="toggle-slider" />
                  </label>
                  <button onClick={() => openEdit(o)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gold)', padding: '0.25rem' }}
                    title="Edit" id={`edit-offer-${o.id}`}>
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setDeleteId(o.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.25rem' }}
                    title="Delete" id={`delete-offer-${o.id}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && editOffer && (
        <div className="modal-backdrop">
          <div className="glass-card w-full max-w-md" style={{ borderColor: 'rgba(212,160,23,0.3)' }}>
            <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="font-bold text-white text-lg">{editOffer.id ? 'Edit Offer' : 'New Offer'}</h2>
              <button onClick={closeForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '1.25rem' }} className="space-y-4">
              <div>
                <label htmlFor="offer-title" className="input-label">Offer Title *</label>
                <input id="offer-title" type="text" className="input-field" placeholder="Eid Sale - 20% Off"
                  value={editOffer.title || ''} onChange={e => setEditOffer(p => ({ ...p, title: e.target.value }))} />
              </div>

              <div>
                <label htmlFor="offer-car" className="input-label">Apply To</label>
                <select id="offer-car" className="input-field"
                  value={editOffer.car_id || ''}
                  onChange={e => setEditOffer(p => ({ ...p, car_id: e.target.value || null }))}>
                  <option value="">All Cars</option>
                  {cars.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="offer-discount" className="input-label">Discount % *</label>
                  <input id="offer-discount" type="number" className="input-field" min={1} max={99}
                    value={editOffer.discount_percent || ''}
                    onChange={e => setEditOffer(p => ({ ...p, discount_percent: Number(e.target.value) }))} />
                </div>
                <div>
                  <label htmlFor="offer-active" className="input-label">Status</label>
                  <select id="offer-active" className="input-field"
                    value={editOffer.is_active ? 'true' : 'false'}
                    onChange={e => setEditOffer(p => ({ ...p, is_active: e.target.value === 'true' }))}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="offer-start" className="input-label">Start Date *</label>
                  <input id="offer-start" type="date" className="input-field"
                    value={editOffer.start_date || ''}
                    onChange={e => setEditOffer(p => ({ ...p, start_date: e.target.value }))} />
                </div>
                <div>
                  <label htmlFor="offer-end" className="input-label">End Date *</label>
                  <input id="offer-end" type="date" className="input-field"
                    value={editOffer.end_date || ''}
                    onChange={e => setEditOffer(p => ({ ...p, end_date: e.target.value }))} />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg text-sm text-red-400"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={closeForm} className="btn-outline flex-1 justify-center text-sm">Cancel</button>
                <button onClick={handleSave} className="btn-gold flex-1 justify-center text-sm" disabled={saving} id="save-offer-btn">
                  {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : (editOffer.id ? 'Update' : 'Create Offer')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-backdrop">
          <div className="glass-card p-6 max-w-sm w-full text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗑️</div>
            <h3 className="font-bold text-white text-lg mb-2">Delete Offer?</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>This will remove the offer from the public site.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1 justify-center text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 justify-center btn-gold text-sm"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                id="confirm-delete-offer-btn">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
