'use client'

import { Car } from '@/lib/types'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Star, Calendar, Users, Fuel, Tag } from 'lucide-react'
import Image from 'next/image'

interface CarCardProps {
  car: Car
  activeOffer?: number | null
  onBookNow: (car: Car) => void
}

export default function CarCard({ car, activeOffer, onBookNow }: CarCardProps) {
  const [imageIdx, setImageIdx] = useState(0)
  const images = car.images && car.images.length > 0 ? car.images : []
  const hasImages = images.length > 0

  const effectivePrice = car.discount_price ?? car.price_per_day
  const hasDiscount = car.discount_price !== null && car.discount_price < car.price_per_day

  const discountPercent = hasDiscount
    ? Math.round(((car.price_per_day - car.discount_price!) / car.price_per_day) * 100)
    : activeOffer
    ? activeOffer
    : null

  const finalPrice = activeOffer && !hasDiscount
    ? car.price_per_day * (1 - activeOffer / 100)
    : effectivePrice

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setImageIdx((i) => (i === 0 ? images.length - 1 : i - 1))
  }
  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setImageIdx((i) => (i === images.length - 1 ? 0 : i + 1))
  }

  return (
    <div className="glass-card overflow-hidden group hover:border-yellow-500/40 transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,160,23,0.15)] hover:-translate-y-1">
      {/* Image carousel */}
      <div className="relative h-52 bg-navy-mid overflow-hidden">
        {hasImages ? (
          <>
            <Image
              src={images[imageIdx]}
              alt={car.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Next image"
                >
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setImageIdx(i) }}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${i === imageIdx ? 'bg-yellow-400 w-3' : 'bg-white/50'}`}
                      aria-label={`Image ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0f2240 0%, #1a3a6b 100%)' }}>
            <div className="text-6xl mb-2">🚗</div>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>No image available</span>
          </div>
        )}

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className="px-2 py-1 rounded-md text-xs font-bold"
            style={{ background: 'rgba(10,22,40,0.85)', color: 'var(--gold)', border: '1px solid rgba(212,160,23,0.3)' }}>
            {car.category}
          </span>
        </div>

        {/* Discount badge */}
        {discountPercent && (
          <div className="absolute top-3 right-3">
            <span className="px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1"
              style={{ background: 'rgba(16,185,129,0.9)', color: 'white' }}>
              <Tag size={10} />
              -{discountPercent}%
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-base mb-1 text-white line-clamp-1">{car.name}</h3>

        {/* Features from description (first line) */}
        <p className="text-xs mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
          {car.description}
        </p>

        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <div>
            {(hasDiscount || activeOffer) ? (
              <div className="flex items-center gap-2">
                <span className="price-original">PKR {Math.round(car.price_per_day).toLocaleString()}</span>
                <span className="price-discounted text-lg">PKR {Math.round(finalPrice).toLocaleString()}</span>
              </div>
            ) : (
              <span className="text-xl font-bold" style={{ color: 'var(--gold)' }}>
                PKR {Math.round(car.price_per_day).toLocaleString()}
              </span>
            )}
            <span className="text-xs block" style={{ color: 'var(--text-secondary)' }}>per day</span>
          </div>
          <div className="flex items-center gap-1">
            <Star size={14} className="text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-semibold text-white">4.9</span>
          </div>
        </div>

        {/* Availability indicator */}
        {(car.available_from || car.available_to) && (
          <div className="flex items-center gap-2 mb-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <Calendar size={12} />
            <span>Available from {car.available_from || 'Now'}</span>
          </div>
        )}

        <button
          onClick={() => onBookNow(car)}
          className="btn-gold w-full justify-center text-sm"
          id={`book-car-${car.id}`}
        >
          Book Now
        </button>
      </div>
    </div>
  )
}
