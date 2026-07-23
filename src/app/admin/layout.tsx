'use client'

import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, Car, CalendarCheck, Tag, LogOut, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/cars', label: 'Manage Cars', icon: Car },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/admin/offers', label: 'Offers', icon: Tag },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const Sidebar = () => (
    <aside className="admin-sidebar">
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'linear-gradient(135deg, #d4a017, #f0c040)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem'
          }}>🚗</div>
          <div>
            <p style={{ fontWeight: 800, fontSize: '0.95rem', color: 'white' }}>Sufyan Rent a Car</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Admin Panel</p>
          </div>
        </div>
      </div>

      <nav>
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`sidebar-link ${pathname === href ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
            id={`nav-${label.toLowerCase().replace(' ', '-')}`}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', right: '1.5rem' }}>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full"
          style={{ border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', background: 'rgba(239,68,68,0.05)' }}
          id="admin-logout-btn"
        >
          <LogOut size={18} />
          Logout
        </button>
        <a href="/" style={{ display: 'block', textAlign: 'center', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
          ← View Website
        </a>
      </div>
    </aside>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between p-4"
        style={{ background: 'var(--navy-mid)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 30 }}>
        <span style={{ fontWeight: 700, color: 'white' }}>Admin Panel</span>
        <button onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu"
          style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.6)' }}
          onClick={() => setMobileOpen(false)}>
          <div style={{ width: 260, height: '100%', background: 'var(--navy-mid)', position: 'relative' }}
            onClick={e => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="admin-main">
        {children}
      </div>
    </div>
  )
}
