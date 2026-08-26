import axios from 'axios';

// Create base Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/* =========================================================================
   MOCK BACKEND DATABASE & INTERCEPTOR
   TODO: Remove or disable this mock adapter when connecting to a real backend.
   Set VITE_USE_MOCK=false in .env to disable mock mode.
   ========================================================================= */

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK !== 'false';

// Default initial users
const INITIAL_MOCK_USERS = [
  {
    id: 'usr_c01',
    name: 'Rahul Sharma',
    email: 'client@ridecare.io',
    password: 'password123',
    role: 'CLIENT',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr_d01',
    name: 'Apex Speed Moto Works',
    email: 'dealer@ridecare.io',
    password: 'password123',
    role: 'DEALER',
    createdAt: new Date().toISOString(),
  },
];

// Default initial vehicles for clients
const INITIAL_MOCK_VEHICLES = [
  {
    id: 'veh_01',
    userId: 'usr_c01',
    make: 'Royal Enfield',
    model: 'Hunter 350',
    year: 2023,
    regNumber: 'MH-12-AB-1909',
    odometer: 6400,
    color: 'Rebel Blue',
    status: 'ACTIVE',
    healthScore: 92,
    createdAt: '2025-01-10T10:00:00.000Z',
    partStatuses: {
      engine: { status: 'Needs check', note: 'Oil viscosity degraded. Replacement due in 350km.', wear: '80%' },
      front_brake: { status: 'Good', note: 'Pads 85% life remaining. Caliper clean.', wear: '15%' },
      rear_brake: { status: 'Good', note: 'Fluid clear, drum liner optimal.', wear: '20%' },
      chain: { status: 'Good', note: 'Lubed and tensioned at 25mm slack.', wear: '30%' },
      headlight: { status: 'Good', note: 'High/low beam aligned.', wear: '5%' },
      exhaust: { status: 'Good', note: 'Heat shield secured, catalytic converter clear.', wear: '10%' },
      battery: { status: 'Good', note: 'Voltage steady at 12.8V.', wear: '25%' },
      front_wheel: { status: 'Good', note: 'Tread depth 3.8mm. Balanced.', wear: '20%' },
      rear_wheel: { status: 'Good', note: 'Tread depth 4.2mm. No punctures.', wear: '25%' },
      handlebar: { status: 'Good', note: 'Rake and alignment inspected.', wear: '10%' },
      seat: { status: 'Good', note: 'Cushioning and latch secure.', wear: '5%' },
      fuel_tank: { status: 'Good', note: 'Fuel line intact, no sediment.', wear: '10%' }
    }
  },
  {
    id: 'veh_02',
    userId: 'usr_c01',
    make: 'KTM',
    model: 'Duke 250',
    year: 2022,
    regNumber: 'MH-14-GH-4422',
    odometer: 14200,
    color: 'Electric Orange',
    status: 'ACTIVE',
    healthScore: 88,
    createdAt: '2025-02-14T11:30:00.000Z',
    partStatuses: {
      engine: { status: 'Good', note: 'Coolant level normal, synthetic 10W-50 good.', wear: '35%' },
      chain: { status: 'Needs check', note: 'Slack at 35mm. Tightening recommended.', wear: '65%' },
      battery: { status: 'Needs check', note: 'Resting voltage 12.2V - slight charge loss.', wear: '60%' }
    }
  }
];

// Initial mock bookings
const INITIAL_MOCK_BOOKINGS = [
  {
    id: 'BK-2026-8841',
    userId: 'usr_c01',
    vehicleId: 'veh_01',
    vehicle: {
      make: 'Royal Enfield',
      model: 'Hunter 350',
      regNumber: 'MH-12-AB-1909',
      year: 2023,
    },
    serviceType: 'Regular Service',
    serviceCategory: 'Periodic 6,000 km Maintenance',
    customNotes: 'Please check the slight ticking noise from tappets and flush front brake fluid.',
    date: '2026-08-28',
    slotId: 'slot_02',
    slotTime: '11:00 AM - 12:30 PM',
    status: 'In Service', // 'Requested' | 'Confirmed' | 'In Service' | 'Completed' | 'Delivered'
    workshopName: 'Apex Speed Moto Works',
    workshopAddress: 'Bay 2, Apex Auto Hub, Pune',
    assignedBay: 'Bay 2 (Lift A)',
    assignedTechnician: 'Amit K. (Master Tech)',
    estimatedCost: 2450,
    pickupDrop: true,
    pickupAddress: {
      street: 'Flat 402, Skyline Residency, Baner Rd',
      landmark: 'Near D-Mart',
      city: 'Pune',
      pincode: '411045',
      phone: '+91 98765 43210',
      notes: 'Please call before arrival. Gate security needs registration.',
    },
    timeline: {
      requestedAt: '2026-08-26T09:00:00Z',
      confirmedAt: '2026-08-26T09:30:00Z',
      inServiceAt: '2026-08-26T10:15:00Z',
      completedAt: null,
      deliveredAt: null,
    },
    items: [
      { name: 'Motul 7100 10W-50 Synthetic (1.7L)', price: 1250, type: 'parts' },
      { name: 'OEM Oil Filter & O-Ring Seal', price: 180, type: 'parts' },
      { name: 'Drive Chain Clean & Lube', price: 250, type: 'labor' },
      { name: 'General Inspection & Tuning Labor', price: 650, type: 'labor' },
      { name: 'Doorstep Pickup & Return', price: 120, type: 'service' },
    ],
    createdAt: '2026-08-26T09:00:00Z',
  },
  {
    id: 'BK-2026-7420',
    userId: 'usr_c01',
    vehicleId: 'veh_02',
    vehicle: {
      make: 'KTM',
      model: 'Duke 250',
      regNumber: 'MH-14-GH-4422',
      year: 2022,
    },
    serviceType: 'Repair',
    serviceCategory: 'Chain Sprocket Overhaul',
    customNotes: 'Replace front and rear sprocket set and install brass roller chain.',
    date: '2026-08-15',
    slotId: 'slot_03',
    slotTime: '02:00 PM - 03:30 PM',
    status: 'Delivered',
    workshopName: 'Apex Speed Moto Works',
    assignedBay: 'Bay 4',
    assignedTechnician: 'Rohan V.',
    estimatedCost: 3800,
    pickupDrop: false,
    timeline: {
      requestedAt: '2026-08-14T10:00:00Z',
      confirmedAt: '2026-08-14T11:00:00Z',
      inServiceAt: '2026-08-15T14:15:00Z',
      completedAt: '2026-08-15T17:00:00Z',
      deliveredAt: '2026-08-15T18:30:00Z',
    },
    items: [
      { name: 'Rolon Brass Coated Chain & Sprocket Set', price: 2850, type: 'parts' },
      { name: 'Swingarm Bush Inspection & Labor', price: 950, type: 'labor' },
    ],
    createdAt: '2026-08-14T10:00:00Z',
  },
];

// Helper functions for persistence
const getMockUsers = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_users');
    if (!data) {
      localStorage.setItem('ridecare_mock_users', JSON.stringify(INITIAL_MOCK_USERS));
      return INITIAL_MOCK_USERS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_USERS;
  }
};

const getMockVehicles = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_vehicles');
    if (!data) {
      localStorage.setItem('ridecare_mock_vehicles', JSON.stringify(INITIAL_MOCK_VEHICLES));
      return INITIAL_MOCK_VEHICLES;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_VEHICLES;
  }
};

const saveMockVehicle = (vehicle) => {
  const vehicles = getMockVehicles();
  vehicles.push(vehicle);
  localStorage.setItem('ridecare_mock_vehicles', JSON.stringify(vehicles));
};

const updateMockVehicle = (id, updates) => {
  const vehicles = getMockVehicles();
  const idx = vehicles.findIndex((v) => v.id === id);
  if (idx !== -1) {
    vehicles[idx] = { ...vehicles[idx], ...updates };
    localStorage.setItem('ridecare_mock_vehicles', JSON.stringify(vehicles));
    return vehicles[idx];
  }
  return null;
};

const getMockBookings = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_bookings');
    if (!data) {
      localStorage.setItem('ridecare_mock_bookings', JSON.stringify(INITIAL_MOCK_BOOKINGS));
      return INITIAL_MOCK_BOOKINGS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_BOOKINGS;
  }
};

const saveMockBooking = (booking) => {
  const bookings = getMockBookings();
  bookings.unshift(booking);
  localStorage.setItem('ridecare_mock_bookings', JSON.stringify(bookings));
};

const updateMockBooking = (id, updates) => {
  const bookings = getMockBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx !== -1) {
    bookings[idx] = { ...bookings[idx], ...updates };
    localStorage.setItem('ridecare_mock_bookings', JSON.stringify(bookings));
    return bookings[idx];
  }
  return null;
};

// Generate realistic mock JWT token
const createMockToken = (user, type = 'access') => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      type,
      exp: Math.floor(Date.now() / 1000) + (type === 'access' ? 3600 : 86400 * 7),
    })
  );
  return `${header}.${payload}.mock_signature_${type}_${Date.now()}`;
};

// Request Interceptor: Attach JWT Token & Mock API Routing
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('ridecare_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Mock API interceptor simulation
    if (USE_MOCK_API) {
      const url = config.url || '';
      await new Promise((resolve) => setTimeout(resolve, 180)); // 180ms latency

      // Extract current user ID from token
      let currentUserId = 'usr_c01';
      if (token) {
        try {
          const parts = token.split('.');
          if (parts.length >= 2) {
            const payload = JSON.parse(atob(parts[1]));
            if (payload.sub) currentUserId = payload.sub;
          }
        } catch (e) {
          // ignore
        }
      }

      // 1. POST /auth/signup
      if (url.endsWith('/auth/signup') && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const { name, email, password, role } = body || {};

        const users = getMockUsers();
        if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          return Promise.reject({
            response: { status: 409, data: { message: 'An account with this email already exists' } },
          });
        }

        const newUser = {
          id: `usr_${Date.now()}`,
          name,
          email: email.toLowerCase(),
          password,
          role,
          createdAt: new Date().toISOString(),
        };

        const allUsers = [...users, newUser];
        localStorage.setItem('ridecare_mock_users', JSON.stringify(allUsers));

        const accessToken = createMockToken(newUser, 'access');
        const refreshToken = createMockToken(newUser, 'refresh');
        const { password: _, ...safeUser } = newUser;

        config.adapter = () =>
          Promise.resolve({
            data: { accessToken, refreshToken, user: safeUser },
            status: 201,
            statusText: 'Created',
            headers: {},
            config,
          });
      }

      // 2. POST /auth/login
      else if (url.endsWith('/auth/login') && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const { email, password } = body || {};

        const users = getMockUsers();
        const user = users.find(
          (u) => u.email.toLowerCase() === (email || '').toLowerCase() && u.password === password
        );

        if (!user) {
          return Promise.reject({
            response: { status: 401, data: { message: 'Invalid email or password' } },
          });
        }

        const accessToken = createMockToken(user, 'access');
        const refreshToken = createMockToken(user, 'refresh');
        const { password: _, ...safeUser } = user;

        config.adapter = () =>
          Promise.resolve({
            data: { accessToken, refreshToken, user: safeUser },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 3. GET /auth/me
      else if (url.endsWith('/auth/me') && config.method === 'get') {
        const users = getMockUsers();
        const user = users.find((u) => u.id === currentUserId);
        if (user) {
          const { password: _, ...safeUser } = user;
          config.adapter = () =>
            Promise.resolve({
              data: { user: safeUser },
              status: 200,
              statusText: 'OK',
              headers: {},
              config,
            });
        }
      }

      // 4. GET /api/vehicles (List Client's Vehicles)
      else if ((url.endsWith('/vehicles') || url.endsWith('/api/vehicles')) && config.method === 'get') {
        const vehicles = getMockVehicles();
        const userVehicles = vehicles.filter((v) => v.userId === currentUserId || currentUserId === 'usr_c01');

        config.adapter = () =>
          Promise.resolve({
            data: userVehicles,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 5. POST /api/vehicles (Register New Vehicle)
      else if ((url.endsWith('/vehicles') || url.endsWith('/api/vehicles')) && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const { make, model, year, regNumber, color } = body || {};

        const newVehicle = {
          id: `veh_${Date.now()}`,
          userId: currentUserId,
          make: make.trim(),
          model: model.trim(),
          year: parseInt(year, 10),
          regNumber: regNumber.trim().toUpperCase(),
          color: color ? color.trim() : 'Standard Edition',
          odometer: 0,
          status: 'ACTIVE',
          healthScore: 100,
          createdAt: new Date().toISOString(),
          partStatuses: {
            engine: { status: 'Good', note: 'New vehicle condition.', wear: '0%' },
            front_brake: { status: 'Good', note: 'New condition.', wear: '0%' },
            rear_brake: { status: 'Good', note: 'New condition.', wear: '0%' },
            chain: { status: 'Good', note: 'Factory calibrated.', wear: '0%' },
            headlight: { status: 'Good', note: 'Optimal.', wear: '0%' },
            exhaust: { status: 'Good', note: 'Stock clean.', wear: '0%' },
            battery: { status: 'Good', note: '12.8V.', wear: '0%' },
            front_wheel: { status: 'Good', note: 'Fresh.', wear: '0%' },
            rear_wheel: { status: 'Good', note: 'Fresh.', wear: '0%' },
            handlebar: { status: 'Good', note: 'Aligned.', wear: '0%' },
            seat: { status: 'Good', note: 'Intact.', wear: '0%' },
            fuel_tank: { status: 'Good', note: 'Clean.', wear: '0%' }
          }
        };

        saveMockVehicle(newVehicle);

        config.adapter = () =>
          Promise.resolve({
            data: newVehicle,
            status: 201,
            statusText: 'Created',
            headers: {},
            config,
          });
      }

      // 6. GET /api/vehicles/:id/guidance
      else if (url.includes('/vehicles/') && url.endsWith('/guidance') && config.method === 'get') {
        const parts = url.split('/');
        const vehicleId = parts[parts.indexOf('vehicles') + 1];
        const vehicles = getMockVehicles();
        const vehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

        const guidance = {
          vehicleId,
          make: vehicle?.make || 'Two-Wheeler',
          model: vehicle?.model || 'Generic',
          recommendedOil: '10W-50 Fully Synthetic (JASO MA2)',
          tirePressure: { front: '28-32 PSI', rear: '32-36 PSI' },
          intervals: [
            {
              interval: '3,000 km / 3 Months',
              title: 'Minor Service & Health Inspection',
              category: 'Essential',
              items: [
                'Engine Oil & O-Ring replacement',
                'Drive chain wash, tension adjustment & Motul lube',
                'Brake caliper clean & brake fluid top-up',
                'Battery terminal voltage & load check',
                'Air filter inspection & blow-out',
                'Clutch cable free play check (10-15mm)'
              ]
            },
            {
              interval: '6,000 km / 6 Months',
              title: 'Intermediate Service Overhaul',
              category: 'Performance',
              items: [
                'Air Filter replacement (OEM)',
                'Spark Plug gap calibration / replacement',
                'Front & Rear Brake pad wear inspection',
                'Steering head bearing & fork seal leak inspection',
                'Engine throttle body synchronization & idle check',
                'Tire tread depth wear analysis'
              ]
            },
            {
              interval: '12,000 km / 12 Months',
              title: 'Major Annual Service',
              category: 'Comprehensive',
              items: [
                'Complete Brake Fluid flush (DOT 4)',
                'Front Fork oil replacement & seal overhaul',
                'Front & Rear Sprocket wear inspection',
                'Fuel Filter / Strainer cleaning',
                'Coolant flush & radiator fin wash (if liquid-cooled)',
                'ECU error code scanning & firmware diagnostics'
              ]
            }
          ],
          tips: [
            'Lube your drive chain every 500 km or immediately after heavy rain.',
            'Never cold-rev the motorcycle; idle for 45-60 seconds before riding.',
            'Check cold tire pressure weekly to optimize fuel efficiency & tire longevity.',
            'Always inspect front disc brake pad thickness before high-speed touring.'
          ]
        };

        config.adapter = () =>
          Promise.resolve({
            data: guidance,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 7. POST /api/vehicles/:id/parts/:partId/issue
      else if (url.includes('/vehicles/') && url.includes('/parts/') && url.endsWith('/issue') && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const { description } = body || {};

        const segments = url.split('/');
        const vehicleId = segments[segments.indexOf('vehicles') + 1];
        const partId = segments[segments.indexOf('parts') + 1];

        const vehicles = getMockVehicles();
        const vehicle = vehicles.find((v) => v.id === vehicleId);

        if (vehicle) {
          const currentPartStatuses = vehicle.partStatuses || {};
          currentPartStatuses[partId] = {
            status: 'Issue reported',
            note: description || 'Owner reported issue.',
            reportedAt: new Date().toISOString(),
            wear: 'Pending Inspection'
          };

          updateMockVehicle(vehicleId, {
            partStatuses: currentPartStatuses,
            healthScore: Math.max(60, (vehicle.healthScore || 100) - 10)
          });
        }

        config.adapter = () =>
          Promise.resolve({
            data: {
              success: true,
              message: `Issue reported for ${partId}.`,
              partId,
              status: 'Issue reported'
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 8. GET /api/vehicles/:id (Vehicle Detail)
      else if (url.includes('/vehicles/') && !url.includes('/guidance') && !url.includes('/parts') && config.method === 'get') {
        const vehicleId = url.split('/vehicles/')[1].split('/')[0];
        const vehicles = getMockVehicles();
        const vehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

        config.adapter = () =>
          Promise.resolve({
            data: vehicle,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 9. GET /api/slots?date=YYYY-MM-DD
      else if (url.includes('/slots') && config.method === 'get') {
        const urlObj = new URL(url, 'http://localhost');
        const selectedDate = urlObj.searchParams.get('date') || new Date().toISOString().split('T')[0];

        const slots = [
          { id: 'slot_01', time: '09:00 AM - 10:30 AM', period: 'Morning', available: true, bay: 'Bay 1' },
          { id: 'slot_02', time: '11:00 AM - 12:30 PM', period: 'Morning', available: true, bay: 'Bay 2' },
          { id: 'slot_03', time: '01:30 PM - 03:00 PM', period: 'Afternoon', available: true, bay: 'Bay 3' },
          { id: 'slot_04', time: '03:30 PM - 05:00 PM', period: 'Afternoon', available: false, bay: 'Bay 2 (Booked)' },
          { id: 'slot_05', time: '05:30 PM - 07:00 PM', period: 'Evening', available: true, bay: 'Bay 1' },
        ];

        config.adapter = () =>
          Promise.resolve({
            data: { date: selectedDate, slots },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 10. GET /api/bookings (Client's Booking History)
      else if ((url.endsWith('/bookings') || url.endsWith('/api/bookings')) && config.method === 'get') {
        const bookings = getMockBookings();
        const userBookings = bookings.filter((b) => b.userId === currentUserId || currentUserId === 'usr_c01');

        config.adapter = () =>
          Promise.resolve({
            data: userBookings,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 11. POST /api/bookings (Create New Booking)
      else if ((url.endsWith('/bookings') || url.endsWith('/api/bookings')) && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const { vehicleId, date, slotId, serviceType, customNotes, pickupDrop, pickupAddress } = body || {};

        const vehicles = getMockVehicles();
        const vehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

        const slotTimes = {
          slot_01: '09:00 AM - 10:30 AM',
          slot_02: '11:00 AM - 12:30 PM',
          slot_03: '01:30 PM - 03:00 PM',
          slot_04: '03:30 PM - 05:00 PM',
          slot_05: '05:30 PM - 07:00 PM',
        };

        const newBooking = {
          id: `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          userId: currentUserId,
          vehicleId: vehicleId || 'veh_01',
          vehicle: {
            make: vehicle?.make || 'Royal Enfield',
            model: vehicle?.model || 'Hunter 350',
            regNumber: vehicle?.regNumber || 'MH-12-AB-1909',
            year: vehicle?.year || 2023,
          },
          serviceType: serviceType || 'Regular Service',
          serviceCategory: serviceType === 'Repair' ? 'Mechanical Breakdown / Diagnostic' : 'Periodic Scheduled Maintenance',
          customNotes: customNotes || '',
          date: date || new Date().toISOString().split('T')[0],
          slotId: slotId || 'slot_01',
          slotTime: slotTimes[slotId] || '09:00 AM - 10:30 AM',
          status: 'Requested',
          workshopName: 'Apex Speed Moto Works',
          assignedBay: 'Bay 1 (Assigned upon Confirmation)',
          assignedTechnician: 'To be assigned',
          estimatedCost: serviceType === 'Regular Service' ? 2200 : serviceType === 'Repair' ? 3400 : 1800,
          pickupDrop: !!pickupDrop,
          pickupAddress: pickupDrop ? pickupAddress : null,
          timeline: {
            requestedAt: new Date().toISOString(),
            confirmedAt: null,
            inServiceAt: null,
            completedAt: null,
            deliveredAt: null,
          },
          items: [
            { name: `${serviceType || 'Standard'} Diagnostic & Bay Service`, price: 1500, type: 'labor' },
            { name: 'Consumables & Lubricants Allocation', price: 700, type: 'parts' },
            ...(pickupDrop ? [{ name: 'Doorstep Pickup & Drop Logistics', price: 150, type: 'service' }] : [])
          ],
          createdAt: new Date().toISOString(),
        };

        saveMockBooking(newBooking);

        config.adapter = () =>
          Promise.resolve({
            data: newBooking,
            status: 201,
            statusText: 'Created',
            headers: {},
            config,
          });
      }

      // 12. POST /api/bookings/:id/pickup-request
      else if (url.includes('/bookings/') && url.endsWith('/pickup-request') && config.method === 'post') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const segments = url.split('/');
        const bookingId = segments[segments.indexOf('bookings') + 1];

        const updated = updateMockBooking(bookingId, {
          pickupDrop: true,
          pickupAddress: body?.address || body,
        });

        config.adapter = () =>
          Promise.resolve({
            data: { success: true, booking: updated },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 13. GET /api/bookings/:id (Single Booking Detail)
      else if (url.includes('/bookings/') && config.method === 'get') {
        const bookingId = url.split('/bookings/')[1].split('?')[0];
        const bookings = getMockBookings();
        const booking = bookings.find((b) => b.id === bookingId) || bookings[0];

        if (booking) {
          config.adapter = () =>
            Promise.resolve({
              data: booking,
              status: 200,
              statusText: 'OK',
              headers: {},
              config,
            });
        } else {
          return Promise.reject({
            response: { status: 404, data: { message: 'Booking not found' } },
          });
        }
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('ridecare_access_token');
      localStorage.removeItem('ridecare_refresh_token');
      localStorage.removeItem('ridecare_user');

      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login?session_expired=true';
      }
    }
    return Promise.reject(error);
  }
);

/* =========================================================================
   API CLIENT METHODS
   ========================================================================= */

export const authAPI = {
  signup: async ({ name, email, password, role }) => {
    const response = await api.post('/auth/signup', { name, email, password, role });
    return response.data;
  },
  login: async ({ email, password }) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const vehicleAPI = {
  getVehicles: async () => {
    const response = await api.get('/vehicles');
    return response.data;
  },
  getVehicleById: async (id) => {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
  },
  createVehicle: async ({ make, model, year, regNumber, color }) => {
    const response = await api.post('/vehicles', { make, model, year, regNumber, color });
    return response.data;
  },
  getVehicleGuidance: async (id) => {
    const response = await api.get(`/vehicles/${id}/guidance`);
    return response.data;
  },
  reportPartIssue: async (vehicleId, partId, description) => {
    const response = await api.post(`/vehicles/${vehicleId}/parts/${partId}/issue`, { description });
    return response.data;
  },
};

export const bookingAPI = {
  // GET /api/slots?date=YYYY-MM-DD
  getSlots: async (date) => {
    const response = await api.get(`/slots?date=${date}`);
    return response.data;
  },

  // GET /api/bookings
  getBookings: async () => {
    const response = await api.get('/bookings');
    return response.data;
  },

  // GET /api/bookings/:id
  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // POST /api/bookings
  createBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  // POST /api/bookings/:id/pickup-request
  requestPickup: async (bookingId, payload) => {
    const response = await api.post(`/bookings/${bookingId}/pickup-request`, payload);
    return response.data;
  },
};

export default api;
