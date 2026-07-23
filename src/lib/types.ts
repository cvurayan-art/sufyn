export type Car = {
  id: string
  name: string
  category: string
  price_per_day: number
  discount_price: number | null
  is_available: boolean
  available_from: string | null
  available_to: string | null
  images: string[]
  description: string
  created_at: string
}

export type Booking = {
  id: string
  car_id: string
  customer_name: string
  customer_phone: string
  pickup_date: string
  pickup_time: string
  return_date: string
  total_price: number
  status: 'pending' | 'confirmed' | 'cancelled'
  created_at: string
  car?: Car
}

export type Offer = {
  id: string
  car_id: string | null
  title: string
  discount_percent: number
  start_date: string
  end_date: string
  is_active: boolean
}
