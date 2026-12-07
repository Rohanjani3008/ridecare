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

// Initial mock workshop technicians / workers
const INITIAL_MOCK_WORKERS = [
  {
    id: 'w_01',
    name: 'Amit K.',
    role: 'Master Tech',
    specialization: 'Engine Overhaul & Multi-cylinder Tuning',
    experience: '8+ yrs',
    rating: 4.9,
    status: 'Active',
    avatar: '👨‍🔧',
  },
  {
    id: 'w_02',
    name: 'Suresh M.',
    role: 'Senior Tech',
    specialization: 'Electrical, Wiring & ECU Diagnostics',
    experience: '6 yrs',
    rating: 4.8,
    status: 'Active',
    avatar: '👨‍🔧',
  },
  {
    id: 'w_03',
    name: 'Rohan V.',
    role: 'Diagnostic Specialist',
    specialization: 'Fuel Injection, Throttle Bodies & Sensors',
    experience: '5 yrs',
    rating: 4.9,
    status: 'Active',
    avatar: '👨‍🔧',
  },
  {
    id: 'w_04',
    name: 'Vikram P.',
    role: 'Chassis Tech',
    specialization: 'Chassis Alignment, Suspension & Disc Brakes',
    experience: '4 yrs',
    rating: 4.7,
    status: 'Active',
    avatar: '👨‍🔧',
  },
  {
    id: 'w_05',
    name: 'Deepak S.',
    role: 'QC & Detailing Lead',
    specialization: 'Final Road Test, Quality Control & Detailing',
    experience: '4 yrs',
    rating: 4.8,
    status: 'Active',
    avatar: '👨‍🔧',
  },
  {
    id: 'w_06',
    name: 'Priya N.',
    role: 'Express Service Tech',
    specialization: 'Quick Lube, Periodic Filters & Chain Drive',
    experience: '3 yrs',
    rating: 4.9,
    status: 'Active',
    avatar: '👩‍🔧',
  },
];

// Initial mock bookings
const INITIAL_MOCK_BOOKINGS = [
  {
    id: 'BK-2026-8841',
    userId: 'usr_c01',
    clientName: 'Rahul Sharma',
    clientPhone: '+91 98765 43210',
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
    tracking: {
      stage: 'Repair', // 'Inspection' | 'Parts Ordered' | 'Repair' | 'QC' | 'Ready'
      worker: {
        id: 'w_01',
        name: 'Amit K.',
        specialization: 'Engine Overhaul & Multi-cylinder Tuning',
        avatar: '👨‍🔧',
      },
      eta: '45 mins',
      delayReason: null,
      updatedAt: '2026-08-27T00:30:00.000Z',
      history: [
        { stage: 'Inspection', completedAt: '2026-08-27T00:05:00.000Z', notes: '24-point check passed. Oil viscosity degraded.' },
        { stage: 'Parts Ordered', completedAt: '2026-08-27T00:15:00.000Z', notes: 'Synthetic oil & OEM filter dispatched.' },
        { stage: 'Repair', startedAt: '2026-08-27T00:20:00.000Z', notes: 'Draining crankcase and tuning tappet clearances.' },
      ],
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
    id: 'BK-2026-9102',
    userId: 'usr_c01',
    clientName: 'Vikram Mehta',
    clientPhone: '+91 98220 11223',
    vehicleId: 'veh_02',
    vehicle: {
      make: 'Yamaha',
      model: 'R15 V4',
      regNumber: 'MH-12-RE-8811',
      year: 2023,
    },
    serviceType: 'Repair',
    serviceCategory: 'Clutch Assembly Replacement',
    customNotes: 'Clutch slipping under hard acceleration past 6000 RPM.',
    date: '2026-08-28',
    slotId: 'slot_03',
    slotTime: '01:30 PM - 03:00 PM',
    status: 'In Service',
    workshopName: 'Apex Speed Moto Works',
    workshopAddress: 'Bay 2, Apex Auto Hub, Pune',
    assignedBay: 'Bay 1 (Quick Lift)',
    assignedTechnician: 'Suresh M. (Senior Tech)',
    estimatedCost: 3200,
    pickupDrop: false,
    tracking: {
      stage: 'Parts Ordered',
      worker: {
        id: 'w_02',
        name: 'Suresh M.',
        specialization: 'Electrical, Wiring & ECU Diagnostics',
        avatar: '👨‍🔧',
      },
      eta: '2.5 hours',
      delayReason: 'Awaiting OEM clutch friction plate kit delivery from central hub.',
      updatedAt: '2026-08-27T00:15:00.000Z',
      history: [
        { stage: 'Inspection', completedAt: '2026-08-26T11:20:00.000Z', notes: 'Clutch plate wear verified at 85%.' },
        { stage: 'Parts Ordered', startedAt: '2026-08-26T11:45:00.000Z', notes: 'OEM friction kit requisitioned.' },
      ],
    },
    timeline: {
      requestedAt: '2026-08-26T10:00:00Z',
      confirmedAt: '2026-08-26T10:30:00Z',
      inServiceAt: '2026-08-26T11:00:00Z',
      completedAt: null,
      deliveredAt: null,
    },
    items: [
      { name: 'Yamaha OEM Friction Plate Kit', price: 1850, type: 'parts' },
      { name: 'Clutch Cable Assembly', price: 350, type: 'parts' },
      { name: 'Clutch Housing Labor & Adjustment', price: 1000, type: 'labor' },
    ],
    createdAt: '2026-08-26T10:00:00Z',
  },
  {
    id: 'BK-2026-6218',
    userId: 'usr_c01',
    clientName: 'Neha Patel',
    clientPhone: '+91 97654 99887',
    vehicleId: 'veh_01',
    vehicle: {
      make: 'Royal Enfield',
      model: 'Continental GT 650',
      regNumber: 'MH-14-GT-6500',
      year: 2024,
    },
    serviceType: 'Regular Service',
    serviceCategory: 'First Scheduled Run-in Service',
    customNotes: '500km inspection, replace run-in mineral oil with semi-synth.',
    date: '2026-08-28',
    slotId: 'slot_01',
    slotTime: '09:00 AM - 10:30 AM',
    status: 'In Service',
    workshopName: 'Apex Speed Moto Works',
    workshopAddress: 'Bay 3, Apex Auto Hub, Pune',
    assignedBay: 'Bay 3',
    assignedTechnician: 'Deepak S. (QC & Detailing Lead)',
    estimatedCost: 2800,
    pickupDrop: false,
    tracking: {
      stage: 'QC',
      worker: {
        id: 'w_05',
        name: 'Deepak S.',
        specialization: 'Final Road Test, Quality Control & Detailing',
        avatar: '👨‍🔧',
      },
      eta: '15 mins',
      delayReason: null,
      updatedAt: '2026-08-27T00:35:00.000Z',
      history: [
        { stage: 'Inspection', completedAt: '2026-08-27T08:30:00.000Z' },
        { stage: 'Parts Ordered', completedAt: '2026-08-27T08:45:00.000Z' },
        { stage: 'Repair', completedAt: '2026-08-27T10:15:00.000Z' },
        { stage: 'QC', startedAt: '2026-08-27T10:20:00.000Z', notes: 'Dyno test and torque wrench calibration.' },
      ],
    },
    timeline: {
      requestedAt: '2026-08-27T08:00:00Z',
      confirmedAt: '2026-08-27T08:15:00Z',
      inServiceAt: '2026-08-27T08:30:00Z',
      completedAt: null,
      deliveredAt: null,
    },
    items: [
      { name: 'Motul 5100 15W-50 Semi-Synthetic (3.1L)', price: 1850, type: 'parts' },
      { name: 'Twin Cyl Oil Filter Cartridge', price: 250, type: 'parts' },
      { name: 'Run-in Multi-point Check Labor', price: 700, type: 'labor' },
    ],
    createdAt: '2026-08-27T08:00:00Z',
  },
  {
    id: 'BK-2026-7420',
    userId: 'usr_c01',
    clientName: 'Rahul Sharma',
    clientPhone: '+91 98765 43210',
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
    tracking: {
      stage: 'Ready',
      worker: {
        id: 'w_03',
        name: 'Rohan V.',
        specialization: 'Fuel Injection, Throttle Bodies & Sensors',
        avatar: '👨‍🔧',
      },
      eta: 'Completed',
      delayReason: null,
      updatedAt: '2026-08-15T18:30:00Z',
      history: [
        { stage: 'Inspection', completedAt: '2026-08-15T14:30:00Z' },
        { stage: 'Parts Ordered', completedAt: '2026-08-15T15:00:00Z' },
        { stage: 'Repair', completedAt: '2026-08-15T17:00:00Z' },
        { stage: 'QC', completedAt: '2026-08-15T17:45:00Z' },
        { stage: 'Ready', completedAt: '2026-08-15T18:00:00Z' },
      ],
    },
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

// Initial mock service bays
const INITIAL_MOCK_BAYS = [
  {
    id: 'bay_1',
    name: 'Bay 1',
    type: 'Quick Service & Lubricants',
    status: 'Occupied',
    currentBookingId: 'BK-2026-9102',
    currentVehicle: 'Yamaha R15 V4',
    regNumber: 'MH-12-RE-8811',
    leadTechnician: 'Suresh M. (Senior Tech)',
    startedAt: '2026-08-26T11:00:00Z',
    estCompletion: '2 hours',
  },
  {
    id: 'bay_2',
    name: 'Bay 2',
    type: 'Engine & Transmission Overhaul',
    status: 'Occupied',
    currentBookingId: 'BK-2026-8841',
    currentVehicle: 'Royal Enfield Hunter 350',
    regNumber: 'MH-12-AB-1909',
    leadTechnician: 'Amit K. (Master Tech)',
    startedAt: '2026-08-26T10:15:00Z',
    estCompletion: '45 mins',
  },
  {
    id: 'bay_3',
    name: 'Bay 3',
    type: 'Electrical & ECU Diagnostics',
    status: 'Occupied',
    currentBookingId: 'BK-2026-6218',
    currentVehicle: 'Royal Enfield Continental GT 650',
    regNumber: 'MH-14-GT-6500',
    leadTechnician: 'Deepak S. (QC & Detailing Lead)',
    startedAt: '2026-08-27T08:30:00Z',
    estCompletion: '15 mins',
  },
  {
    id: 'bay_4',
    name: 'Bay 4',
    type: 'Brake & Chassis Bay',
    status: 'Available',
    currentBookingId: null,
    currentVehicle: null,
    regNumber: null,
    leadTechnician: 'Vikram P. (Chassis Tech)',
    startedAt: null,
    estCompletion: null,
  },
  {
    id: 'bay_5',
    name: 'Bay 5',
    type: 'Hydraulic Lift & Alignment',
    status: 'Maintenance',
    currentBookingId: null,
    currentVehicle: null,
    regNumber: null,
    leadTechnician: 'Unassigned',
    startedAt: null,
    estCompletion: 'Calibration ongoing',
  },
  {
    id: 'bay_6',
    name: 'Bay 6',
    type: 'Washing & Final Detailing',
    status: 'Available',
    currentBookingId: null,
    currentVehicle: null,
    regNumber: null,
    leadTechnician: 'Priya N. (Express Service Tech)',
    startedAt: null,
    estCompletion: null,
  },
];

// Initial mock spare parts inventory
const INITIAL_MOCK_INVENTORY = [
  { id: 'part_01', name: 'Motul 7100 10W-50 Synthetic (1L)', sku: 'OIL-MOT-10W50', category: 'Lubricants', stock: 42, minStock: 15, unitPrice: 850, unit: 'Bottles' },
  { id: 'part_02', name: 'Royal Enfield OEM Oil Filter', sku: 'FLT-RE-350', category: 'Filters', stock: 8, minStock: 10, unitPrice: 180, unit: 'Units' },
  { id: 'part_03', name: 'KTM Sintered Brake Pads (Front)', sku: 'BRK-KTM-FR', category: 'Brakes', stock: 19, minStock: 8, unitPrice: 1450, unit: 'Sets' },
  { id: 'part_04', name: 'NGK Iridium Spark Plug CPR8EAIX', sku: 'PLG-NGK-IRD', category: 'Electrical', stock: 5, minStock: 12, unitPrice: 650, unit: 'Units' },
  { id: 'part_05', name: 'Rolon 520 Brass Roller Chain (120L)', sku: 'CHN-ROL-520', category: 'Drive Train', stock: 14, minStock: 6, unitPrice: 2250, unit: 'Kits' },
  { id: 'part_06', name: 'DOT 4 High Temp Brake Fluid (500ml)', sku: 'FLD-DOT4-500', category: 'Lubricants', stock: 28, minStock: 10, unitPrice: 320, unit: 'Cans' },
];

const getMockWorkers = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_workers');
    if (!data) {
      localStorage.setItem('ridecare_mock_workers', JSON.stringify(INITIAL_MOCK_WORKERS));
      return INITIAL_MOCK_WORKERS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_WORKERS;
  }
};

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

const getMockBays = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_bays');
    if (!data) {
      localStorage.setItem('ridecare_mock_bays', JSON.stringify(INITIAL_MOCK_BAYS));
      return INITIAL_MOCK_BAYS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_BAYS;
  }
};

const updateMockBay = (id, updates) => {
  const bays = getMockBays();
  const idx = bays.findIndex((b) => b.id === id);
  if (idx !== -1) {
    bays[idx] = { ...bays[idx], ...updates };
    localStorage.setItem('ridecare_mock_bays', JSON.stringify(bays));
    return bays[idx];
  }
  return null;
};

const getMockInventory = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_inventory');
    if (!data) {
      localStorage.setItem('ridecare_mock_inventory', JSON.stringify(INITIAL_MOCK_INVENTORY));
      return INITIAL_MOCK_INVENTORY;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_INVENTORY;
  }
};

const updateMockInventoryStock = (id, change) => {
  const items = getMockInventory();
  const idx = items.findIndex((i) => i.id === id);
  if (idx !== -1) {
    items[idx].stock = Math.max(0, items[idx].stock + change);
    localStorage.setItem('ridecare_mock_inventory', JSON.stringify(items));
    return items[idx];
  }
  return null;
};

// Initial mock notifications
const INITIAL_MOCK_NOTIFICATIONS = [
  {
    id: 'notif_01',
    role: 'CLIENT',
    userId: 'usr_c01',
    type: 'stage',
    title: 'Live Service Milestone: Repair',
    message: 'Your Royal Enfield Hunter 350 has advanced to Stage: Repair (Crankcase oil flush and tappet clearances).',
    link: '/client/bookings/BK-2026-8841',
    read: false,
    createdAt: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 'notif_02',
    role: 'CLIENT',
    userId: 'usr_c01',
    type: 'pickup',
    title: 'Valet Driver Dispatched',
    message: 'Doorstep valet driver has departed to collect your motorcycle from Baner Rd address.',
    link: '/client/bookings/BK-2026-8841',
    read: false,
    createdAt: new Date(Date.now() - 2700000).toISOString(),
  },
  {
    id: 'notif_03',
    role: 'CLIENT',
    userId: 'usr_c01',
    type: 'booking',
    title: 'Service Appointment Confirmed',
    message: 'Job Card #BK-2026-8841 confirmed at Apex Speed Moto Works (Bay 2).',
    link: '/client/bookings/BK-2026-8841',
    read: true,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'notif_04',
    role: 'CLIENT',
    userId: 'usr_c01',
    type: 'alert',
    title: 'Diagnostic Maintenance Due',
    message: 'KTM Duke 250 chain slack (35mm) and battery health check recommended soon.',
    link: '/client/vehicles/veh_02',
    read: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'notif_d01',
    role: 'DEALER',
    userId: 'usr_d01',
    type: 'booking',
    title: 'New Service Bay Reservation',
    message: 'New appointment scheduled: Royal Enfield Continental GT 650 (MH-14-GT-6500) for First Run-in Service.',
    link: '/dealer/bookings',
    read: false,
    createdAt: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'notif_d02',
    role: 'DEALER',
    userId: 'usr_d01',
    type: 'inventory',
    title: 'Low Stock Level Alert',
    message: 'NGK Iridium Spark Plugs (CPR8EAIX) is at 5 units (Below minimum threshold 12).',
    link: '/dealer',
    read: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'notif_d03',
    role: 'DEALER',
    userId: 'usr_d01',
    type: 'tech',
    title: 'Stage Milestone Completed',
    message: 'Master Tech Amit K. completed Diagnostic Inspection for Job #BK-2026-8841.',
    link: '/dealer/workers',
    read: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

const INITIAL_MOCK_PREFERENCES = {
  inApp: true,
  email: true,
  sms: true,
  bookingUpdates: true,
  stageAlerts: true,
  delayNotices: true,
  paymentReminders: true,
  maintenanceAlerts: true,
  promotions: false,
};

const getMockNotifications = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_notifications');
    if (!data) {
      localStorage.setItem('ridecare_mock_notifications', JSON.stringify(INITIAL_MOCK_NOTIFICATIONS));
      return INITIAL_MOCK_NOTIFICATIONS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_NOTIFICATIONS;
  }
};

const saveMockNotifications = (notifications) => {
  localStorage.setItem('ridecare_mock_notifications', JSON.stringify(notifications));
};

const getMockPreferences = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_preferences');
    if (!data) {
      localStorage.setItem('ridecare_mock_preferences', JSON.stringify(INITIAL_MOCK_PREFERENCES));
      return INITIAL_MOCK_PREFERENCES;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_PREFERENCES;
  }
};

const INITIAL_MOCK_COMPLAINTS = [
  {
    id: 'CMP-2026-104',
    bookingId: 'BK-2026-8841',
    clientName: 'Rahul Sharma',
    clientPhone: '+91 98765 43210',
    vehicle: 'Royal Enfield Hunter 350',
    regNumber: 'MH-12-AB-1909',
    category: 'Stage Delay Query',
    subject: 'Inquiry regarding OEM clutch plate delivery ETA',
    severity: 'Medium',
    status: 'In Review',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'CMP-2026-092',
    bookingId: 'BK-2026-7491',
    clientName: 'Anand Kulkarni',
    clientPhone: '+91 98220 11223',
    vehicle: 'KTM Duke 250',
    regNumber: 'MH-12-PQ-4455',
    category: 'Post-Service Brake Squeal',
    subject: 'Minor squeaking sound from rear sintered brake pad after rain ride',
    severity: 'Low',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const INITIAL_MOCK_ANALYTICS = {
  totalRevenue: 284500,
  monthlyGrowth: 18.4,
  revenueByMonth: [
    { month: 'Mar', revenue: 164000, jobs: 52, parts: 98000, labor: 66000 },
    { month: 'Apr', revenue: 188000, jobs: 61, parts: 112000, labor: 76000 },
    { month: 'May', revenue: 210500, jobs: 68, parts: 126000, labor: 84500 },
    { month: 'Jun', revenue: 235000, jobs: 74, parts: 142000, labor: 93000 },
    { month: 'Jul', revenue: 258000, jobs: 83, parts: 154000, labor: 104000 },
    { month: 'Aug', revenue: 284500, jobs: 91, parts: 172000, labor: 112500 },
  ],
  weeklyRevenue: [
    { week: 'Week 1', revenue: 62000, jobs: 20 },
    { week: 'Week 2', revenue: 71500, jobs: 23 },
    { week: 'Week 3', revenue: 74000, jobs: 24 },
    { week: 'Week 4', revenue: 77000, jobs: 24 },
  ],
  bayUtilization: 83.3,
  activeRepairs: 3,
  totalBays: 6,
  openComplaints: 1,
  averageTurnaroundHours: 2.4,
  clientSatisfactionScore: 4.85,
};

const getMockComplaints = () => {
  try {
    const data = localStorage.getItem('ridecare_mock_complaints');
    if (!data) {
      localStorage.setItem('ridecare_mock_complaints', JSON.stringify(INITIAL_MOCK_COMPLAINTS));
      return INITIAL_MOCK_COMPLAINTS;
    }
    return JSON.parse(data);
  } catch {
    return INITIAL_MOCK_COMPLAINTS;
  }
};

const saveMockPreferences = (preferences) => {
  localStorage.setItem('ridecare_mock_preferences', JSON.stringify(preferences));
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

      // Extract current user ID and role from token
      let currentUserId = 'usr_c01';
      let currentUserRole = 'CLIENT';
      if (token) {
        try {
          const parts = token.split('.');
          if (parts.length >= 2) {
            const payload = JSON.parse(atob(parts[1]));
            if (payload.sub) currentUserId = payload.sub;
            if (payload.role) currentUserRole = payload.role;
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

      // 13. GET /api/bookings/:id/tracking (Live Progress Tracking)
      else if (url.includes('/bookings/') && url.endsWith('/tracking') && config.method === 'get') {
        const segments = url.split('/');
        const bookingId = segments[segments.indexOf('bookings') + 1];
        const bookings = getMockBookings();
        const booking = bookings.find((b) => b.id === bookingId) || bookings[0];

        const defaultTracking = {
          stage: 'Repair',
          worker: {
            id: 'w_01',
            name: booking?.assignedTechnician?.split(' (')[0] || 'Amit K.',
            specialization: 'Master Tech (Engine & Suspension)',
            avatar: '👨‍🔧',
          },
          eta: '45 mins',
          delayReason: null,
          updatedAt: new Date().toISOString(),
          history: [
            { stage: 'Inspection', completedAt: new Date(Date.now() - 3600000).toISOString(), notes: 'Initial 24-point check passed.' },
            { stage: 'Parts Ordered', completedAt: new Date(Date.now() - 2400000).toISOString(), notes: 'Parts allocated from bay stock.' },
            { stage: 'Repair', startedAt: new Date(Date.now() - 1200000).toISOString(), notes: 'Active bay servicing underway.' },
          ],
        };

        const trackingData = booking?.tracking || defaultTracking;

        config.adapter = () =>
          Promise.resolve({
            data: trackingData,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 14. PATCH /api/bookings/:id/tracking (Dealer Stage & Delay Update)
      else if (url.includes('/bookings/') && url.endsWith('/tracking') && config.method === 'patch') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const segments = url.split('/');
        const bookingId = segments[segments.indexOf('bookings') + 1];
        const { stage, delayReason, eta, notes } = body || {};

        const bookings = getMockBookings();
        const currentBooking = bookings.find((b) => b.id === bookingId);
        const existingTracking = currentBooking?.tracking || {
          stage: 'Inspection',
          worker: { id: 'w_01', name: currentBooking?.assignedTechnician?.split(' (')[0] || 'Amit K.', specialization: 'Master Tech' },
          history: [],
        };

        const now = new Date().toISOString();
        const updatedHistory = [...(existingTracking.history || [])];

        if (stage && stage !== existingTracking.stage) {
          updatedHistory.push({
            stage,
            startedAt: now,
            notes: notes || `Moved to ${stage} stage by dealer.`,
          });
        }

        const updatedTracking = {
          ...existingTracking,
          stage: stage || existingTracking.stage,
          delayReason: delayReason !== undefined ? delayReason : existingTracking.delayReason,
          eta: eta || (stage === 'Ready' ? 'Completed' : stage === 'QC' ? '15 mins' : stage === 'Repair' ? '45 mins' : existingTracking.eta),
          updatedAt: now,
          history: updatedHistory,
        };

        // Sync high-level booking status
        let newStatus = currentBooking?.status;
        if (stage === 'Ready') {
          newStatus = 'Completed';
        } else if (stage === 'Inspection' || stage === 'Parts Ordered' || stage === 'Repair' || stage === 'QC') {
          newStatus = 'In Service';
        }

        const updated = updateMockBooking(bookingId, {
          tracking: updatedTracking,
          status: newStatus,
        });

        config.adapter = () =>
          Promise.resolve({
            data: {
              success: true,
              tracking: updatedTracking,
              booking: updated,
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 15. PATCH /api/bookings/:id/worker (Assign / Reassign Worker)
      else if (url.includes('/bookings/') && url.endsWith('/worker') && config.method === 'patch') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const segments = url.split('/');
        const bookingId = segments[segments.indexOf('bookings') + 1];
        const { workerId, workerName, specialization } = body || {};

        const bookings = getMockBookings();
        const currentBooking = bookings.find((b) => b.id === bookingId);
        const existingTracking = currentBooking?.tracking || {};

        const updatedTracking = {
          ...existingTracking,
          worker: {
            id: workerId || existingTracking.worker?.id || 'w_01',
            name: workerName || existingTracking.worker?.name || 'Amit K.',
            specialization: specialization || existingTracking.worker?.specialization || 'Master Tech',
            avatar: '👨‍🔧',
          },
          updatedAt: new Date().toISOString(),
        };

        const updated = updateMockBooking(bookingId, {
          assignedTechnician: `${workerName} (${specialization})`,
          tracking: updatedTracking,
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

      // 16. GET /api/bookings/:id (Single Booking Detail)
      else if (url.includes('/bookings/') && !url.includes('/tracking') && !url.includes('/worker') && config.method === 'get') {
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

      // 17. GET /api/dealer/workers (Technicians List with Live Workload)
      else if (url.includes('/dealer/workers') && config.method === 'get') {
        const workers = getMockWorkers();
        const bookings = getMockBookings();

        // Calculate dynamic active workload per worker
        const enrichedWorkers = workers.map((w) => {
          const activeJobs = bookings.filter((b) => {
            const isAssigned =
              b.assignedTechnician?.includes(w.name) ||
              b.tracking?.worker?.name?.includes(w.name) ||
              b.tracking?.worker?.id === w.id;
            const isInProgress = b.status === 'In Service' || b.status === 'Confirmed';
            return isAssigned && isInProgress;
          }).length;

          return {
            ...w,
            activeJobs,
            status: activeJobs >= 3 ? 'Heavy Load' : activeJobs > 0 ? 'Busy' : 'Available',
          };
        });

        config.adapter = () =>
          Promise.resolve({
            data: enrichedWorkers,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 18. GET /api/dealer/bays
      else if (url.includes('/dealer/bays') && config.method === 'get') {
        const bays = getMockBays();
        config.adapter = () =>
          Promise.resolve({
            data: bays,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 19. PATCH /api/dealer/bays/:id
      else if (url.includes('/dealer/bays/') && config.method === 'patch') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const bayId = url.split('/dealer/bays/')[1].split('/')[0];
        const updated = updateMockBay(bayId, body);
        config.adapter = () =>
          Promise.resolve({
            data: updated,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 20. GET /api/dealer/bookings (all bookings for dealer)
      else if (url.includes('/dealer/bookings') && config.method === 'get') {
        const bookings = getMockBookings();
        config.adapter = () =>
          Promise.resolve({
            data: bookings,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 21. PATCH /api/dealer/bookings/:id/status
      else if (url.includes('/dealer/bookings/') && url.includes('/status') && config.method === 'patch') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const bookingId = url.split('/dealer/bookings/')[1].split('/')[0];
        const statusMap = {
          'Requested': null,
          'Confirmed': 'confirmedAt',
          'In Service': 'inServiceAt',
          'Completed': 'completedAt',
          'Delivered': 'deliveredAt',
        };
        const timelineKey = statusMap[body.status];
        const timelineUpdate = timelineKey ? { [timelineKey]: new Date().toISOString() } : {};
        const updated = updateMockBooking(bookingId, {
          status: body.status,
          assignedBay: body.assignedBay || undefined,
          assignedTechnician: body.assignedTechnician || undefined,
          timeline: body.timeline ? body.timeline : undefined,
          ...timelineUpdate,
        });
        config.adapter = () =>
          Promise.resolve({
            data: updated,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 22. GET /api/dealer/inventory
      else if (url.includes('/dealer/inventory') && config.method === 'get') {
        const inventory = getMockInventory();
        config.adapter = () =>
          Promise.resolve({
            data: inventory,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 23. GET /api/notifications/preferences
      else if (url.includes('/notifications/preferences') && config.method === 'get') {
        const preferences = getMockPreferences();
        config.adapter = () =>
          Promise.resolve({
            data: preferences,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 24. PATCH /api/notifications/preferences
      else if (url.includes('/notifications/preferences') && config.method === 'patch') {
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
        const currentPrefs = getMockPreferences();
        const updatedPrefs = { ...currentPrefs, ...body };
        saveMockPreferences(updatedPrefs);

        config.adapter = () =>
          Promise.resolve({
            data: { success: true, preferences: updatedPrefs },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 25. PATCH /api/notifications/read-all
      else if (url.includes('/notifications/read-all') && config.method === 'patch') {
        const notifications = getMockNotifications();
        const updated = notifications.map((n) => {
          if (n.role === currentUserRole || n.userId === currentUserId || !n.role) {
            return { ...n, read: true };
          }
          return n;
        });
        saveMockNotifications(updated);

        config.adapter = () =>
          Promise.resolve({
            data: { success: true, count: updated.length },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 26. PATCH /api/notifications/:id/read
      else if (url.includes('/notifications/') && url.endsWith('/read') && config.method === 'patch') {
        const segments = url.split('/');
        const notifId = segments[segments.indexOf('notifications') + 1];
        const notifications = getMockNotifications();
        const idx = notifications.findIndex((n) => n.id === notifId);
        if (idx !== -1) {
          notifications[idx].read = true;
          saveMockNotifications(notifications);
        }

        config.adapter = () =>
          Promise.resolve({
            data: { success: true, notification: notifications[idx] || { id: notifId, read: true } },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 27. GET /api/notifications
      else if ((url.endsWith('/notifications') || url.includes('/notifications?')) && config.method === 'get') {
        const notifications = getMockNotifications();
        const userNotifs = notifications.filter(
          (n) => n.role === currentUserRole || n.userId === currentUserId || !n.role
        );

        // Sort latest first
        userNotifs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        config.adapter = () =>
          Promise.resolve({
            data: userNotifs,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 28. GET /api/dealer/analytics
      else if (url.includes('/dealer/analytics') && config.method === 'get') {
        const bookings = getMockBookings();
        const bays = getMockBays();
        const activeRepairs = bookings.filter((b) => b.status === 'In Service' || b.status === 'Confirmed').length;
        const complaints = getMockComplaints();
        const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;

        const analytics = {
          ...INITIAL_MOCK_ANALYTICS,
          activeRepairs,
          totalBays: bays.length,
          bayUtilization: Math.round((bays.filter((b) => b.status === 'Occupied').length / bays.length) * 1000) / 10,
          openComplaints,
        };

        config.adapter = () =>
          Promise.resolve({
            data: analytics,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
      }

      // 29. GET /api/dealer/complaints
      else if (url.includes('/dealer/complaints') && config.method === 'get') {
        const complaints = getMockComplaints();
        config.adapter = () =>
          Promise.resolve({
            data: complaints,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          });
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

  // GET /api/bookings/:id/tracking
  getTracking: async (bookingId) => {
    const response = await api.get(`/bookings/${bookingId}/tracking`);
    return response.data;
  },

  // PATCH /api/bookings/:id/tracking (Dealer only)
  updateTracking: async (bookingId, payload) => {
    const response = await api.patch(`/bookings/${bookingId}/tracking`, payload);
    return response.data;
  },
};

export const dealerAPI = {
  // GET /api/dealer/analytics
  getAnalytics: async () => {
    const response = await api.get('/dealer/analytics');
    return response.data;
  },

  // GET /api/dealer/complaints
  getComplaints: async () => {
    const response = await api.get('/dealer/complaints');
    return response.data;
  },

  // GET /api/dealer/workers
  getWorkers: async () => {
    const response = await api.get('/dealer/workers');
    return response.data;
  },

  // PATCH /api/bookings/:id/worker
  assignWorker: async (bookingId, payload) => {
    const response = await api.patch(`/bookings/${bookingId}/worker`, payload);
    return response.data;
  },

  // PATCH /api/bookings/:id/tracking
  updateTracking: async (bookingId, payload) => {
    const response = await api.patch(`/bookings/${bookingId}/tracking`, payload);
    return response.data;
  },

  // GET /api/dealer/bays
  getBays: async () => {
    const response = await api.get('/dealer/bays');
    return response.data;
  },

  // PATCH /api/dealer/bays/:id
  updateBay: async (bayId, updates) => {
    const response = await api.patch(`/dealer/bays/${bayId}`, updates);
    return response.data;
  },

  // GET /api/dealer/bookings
  getAllBookings: async () => {
    const response = await api.get('/dealer/bookings');
    return response.data;
  },

  // PATCH /api/dealer/bookings/:id/status
  updateBookingStatus: async (bookingId, status, extra = {}) => {
    const response = await api.patch(`/dealer/bookings/${bookingId}/status`, {
      status,
      ...extra,
    });
    return response.data;
  },

  // GET /api/dealer/inventory
  getInventory: async () => {
    const response = await api.get('/dealer/inventory');
    return response.data;
  },
};

export const notificationAPI = {
  // GET /api/notifications
  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  // PATCH /api/notifications/:id/read
  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  // PATCH /api/notifications/read-all
  markAllAsRead: async () => {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },

  // GET /api/notifications/preferences
  getPreferences: async () => {
    const response = await api.get('/notifications/preferences');
    return response.data;
  },

  // PATCH /api/notifications/preferences
  updatePreferences: async (preferences) => {
    const response = await api.patch('/notifications/preferences', preferences);
    return response.data;
  },
};

export default api;



