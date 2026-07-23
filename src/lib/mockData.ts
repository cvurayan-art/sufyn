import { Car, Booking, Offer } from './types'

export const INITIAL_MOCK_CARS: Car[] = [
  {
    id: 'car-1',
    name: 'Toyota Corolla GLI 2023',
    category: 'Sedan',
    price_per_day: 5000,
    discount_price: 4500,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Automatic transmission, 5 seats, fuel-efficient 1.3L engine, full AC, Bluetooth audio, GPS navigation, power windows. Perfect for family trips and executive travel.',
    created_at: new Date().toISOString()
  },
  {
    id: 'car-2',
    name: 'Honda BRV 2022',
    category: 'SUV',
    price_per_day: 8500,
    discount_price: null,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80'
    ],
    description: '7-seater SUV, automatic, spacious cargo area, dual-zone climate control, rear camera, keyless entry. Ideal for long highway trips and large family tours.',
    created_at: new Date().toISOString()
  },
  {
    id: 'car-3',
    name: 'Suzuki Alto VXR 2024',
    category: 'Hatchback',
    price_per_day: 2800,
    discount_price: 2500,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Manual 5-speed, 4 seats, 660cc fuel saver engine, chilling AC, compact and easy to navigate through city traffic. Highly economical.',
    created_at: new Date().toISOString()
  },
  {
    id: 'car-4',
    name: 'Hyundai Sonata 2.5 2023',
    category: 'Luxury',
    price_per_day: 18000,
    discount_price: null,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Executive sedan with panoramic sunroof, leather interior, digital cockpit, ambient lighting, lane assist, and premium sound system. Pure luxury.',
    created_at: new Date().toISOString()
  },
  {
    id: 'car-5',
    name: 'Toyota Fortuner Sigma 4',
    category: 'SUV',
    price_per_day: 22000,
    discount_price: 19500,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80'
    ],
    description: '4x4 Turbo Diesel SUV, 7 seats, leather seats, power tailgate, drive modes (Eco/Power), robust suspension for off-road and northern area trips.',
    created_at: new Date().toISOString()
  },
  {
    id: 'car-6',
    name: 'Toyota Hiace Grand Cabin',
    category: 'Van',
    price_per_day: 14000,
    discount_price: null,
    is_available: true,
    available_from: null,
    available_to: null,
    images: [
      'https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=800&q=80'
    ],
    description: '13-seater Grand Cabin Van, high roof, dual AC units, reclining plush seats. Perfect for corporate delegations, wedding events, and tour groups.',
    created_at: new Date().toISOString()
  }
]

export const INITIAL_MOCK_OFFERS: Offer[] = [
  {
    id: 'offer-1',
    car_id: null,
    title: 'Eid & Summer Special Discount',
    discount_percent: 15,
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    is_active: true
  }
]

export const INITIAL_MOCK_BOOKINGS: Booking[] = [
  {
    id: 'bk-1',
    car_id: 'car-1',
    customer_name: 'Muhammad Tariq',
    customer_phone: '+923001234567',
    pickup_date: '2026-07-22',
    pickup_time: '10:00',
    return_date: '2026-07-25',
    total_price: 13500,
    status: 'confirmed',
    created_at: new Date().toISOString(),
    car: INITIAL_MOCK_CARS[0]
  },
  {
    id: 'bk-2',
    car_id: 'car-2',
    customer_name: 'Zainab Ahmed',
    customer_phone: '+923219876543',
    pickup_date: '2026-07-24',
    pickup_time: '09:00',
    return_date: '2026-07-27',
    total_price: 25500,
    status: 'pending',
    created_at: new Date().toISOString(),
    car: INITIAL_MOCK_CARS[1]
  }
]
