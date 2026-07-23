'use client'

import { Car, Offer } from '@/lib/types'
import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Star, ArrowLeft, Tag } from 'lucide-react'
import BookingModal from '@/components/BookingModal'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import Link from 'next/link'

export default function CarDetailClient({ car, offers }: { car: Car; offers: Offer[] }) {
  const [imageIdx, setImageIdx] = useState(0)
  const [showBooking, setShowBooking] = useState(false)
  const images = car.images && car.images.length > 0 ? car.images : []

  const now = new Date()
  const activeOffer = offers.find(o =>
    o.is_active &&
    (o.car_id === null || o.car_id === car.id) &&
    new Date(o.start_date) <= now &&
    new Date(o.end_date) >= now
  )

  const effectiveRate = car.discount_price ?? (activeOffer
    ? car.price_per_day * (1 - activeOffer.discount_percent / 100)
    : car.price_per_day)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      {/* Navbar */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 40,
        background: 'rgba(10,22,40,0.9)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)', padding: '0 1.5rem'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem' }}>
            <ArrowLeft size={16} />
            Back to Fleet
          </Link>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{car.name}</span>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: '2rem', alignItems: 'start' }}
          className="flex-col">

          {/* Image Gallery */}
          <div>
            {images.length > 0 ? (
              <>
                <div style={{ position: 'relative', height: '380px', borderRadius: 16, overflow: 'hidden', marginBottom: '0.75rem' }}>
                  <Image src={images[imageIdx]} alt={car.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 60vw" priority />
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImageIdx(i => i === 0 ? images.length - 1 : i - 1)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-all"
                        aria-label="Previous image">
                        <ChevronLeft size={20} color="white" />
                      </button>
                      <button onClick={() => setImageIdx(i => i === images.length - 1 ? 0 : i + 1)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-all"
                        aria-label="Next image">
                        <ChevronRight size={20} color="white" />
                      </button>
                    </>
                  )}
                </div>
                {images.length > 1 && (
                  <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                    {images.map((url, i) => (
                      <button key={url} onClick={() => setImageIdx(i)}
                        style={{ flexShrink: 0, width: 72, height: 54, borderRadius: 8, overflow: 'hidden', position: 'relative',
                          border: i === imageIdx ? '2px solid var(--gold)' : '2px solid transparent', cursor: 'pointer' }}
                        aria-label={`Thumbnail ${i + 1}`}>
                        <Image src={url} alt="" fill className="object-cover" sizes="72px" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ height: 380, borderRadius: 16, background: 'rgba(15,34,64,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                🚗
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div>
                <span style={{ padding: '0.2rem 0.6rem', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700,
                  background: 'rgba(212,160,23,0.15)', color: 'var(--gold)', display: 'inline-block', marginBottom: '0.5rem' }}>
                  {car.category}
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', lineHeight: 1.2 }}>{car.name}</h1>
              </div>
              <div className="flex items-center gap-1">
                <Star size={16} className="text-yellow-400 fill-yellow-400" />
                <span style={{ color: 'white', fontWeight: 700 }}>4.9</span>
              </div>
            </div>

            {/* Offer badge */}
            {activeOffer && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.875rem', borderRadius: 10, marginBottom: '1rem',
                background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <Tag size={14} className="text-green-400" />
                <span style={{ fontSize: '0.875rem', color: '#10b981', fontWeight: 600 }}>
                  {activeOffer.title} — {activeOffer.discount_percent}% OFF
                </span>
              </div>
            )}

            {/* Price */}
            <div className="glass-card p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  {(car.discount_price || activeOffer) && (
                    <p className="price-original">PKR {Math.round(car.price_per_day).toLocaleString()}/day</p>
                  )}
                  <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--gold)' }}>
                    PKR {Math.round(effectiveRate).toLocaleString()}
                    <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-secondary)' }}>/day</span>
                  </p>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <p>Book now</p>
                  <p>via WhatsApp</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="glass-card p-4 mb-4">
              <h2 style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem', fontSize: '0.9rem' }}>About this car</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{car.description}</p>
            </div>

            {/* Availability */}
            {(car.available_from || car.available_to) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', borderRadius: 10, marginBottom: '1rem',
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.875rem', color: '#ef4444' }}>
                ⚠️ Unavailable: {car.available_from} → {car.available_to}
              </div>
            )}

            {/* Availability status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: car.is_available ? '#10b981' : '#ef4444', flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem', color: car.is_available ? '#10b981' : '#ef4444' }}>
                {car.is_available ? 'Available for booking' : 'Currently unavailable'}
              </span>
            </div>

            <button
              onClick={() => setShowBooking(true)}
              className="btn-gold w-full justify-center text-base pulse-gold"
              disabled={!car.is_available}
              id="car-detail-book-btn"
            >
              {car.is_available ? 'Book This Car' : 'Not Available'}
            </button>
          </div>
        </div>
      </div>

      {showBooking && (
        <BookingModal car={car} offers={offers} onClose={() => setShowBooking(false)} />
      )}
      <WhatsAppFloat />
    </div>
  )
}
