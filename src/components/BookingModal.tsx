'use client'

import { useState } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, Calendar, Tag, CheckCircle } from 'lucide-react'
import { Car, Offer } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'
import { differenceInDays, format, parseISO } from 'date-fns'

type Step = 1 | 2 | 3 | 4 | 5

interface BookingModalProps {
  car: Car
  offers: Offer[]
  onClose: () => void
}

export default function BookingModal({ car, offers, onClose }: BookingModalProps) {
  const [step, setStep] = useState<Step>(1)
  const [imageIdx, setImageIdx] = useState(0)
  const [pickupDate, setPickupDate] = useState('')
  const [pickupTime, setPickupTime] = useState('09:00')
  const [returnDate, setReturnDate] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('+92')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [bookingDone, setBookingDone] = useState(false)

  const images = car.images && car.images.length > 0 ? car.images : []
  const today = format(new Date(), 'yyyy-MM-dd')

  // Calculate active offer for this car
  const now = new Date()
  const activeOffer = offers.find(o =>
    o.is_active &&
    (o.car_id === null || o.car_id === car.id) &&
    new Date(o.start_date) <= now &&
    new Date(o.end_date) >= now
  )

  const hasDiscount = car.discount_price !== null && car.discount_price! < car.price_per_day
  const effectiveRate = hasDiscount
    ? car.discount_price!
    : activeOffer
    ? car.price_per_day * (1 - activeOffer.discount_percent / 100)
    : car.price_per_day

  const days = pickupDate && returnDate
    ? Math.max(differenceInDays(parseISO(returnDate), parseISO(pickupDate)), 0)
    : 0

  const totalPrice = days * effectiveRate

  // Disabled date range
  const blockedFrom = car.available_from || null
  const blockedTo = car.available_to || null

  const isDateBlocked = (date: string) => {
    if (!blockedFrom || !blockedTo) return false
    return date >= blockedFrom && date <= blockedTo
  }

  const validate = (): boolean => {
    setError('')
    if (step === 2) {
      if (!pickupDate) { setError('Please select a pickup date.'); return false }
      if (!returnDate) { setError('Please select a return date.'); return false }
      if (returnDate <= pickupDate) { setError('Return date must be after pickup date.'); return false }
      if (isDateBlocked(pickupDate) || isDateBlocked(returnDate)) {
        setError('Selected dates overlap with an unavailable period.'); return false
      }
    }
    if (step === 4) {
      if (!customerName.trim()) { setError('Please enter your full name.'); return false }
      if (customerPhone.length < 10) { setError('Please enter a valid phone number.'); return false }
    }
    return true
  }

  const handleNext = () => {
    if (!validate()) return
    setStep((s) => Math.min(s + 1, 5) as Step)
  }

  const handleBack = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 1) as Step)
  }

  const handleConfirm = async () => {
    if (!validate()) return
    setLoading(true)
    setError('')
    const supabase = createClient()
    const newBooking = {
      id: `bk-${Date.now()}`,
      car_id: car.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      pickup_date: pickupDate,
      pickup_time: pickupTime,
      return_date: returnDate,
      total_price: Math.round(totalPrice),
      status: 'pending' as const,
      created_at: new Date().toISOString(),
      car: car
    }

    try {
      await supabase.from('bookings').insert({
        car_id: car.id,
        customer_name: customerName,
        customer_phone: customerPhone,
        pickup_date: pickupDate,
        pickup_time: pickupTime,
        return_date: returnDate,
        total_price: Math.round(totalPrice),
        status: 'pending',
      })
    } catch { /* ignore */ }

    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sufyan_bookings_v1')
      let list = []
      if (saved) {
        try { list = JSON.parse(saved) } catch { /* ignore */ }
      }
      localStorage.setItem('sufyan_bookings_v1', JSON.stringify([newBooking, ...list]))
    }

    const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923247562262'
    const msg = `New Booking Request - Sufyan Rent A Car
Car: ${car.name}
Pickup Date: ${pickupDate} at ${pickupTime}
Return Date: ${returnDate}
Total Days: ${days}
Total Price: PKR ${Math.round(totalPrice).toLocaleString()}
Customer Name: ${customerName}
Phone: ${customerPhone}`

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank')
    setBookingDone(true)
    setLoading(false)
  }

  const stepLabels = ['Car', 'Dates', 'Price', 'Details', 'Confirm']

  if (bookingDone) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="glass-card p-8 max-w-md w-full text-center fade-in-up" onClick={e => e.stopPropagation()}>
          <div className="success-icon">
            <CheckCircle size={40} color="white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Booking Submitted!</h2>
          <p style={{ color: 'var(--text-secondary)' }} className="mb-6">
            Your booking request for <strong className="text-white">{car.name}</strong> has been saved.
            We've opened WhatsApp for you to confirm directly with us.
          </p>
          <div className="p-4 rounded-xl mb-6" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <p className="text-green-400 font-semibold">✓ Redirecting to WhatsApp to confirm...</p>
          </div>
          <button className="btn-gold w-full justify-center" onClick={onClose}>Close</button>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto relative fade-in-up"
        onClick={(e) => e.stopPropagation()}
        style={{ borderColor: 'rgba(212,160,23,0.3)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-lg text-white">Book — {car.name}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 transition-colors" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-5 pt-5">
          <div className="step-indicator">
            {stepLabels.map((label, i) => (
              <div key={label} className="step-item">
                <div className="text-center">
                  <div className={`step-circle ${step === i + 1 ? 'active' : step > i + 1 ? 'completed' : ''}`}>
                    {step > i + 1 ? '✓' : i + 1}
                  </div>
                  <span className="text-xs mt-1 block hidden sm:block" style={{ color: step === i + 1 ? 'var(--gold)' : 'var(--text-secondary)' }}>
                    {label}
                  </span>
                </div>
                {i < stepLabels.length - 1 && (
                  <div className={`step-line ${step > i + 1 ? 'completed' : ''}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          {/* Step 1 — Car Detail */}
          {step === 1 && (
            <div>
              {images.length > 0 ? (
                <div className="relative h-56 rounded-xl overflow-hidden mb-4">
                  <Image src={images[imageIdx]} alt={car.name} fill className="object-cover" sizes="672px" />
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImageIdx(i => i === 0 ? images.length - 1 : i - 1)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center"
                        aria-label="Previous">
                        <ChevronLeft size={16} color="white" />
                      </button>
                      <button onClick={() => setImageIdx(i => i === images.length - 1 ? 0 : i + 1)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center"
                        aria-label="Next">
                        <ChevronRight size={16} color="white" />
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setImageIdx(i)}
                            className={`h-1.5 rounded-full transition-all ${i === imageIdx ? 'w-4 bg-yellow-400' : 'w-1.5 bg-white/50'}`}
                            aria-label={`Image ${i + 1}`} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="h-40 rounded-xl flex items-center justify-center text-5xl mb-4"
                  style={{ background: 'rgba(15,34,64,0.5)' }}>🚗</div>
              )}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-xl font-bold text-white">{car.name}</h3>
                  <span className="text-sm px-2 py-0.5 rounded" style={{ background: 'rgba(212,160,23,0.15)', color: 'var(--gold)' }}>
                    {car.category}
                  </span>
                </div>
                <div className="text-right">
                  {(hasDiscount || activeOffer) && (
                    <p className="price-original">PKR {Math.round(car.price_per_day).toLocaleString()}/day</p>
                  )}
                  <p className="text-xl font-bold" style={{ color: 'var(--gold)' }}>
                    PKR {Math.round(effectiveRate).toLocaleString()}/day
                  </p>
                </div>
              </div>
              {activeOffer && (
                <div className="flex items-center gap-2 p-2 rounded-lg mb-3"
                  style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <Tag size={14} className="text-green-400" />
                  <span className="text-sm text-green-400 font-semibold">
                    {activeOffer.title} — {activeOffer.discount_percent}% OFF applied!
                  </span>
                </div>
              )}
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{car.description}</p>
            </div>
          )}

          {/* Step 2 — Dates */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4">Select Dates & Time</h3>
              <div>
                <label htmlFor="pickup-date" className="input-label">Pickup Date</label>
                <input
                  id="pickup-date"
                  type="date"
                  className="input-field"
                  value={pickupDate}
                  min={today}
                  onChange={e => setPickupDate(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="pickup-time" className="input-label">Pickup Time</label>
                <input
                  id="pickup-time"
                  type="time"
                  className="input-field"
                  value={pickupTime}
                  onChange={e => setPickupTime(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="return-date" className="input-label">Return Date</label>
                <input
                  id="return-date"
                  type="date"
                  className="input-field"
                  value={returnDate}
                  min={pickupDate || today}
                  onChange={e => setReturnDate(e.target.value)}
                />
              </div>
              {(blockedFrom && blockedTo) && (
                <div className="flex items-center gap-2 p-3 rounded-lg text-sm"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444' }}>
                  <Calendar size={14} />
                  <span>Car unavailable: {blockedFrom} to {blockedTo}</span>
                </div>
              )}
            </div>
          )}

          {/* Step 3 — Pricing Summary */}
          {step === 3 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Pricing Summary</h3>
              <div className="rounded-xl p-5 space-y-3" style={{ background: 'rgba(10,22,40,0.6)', border: '1px solid var(--border)' }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Pickup Date</span>
                  <span className="font-semibold text-white">{pickupDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Return Date</span>
                  <span className="font-semibold text-white">{returnDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Total Days</span>
                  <span className="font-semibold text-white">{days} day{days !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Daily Rate</span>
                  <span className="font-semibold" style={{ color: 'var(--gold)' }}>
                    PKR {Math.round(effectiveRate).toLocaleString()}
                    {(hasDiscount || activeOffer) && (
                      <span className="line-through ml-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {Math.round(car.price_per_day).toLocaleString()}
                      </span>
                    )}
                  </span>
                </div>
                {activeOffer && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-400">Offer: {activeOffer.title}</span>
                    <span className="text-green-400 font-semibold">-{activeOffer.discount_percent}%</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-white font-bold">Total Price</span>
                  <span className="text-2xl font-bold" style={{ color: 'var(--gold)' }}>
                    PKR {Math.round(totalPrice).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Step 4 — Customer Details */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white mb-4">Your Details</h3>
              <div>
                <label htmlFor="customer-name" className="input-label">Full Name *</label>
                <input
                  id="customer-name"
                  type="text"
                  className="input-field"
                  placeholder="Muhammad Ali"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="customer-phone" className="input-label">Phone Number *</label>
                <input
                  id="customer-phone"
                  type="tel"
                  className="input-field"
                  placeholder="+923001234567"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 5 — Final Review */}
          {step === 5 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Review & Confirm</h3>
              <div className="rounded-xl p-5 space-y-3 mb-4" style={{ background: 'rgba(10,22,40,0.6)', border: '1px solid var(--border)' }}>
                {[
                  { label: 'Car', value: car.name },
                  { label: 'Pickup', value: `${pickupDate} at ${pickupTime}` },
                  { label: 'Return', value: returnDate },
                  { label: 'Days', value: `${days}` },
                  { label: 'Customer', value: customerName },
                  { label: 'Phone', value: customerPhone },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span className="font-semibold text-white text-right max-w-[60%]">{value}</span>
                  </div>
                ))}
                <div className="border-t pt-3 flex justify-between" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-white font-bold">Total</span>
                  <span className="text-2xl font-bold" style={{ color: 'var(--gold)' }}>
                    PKR {Math.round(totalPrice).toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="text-sm text-center mb-4" style={{ color: 'var(--text-secondary)' }}>
                Clicking "Confirm Booking" will save your request and open WhatsApp to finalize with us.
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-3 rounded-lg text-sm text-red-400"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button onClick={handleBack} className="btn-outline flex-1 justify-center">
                Back
              </button>
            )}
            {step < 5 ? (
              <button onClick={handleNext} className="btn-gold flex-1 justify-center" id={`booking-next-step-${step}`}>
                {step === 1 ? 'Book Now' : step === 4 ? 'Review' : 'Continue'}
              </button>
            ) : (
              <button
                onClick={handleConfirm}
                className="btn-gold flex-1 justify-center"
                disabled={loading}
                id="confirm-booking-btn"
              >
                {loading ? 'Saving...' : '✓ Confirm Booking & WhatsApp'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
