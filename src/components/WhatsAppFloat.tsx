'use client'

import { MessageCircle } from 'lucide-react'

export default function WhatsAppFloat() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '923247562262'
  return (
    <a
      href={`https://wa.me/${phone}?text=${encodeURIComponent('Hi! I would like to enquire about car rental.')}`}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Chat on WhatsApp"
      id="whatsapp-float-btn"
    >
      <MessageCircle size={28} color="white" fill="white" />
    </a>
  )
}
