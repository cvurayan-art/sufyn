import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://allivqiyfjyfkbadgwoz.supabase.co'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsbGl2cWl5Zmp5ZmtiYWRnd296Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDYxNDU3NCwiZXhwIjoyMTAwMTkwNTc0fQ.flo-cnyM8rRYawmaoDopJHIGti-gR6yePx_V9JeMmwY'

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function main() {
  console.log('--- Setting up Supabase Storage & Database ---')

  // 1. Create Storage Bucket
  console.log('Creating "car-images" bucket...')
  const { data: bucket, error: bucketErr } = await supabase.storage.createBucket('car-images', {
    public: true,
    fileSizeLimit: 10485760, // 10MB
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
  })

  if (bucketErr) {
    if (bucketErr.message.includes('already exists')) {
      console.log('Bucket "car-images" already exists!')
    } else {
      console.error('Bucket creation warning:', bucketErr.message)
    }
  } else {
    console.log('Bucket "car-images" created successfully!')
  }

  // Ensure bucket is public
  await supabase.storage.updateBucket('car-images', { public: true })

  // 2. Check cars table
  console.log('Checking "cars" table...')
  const { data: cars, error: carsErr } = await supabase.from('cars').select('*')

  if (carsErr) {
    console.log('Note: Database tables need to be created via SQL Editor.')
    console.log('Error details:', carsErr.message)
  } else {
    console.log(`Current cars in database: ${cars ? cars.length : 0}`)
    if (cars && cars.length === 0) {
      console.log('Seeding initial cars into database...')
      const initialCars = [
        {
          name: 'Toyota Corolla GLI 2023',
          category: 'Sedan',
          price_per_day: 5000,
          discount_price: 4500,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80'],
          description: 'Automatic transmission, 5 seats, fuel-efficient 1.3L engine, full AC, Bluetooth audio, GPS navigation, power windows.'
        },
        {
          name: 'Honda BRV 2022',
          category: 'SUV',
          price_per_day: 8500,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80'],
          description: '7-seater SUV, automatic, spacious cargo area, dual-zone climate control, rear camera, keyless entry.'
        },
        {
          name: 'Suzuki Alto VXR 2024',
          category: 'Hatchback',
          price_per_day: 2800,
          discount_price: 2500,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80'],
          description: 'Manual 5-speed, 4 seats, 660cc fuel saver engine, chilling AC, compact and easy to navigate.'
        },
        {
          name: 'Hyundai Sonata 2.5 2023',
          category: 'Luxury',
          price_per_day: 18000,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80'],
          description: 'Executive sedan with panoramic sunroof, leather interior, digital cockpit, ambient lighting.'
        },
        {
          name: 'Toyota Fortuner Sigma 4',
          category: 'SUV',
          price_per_day: 22000,
          discount_price: 19500,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80'],
          description: '4x4 Turbo Diesel SUV, 7 seats, leather seats, power tailgate, drive modes for off-road.'
        },
        {
          name: 'Toyota Hiace Grand Cabin',
          category: 'Van',
          price_per_day: 14000,
          is_available: true,
          images: ['https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=800&q=80'],
          description: '13-seater Grand Cabin Van, high roof, dual AC units, reclining plush seats.'
        }
      ]

      const { data: inserted, error: insertErr } = await supabase.from('cars').insert(initialCars).select()
      if (insertErr) {
        console.error('Seeding error:', insertErr.message)
      } else {
        console.log(`Successfully seeded ${inserted ? inserted.length : 0} cars into Supabase!`)
      }
    }
  }
}

main()
