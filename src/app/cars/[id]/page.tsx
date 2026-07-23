import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import CarDetailClient from './CarDetailClient'
import { INITIAL_MOCK_CARS, INITIAL_MOCK_OFFERS } from '@/lib/mockData'

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  let car = null
  let offers = INITIAL_MOCK_OFFERS

  try {
    const [{ data: carData }, { data: offersData }] = await Promise.all([
      supabase.from('cars').select('*').eq('id', id).single(),
      supabase.from('offers').select('*').eq('is_active', true),
    ])
    car = carData
    if (offersData && offersData.length > 0) offers = offersData
  } catch {
    // ignore
  }

  if (!car) {
    car = INITIAL_MOCK_CARS.find(c => c.id === id) || null
  }

  if (!car) notFound()

  return <CarDetailClient car={car} offers={offers} />
}
