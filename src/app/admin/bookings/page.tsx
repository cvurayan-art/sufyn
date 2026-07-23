'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Booking, Car } from '@/lib/types'
import { CheckCircle, XCircle, Clock, Filter, Phone, MessageCircle, Trash2 } from 'lucide-react'
import { format } from 'date-fns'

import { INITIAL_MOCK_BOOKINGS } from '@/lib/mockData'

type StatusFilter = 'all' | 'pending' | 'confirmed' | 'cancelled'

const STORAGE_KEY_BOOKINGS = 'sufyan_bookings_v1'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<(Booking & { car?: Car })[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [dateFilter, setDateFilter] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const supabase = createClient()

  const getStoredBookings = (): (Booking & { car?: Car })[] => {
    if (typeof window === 'undefined') return INITIAL_MOCK_BOOKINGS
    const saved = localStorage.getItem(STORAGE_KEY_BOOKINGS)
    if (saved) {
      try { return JSON.parse(saved) } catch { /* ignore */ }
    }
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(INITIAL_MOCK_BOOKINGS))
    return INITIAL_MOCK_BOOKINGS
  }

  const saveStoredBookings = (newBookings: (Booking & { car?: Car })[]) => {
    setBookings(newBookings)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(newBookings))
    }
  }

  const loadBookings = async () => {
    try {
      const { data, error: fetchErr } = await supabase
        .from('bookings')
        .select('*, car:cars(*)')
        .order('created_at', { ascending: false })
      if (!fetchErr && data && data.length > 0) {
        saveStoredBookings(data as any)
      } else {
        setBookings(getStoredBookings())
      }
    } catch {
      setBookings(getStoredBookings())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadBookings() }, [])

  const filtered = bookings.filter(b => {
    const matchStatus = statusFilter === 'all' || b.status === statusFilter
    const matchDate = !dateFilter || b.pickup_date === dateFilter
    return matchStatus && matchDate
  })

  const updateStatus = async (id: string, status: Booking['status']) => {
    setUpdatingId(id)
    const updated = bookings.map(b => b.id === id ? { ...b, status } : b)
    saveStoredBookings(updated)
    try {
      await supabase.from('bookings').update({ status }).eq('id', id)
    } catch { /* ignore */ }
    setUpdatingId(null)
  }

  const deleteBooking = async (id: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) return
    setUpdatingId(id)
    const updated = bookings.filter(b => b.id !== id)
    saveStoredBookings(updated)
    try {
      await supabase.from('bookings').delete().eq('id', id)
    } catch { /* ignore */ }
    setUpdatingId(null)
  }

  const statusIcon = (status: Booking['status']) => {
    if (status === 'confirmed') return <CheckCircle size={14} className="text-green-400" />
    if (status === 'cancelled') return <XCircle size={14} className="text-red-400" />
    return <Clock size={14} className="text-yellow-400" />
  }

  const whatsappLink = (b: Booking) => {
    const phone = b.customer_phone.replace(/\D/g, '')
    const msg = `Hi ${b.customer_name}, your booking for ${(b.car as any)?.name || 'the car'} on ${b.pickup_date} has been confirmed. Thank you - Sufyan Rent a Car`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  const counts = {
    all: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Bookings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{bookings.length} total bookings</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <Filter size={16} style={{ color: 'var(--text-secondary)' }} />

        {(['all', 'pending', 'confirmed', 'cancelled'] as StatusFilter[]).map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={statusFilter === status ? 'btn-gold py-1.5 px-3 text-xs' : 'btn-outline py-1.5 px-3 text-xs'}
            id={`filter-${status}`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
            <span style={{ marginLeft: '0.25rem', opacity: 0.7 }}>({counts[status]})</span>
          </button>
        ))}

        <div style={{ marginLeft: 'auto' }}>
          <input
            type="date"
            className="input-field text-sm"
            style={{ padding: '0.4rem 0.75rem' }}
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
            id="date-filter"
          />
        </div>
        {dateFilter && (
          <button onClick={() => setDateFilter('')} className="text-sm" style={{ color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}>
            Clear date
          </button>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-12" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <p style={{ color: 'var(--text-secondary)' }}>No bookings found for this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Car</th>
                  <th>Pickup</th>
                  <th>Return</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.id}>
                    <td>
                      <p className="font-semibold text-white">{b.customer_name}</p>
                      <a href={`tel:${b.customer_phone}`}
                        style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
                        <Phone size={11} /> {b.customer_phone}
                      </a>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{(b.car as any)?.name || '—'}</td>
                    <td>
                      <p className="text-white text-sm">{b.pickup_date}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.pickup_time}</p>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{b.return_date}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 600 }}>PKR {Math.round(b.total_price).toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${b.status} flex items-center gap-1 w-fit`}>
                        {statusIcon(b.status)} {b.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {b.status !== 'confirmed' && (
                          <button
                            onClick={() => updateStatus(b.id, 'confirmed')}
                            className="p-1.5 rounded hover:bg-green-500/10 text-green-400 transition-colors"
                            title="Confirm"
                            disabled={updatingId === b.id}
                            id={`confirm-booking-${b.id}`}
                          >
                            <CheckCircle size={15} />
                          </button>
                        )}
                        {b.status !== 'cancelled' && (
                          <button
                            onClick={() => updateStatus(b.id, 'cancelled')}
                            className="p-1.5 rounded hover:bg-red-500/10 text-red-400 transition-colors"
                            title="Cancel"
                            disabled={updatingId === b.id}
                            id={`cancel-booking-${b.id}`}
                          >
                            <XCircle size={15} />
                          </button>
                        )}
                        <a
                          href={whatsappLink(b)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded hover:bg-green-500/10 transition-colors"
                          style={{ color: '#25d366' }}
                          title="Message customer on WhatsApp"
                          id={`wa-booking-${b.id}`}
                        >
                          <MessageCircle size={15} />
                        </a>
                        <button
                          onClick={() => deleteBooking(b.id)}
                          className="p-1.5 rounded hover:bg-red-500/10 text-red-400 transition-colors"
                          title="Delete booking"
                          disabled={updatingId === b.id}
                          id={`delete-booking-${b.id}`}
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
    </div>
  )
}
