'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Car, Booking } from '@/lib/types'
import { CalendarCheck, Car as CarIcon, TrendingUp, Clock, CheckCircle } from 'lucide-react'
import { format, parseISO, addDays } from 'date-fns'
import Link from 'next/link'

import { INITIAL_MOCK_CARS, INITIAL_MOCK_BOOKINGS } from '@/lib/mockData'

export default function DashboardPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [bookings, setBookings] = useState<(Booking & { car?: Car })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    async function load() {
      try {
        const [{ data: carsData }, { data: bookingsData }] = await Promise.all([
          supabase.from('cars').select('*').order('created_at', { ascending: false }),
          supabase.from('bookings').select('*, car:cars(*)').order('created_at', { ascending: false }).limit(20),
        ])

        let initialCarsList = INITIAL_MOCK_CARS
        let initialBookingsList = INITIAL_MOCK_BOOKINGS
        if (typeof window !== 'undefined') {
          const savedCars = localStorage.getItem('sufyan_cars_fleet_v1')
          if (savedCars) {
            try { initialCarsList = JSON.parse(savedCars) } catch { /* ignore */ }
          }
          const savedBookings = localStorage.getItem('sufyan_bookings_v1')
          if (savedBookings) {
            try { initialBookingsList = JSON.parse(savedBookings) } catch { /* ignore */ }
          }
        }

        setCars(carsData && carsData.length > 0 ? carsData : initialCarsList)
        setBookings(bookingsData && bookingsData.length > 0 ? (bookingsData as any) : initialBookingsList)
      } catch {
        let initialCarsList = INITIAL_MOCK_CARS
        let initialBookingsList = INITIAL_MOCK_BOOKINGS
        if (typeof window !== 'undefined') {
          const savedCars = localStorage.getItem('sufyan_cars_fleet_v1')
          if (savedCars) {
            try { initialCarsList = JSON.parse(savedCars) } catch { /* ignore */ }
          }
          const savedBookings = localStorage.getItem('sufyan_bookings_v1')
          if (savedBookings) {
            try { initialBookingsList = JSON.parse(savedBookings) } catch { /* ignore */ }
          }
        }
        setCars(initialCarsList)
        setBookings(initialBookingsList)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const now = new Date()
  const thisMonth = bookings.filter(b => {
    const d = new Date(b.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const pending = bookings.filter(b => b.status === 'pending')
  const upcoming = bookings.filter(b =>
    b.status !== 'cancelled' &&
    new Date(b.pickup_date) >= now &&
    new Date(b.pickup_date) <= addDays(now, 7)
  )

  const carBookingCount = bookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.car_id] = (acc[b.car_id] || 0) + 1
    return acc
  }, {})
  const topCarId = Object.entries(carBookingCount).sort((a, b) => b[1] - a[1])[0]?.[0]
  const topCar = cars.find(c => c.id === topCarId)

  const stats = [
    { label: 'Total Bookings (Month)', value: thisMonth.length, icon: <CalendarCheck size={24} />, color: '#d4a017' },
    { label: 'Pending Approvals', value: pending.length, icon: <Clock size={24} />, color: '#f59e0b' },
    { label: 'Upcoming (7 days)', value: upcoming.length, icon: <CheckCircle size={24} />, color: '#10b981' },
    { label: 'Active Cars', value: cars.filter(c => c.is_available).length, icon: <CarIcon size={24} />, color: '#3b82f6' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {format(now, 'EEEE, MMMM d yyyy')}
          </p>
        </div>
        <Link href="/admin/cars" className="btn-gold text-sm" id="dashboard-add-car-btn">
          + Add New Car
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {stats.map(({ label, value, icon, color }) => (
          <div key={label} className="glass-card p-5">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>
                  {loading ? '–' : value}
                </p>
              </div>
              <div style={{ color, opacity: 0.8 }}>{icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Most booked car */}
      {topCar && (
        <div className="glass-card p-5 mb-6 flex items-center gap-4">
          <TrendingUp size={24} style={{ color: 'var(--gold)' }} />
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Most Booked Car</p>
            <p className="font-bold text-white">{topCar.name}</p>
          </div>
          <span style={{ marginLeft: 'auto', color: 'var(--gold)', fontWeight: 700 }}>
            {carBookingCount[topCar.id]} bookings
          </span>
        </div>
      )}

      {/* Upcoming Pickups */}
      <div className="glass-card overflow-hidden mb-6">
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 className="font-bold text-white">Upcoming Pickups (Next 7 Days)</h2>
          <Link href="/admin/bookings" style={{ fontSize: '0.8rem', color: 'var(--gold)', textDecoration: 'none' }}>View All →</Link>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="skeleton h-8" />)}
          </div>
        ) : upcoming.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-secondary)' }}>No upcoming pickups in the next 7 days.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Car</th>
                  <th>Pickup</th>
                  <th>Return</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.slice(0, 5).map(b => (
                  <tr key={b.id}>
                    <td>{b.customer_name}<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.customer_phone}</span></td>
                    <td>{(b.car as any)?.name || '—'}</td>
                    <td>{b.pickup_date} {b.pickup_time}</td>
                    <td>{b.return_date}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Bookings */}
      <div className="glass-card overflow-hidden">
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
          <h2 className="font-bold text-white">Recent Bookings</h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="skeleton h-8" />)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-secondary)' }}>No bookings yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Car</th>
                  <th>Pickup</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 8).map(b => (
                  <tr key={b.id}>
                    <td>{b.customer_name}</td>
                    <td>{(b.car as any)?.name || '—'}</td>
                    <td>{b.pickup_date}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 600 }}>PKR {Math.round(b.total_price).toLocaleString()}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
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
