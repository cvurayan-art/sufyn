'use client'

import { useState, useEffect } from 'react'
import { Car, Offer } from '@/lib/types'
import CarCard from '@/components/CarCard'
import BookingModal from '@/components/BookingModal'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import { createClient } from '@/lib/supabase/client'
import { MessageCircle, Phone, Star, Shield, Clock, MapPin, ChevronDown, Search } from 'lucide-react'
import Image from 'next/image'

import { INITIAL_MOCK_CARS, INITIAL_MOCK_OFFERS } from '@/lib/mockData'

const CATEGORIES = ['All', 'Sedan', 'SUV', 'Hatchback', 'Luxury', 'Van']

export default function HomePage() {
  const [cars, setCars] = useState<Car[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCar, setSelectedCar] = useState<Car | null>(null)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const supabase = createClient()
    async function load() {
      try {
        const [{ data: carsData }, { data: offersData }] = await Promise.all([
          supabase.from('cars').select('*').eq('is_available', true).order('created_at', { ascending: false }),
          supabase.from('offers').select('*').eq('is_active', true),
        ])
        
        let initialCarsList = INITIAL_MOCK_CARS
        if (typeof window !== 'undefined') {
          const saved = localStorage.getItem('sufyan_cars_fleet_v1')
          if (saved) {
            try { initialCarsList = JSON.parse(saved) } catch { /* ignore */ }
          }
        }

        setCars(carsData && carsData.length > 0 ? carsData : initialCarsList)
        setOffers(offersData && offersData.length > 0 ? offersData : INITIAL_MOCK_OFFERS)
      } catch {
        let initialCarsList = INITIAL_MOCK_CARS
        if (typeof window !== 'undefined') {
          const saved = localStorage.getItem('sufyan_cars_fleet_v1')
          if (saved) {
            try { initialCarsList = JSON.parse(saved) } catch { /* ignore */ }
          }
        }
        setCars(initialCarsList)
        setOffers(INITIAL_MOCK_OFFERS)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getCarOffer = (car: Car) => {
    const now = new Date()
    const o = offers.find(o =>
      o.is_active &&
      (o.car_id === null || o.car_id === car.id) &&
      new Date(o.start_date) <= now &&
      new Date(o.end_date) >= now
    )
    return o ? o.discount_percent : null
  }

  const filtered = cars.filter(c => {
    const matchCat = category === 'All' || c.category === category
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      {/* ─── NAVBAR ─── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 40,
        background: 'rgba(10,22,40,0.9)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem' }}
          className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'linear-gradient(135deg, #d4a017, #f0c040)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20
            }}>🚗</div>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.1 }} className="gold-text">
                Sufyan Rent A Car
              </h1>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                PREMIUM FLEET · BEST PRICES
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923000000000'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold text-sm py-2 px-4 hidden sm:flex"
              id="nav-whatsapp-btn"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="hero-gradient relative overflow-hidden" style={{ padding: '5rem 1.5rem 4rem' }}>
        {/* Background decorative circles */}
        <div style={{
          position: 'absolute', top: '-100px', right: '-100px',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(212,160,23,0.08) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', left: '-80px',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(26,58,107,0.3) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          <div className="fade-in-up">
            <span style={{
              display: 'inline-block', padding: '0.35rem 1rem', borderRadius: 999,
              fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em',
              background: 'rgba(212,160,23,0.15)', color: 'var(--gold)',
              border: '1px solid rgba(212,160,23,0.3)', marginBottom: '1.5rem'
            }}>
              ✦ TRUSTED BY 500+ CUSTOMERS
            </span>
          </div>
          <h1 className="fade-in-up stagger-1" style={{
            fontSize: 'clamp(2rem, 6vw, 4rem)', fontWeight: 900,
            lineHeight: 1.1, marginBottom: '1.25rem'
          }}>
            Drive in Style,
            <br />
            <span className="gold-text">Book in Minutes</span>
          </h1>
          <p className="fade-in-up stagger-2" style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
            color: 'var(--text-secondary)', maxWidth: 580, margin: '0 auto 2.5rem',
            lineHeight: 1.6
          }}>
            Premium cars at unbeatable prices. Sedans, SUVs, Luxury — available across Pakistan.
            Book online and confirm directly via WhatsApp.
          </p>

          <div className="fade-in-up stagger-3 flex items-center justify-center gap-4 flex-wrap">
            <a href="#cars" className="btn-gold text-base">
              Browse Cars
              <ChevronDown size={18} />
            </a>
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923000000000'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline text-base"
              id="hero-whatsapp-btn"
            >
              <MessageCircle size={18} />
              Chat on WhatsApp
            </a>
          </div>

          {/* Stats */}
          <div className="fade-in-up stagger-4 flex items-center justify-center gap-8 mt-12 flex-wrap">
            {[
              { icon: <Star size={18} className="text-yellow-400" />, value: '4.9/5', label: 'Rating' },
              { icon: <Shield size={18} className="text-green-400" />, value: '100%', label: 'Insured' },
              { icon: <Clock size={18} style={{ color: 'var(--gold)' }} />, value: '24/7', label: 'Support' },
              { icon: <MapPin size={18} className="text-blue-400" />, value: 'All Pakistan', label: 'Coverage' },
            ].map(({ icon, value, label }) => (
              <div key={label} className="flex items-center gap-2">
                {icon}
                <div className="text-left">
                  <p className="font-bold text-white text-sm">{value}</p>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Active Offers Banner */}
      {offers.length > 0 && (
        <section style={{ background: 'linear-gradient(135deg, #d4a017, #f0c040)', padding: '1rem 1.5rem' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.2rem' }}>🎉</span>
            <p style={{ fontWeight: 800, color: '#0a1628', textAlign: 'center' }}>
              {offers[0].title} — {offers[0].discount_percent}% OFF! Valid until {offers[0].end_date}
            </p>
            <span style={{ fontSize: '1.2rem' }}>🎉</span>
          </div>
        </section>
      )}

      {/* ─── CARS SECTION ─── */}
      <section id="cars" style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 1.5rem' }}>
        <div className="section-heading">
          <h2 className="text-white">
            Our <span className="gold-text">Fleet</span>
          </h2>
          <p>Choose from our premium selection of well-maintained vehicles</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Search cars..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              id="car-search-input"
            />
          </div>
          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={category === cat ? 'btn-gold py-2 px-3 text-sm' : 'btn-outline py-2 px-3 text-sm'}
                id={`category-${cat.toLowerCase()}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cars grid */}
        {loading ? (
          <div className="cars-grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="glass-card overflow-hidden">
                <div className="skeleton h-52" />
                <div className="p-4 space-y-3">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-1/2" />
                  <div className="skeleton h-10 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚗</div>
            <h3 className="text-xl font-bold text-white mb-2">No Cars Found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              {search || category !== 'All'
                ? 'Try adjusting your filters.'
                : 'No cars are currently available. Please check back soon.'}
            </p>
          </div>
        ) : (
          <div className="cars-grid">
            {filtered.map(car => (
              <CarCard
                key={car.id}
                car={car}
                activeOffer={getCarOffer(car)}
                onBookNow={setSelectedCar}
              />
            ))}
          </div>
        )}
      </section>

      {/* ─── WHY CHOOSE US ─── */}
      <section style={{ background: 'var(--navy-mid)', padding: '4rem 1.5rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="section-heading">
            <h2 className="text-white">Why Choose <span className="gold-text">Sufyan Rent A Car?</span></h2>
            <p>We go above and beyond for your peace of mind</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
            {[
              { icon: '🛡️', title: 'Fully Insured', desc: 'Every car in our fleet is fully insured for your safety' },
              { icon: '💰', title: 'Best Prices', desc: 'Transparent pricing with no hidden fees or surprises' },
              { icon: '🕐', title: '24/7 Support', desc: 'Round-the-clock customer support via WhatsApp' },
              { icon: '🚘', title: 'Clean & Maintained', desc: 'All cars are regularly serviced and deep-cleaned' },
              { icon: '📱', title: 'Easy Booking', desc: 'Book in minutes online and confirm via WhatsApp' },
              { icon: '🗺️', title: 'Nationwide', desc: 'Pickup and drop anywhere across Pakistan' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="glass-card p-5 hover:border-yellow-500/30 transition-all duration-300 hover:-translate-y-1">
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{icon}</div>
                <h3 className="font-bold text-white mb-1">{title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '4rem 1.5rem' }}>
        <div className="section-heading">
          <h2 className="text-white">Customer <span className="gold-text">Reviews</span></h2>
          <p>What our customers say about us</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {[
            { name: 'Ahmed Khan', location: 'Karachi', text: 'Excellent service! The car was spotless and the process was super easy. Will definitely rent again.', rating: 5 },
            { name: 'Sara Malik', location: 'Lahore', text: 'Got a great discount through the offer. The Toyota Corolla was perfect for our family trip. Highly recommended!', rating: 5 },
            { name: 'Usman Ali', location: 'Islamabad', text: 'Professional team, quick WhatsApp confirmation, and the car was delivered on time. 10/10!', rating: 5 },
          ].map(({ name, location, text, rating }) => (
            <div key={name} className="glass-card p-5 hover:border-yellow-500/30 transition-all duration-300">
              <div className="flex gap-1 mb-3">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>
                "{text}"
              </p>
              <div className="flex items-center gap-3">
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--navy-light), var(--gold))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, color: 'white', fontSize: '1rem'
                }}>
                  {name[0]}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{
        background: 'var(--navy-mid)', borderTop: '1px solid var(--border)',
        padding: '3rem 1.5rem 2rem'
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
            <div>
              <h3 className="font-bold text-lg text-white mb-3 gold-text">Sufyan Rent A Car</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Pakistan's trusted car rental service. Premium vehicles, transparent prices, instant WhatsApp booking.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <div className="flex flex-col gap-2">
                {['Browse Cars', 'Book Now', 'Contact Us'].map(link => (
                  <a key={link} href="#cars" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'none' }}
                    className="hover:text-yellow-400 transition-colors">{link}</a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Contact</h4>
              <div className="flex flex-col gap-2">
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923000000000'}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2"
                  style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'none' }}
                >
                  <MessageCircle size={14} />
                  WhatsApp Us
                </a>
                <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <MapPin size={14} />
                  Pakistan
                </div>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              © {new Date().getFullYear()} Sufyan Rent A Car. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      {selectedCar && (
        <BookingModal
          car={selectedCar}
          offers={offers}
          onClose={() => setSelectedCar(null)}
        />
      )}

      {/* Floating WhatsApp */}
      <WhatsAppFloat />
    </div>
  )
}
