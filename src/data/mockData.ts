import { addDays } from 'date-fns';

export const MOCK_SERVICES = [
  { id: 's1', name: 'Origin Course (18 Steps)', nameTh: 'คอร์สออริจินัล (18 ขั้นตอน)', duration: 60, price: 590, category: 'Spa' },
  { id: 's2', name: 'Premium Course (25 Steps)', nameTh: 'คอร์สพรีเมียม (25 ขั้นตอน)', duration: 90, price: 890, category: 'Spa' },
  { id: 's3', name: 'Wash & Blow Dry/Straighten', nameTh: 'สระไดร์-หนีบ (ทุกความยาว)', duration: 45, price: 149, category: 'Salon' },
  { id: 's4', name: 'Add-on: Curling', nameTh: 'ม้วนลอน (Add-on)', duration: 15, price: 49, category: 'Add-on' },
  { id: 's5', name: 'Add-on: Treatment', nameTh: 'ทรีทเม้นท์ (Add-on)', duration: 15, price: 49, category: 'Add-on' },
  { id: 's6', name: 'Add-on: Hair Extension Care', nameTh: 'ผมต่อ (Add-on)', duration: 20, price: 100, category: 'Add-on' },
];

export const MOCK_STAFF = [
  { id: 'st1', name: 'Mali', nameTh: 'มะลิ', status: 'available', skills: ['Massage', 'Foot'] },
  { id: 'st2', name: 'Anong', nameTh: 'อนงค์', status: 'busy', skills: ['Oil', 'Massage'] },
  { id: 'st3', name: 'Somchai', nameTh: 'สมชาย', status: 'available', skills: ['Massage', 'Deep Tissue'] },
  { id: 'st4', name: 'Nida', nameTh: 'นิดา', status: 'off', skills: ['Foot', 'Oil'] },
];

export const MOCK_BOOKINGS: any[] = [
  { 
    id: 'Q-001', orderType: 'walkin', customerName: 'Khun Somsak', gender: 'Male', phone: '081-234-5678', 
    serviceId: 's1', staffId: 'st1', date: new Date(), time: '10:00', status: 'completed',
    preferences: { waterTemp: 'Warm', oil: 'Jasmine Rice', shampoo: 'Chance rich', massagePressure: 'Medium', headPressure: 'Medium', caution: '' },
    paymentStatus: 'paid', paymentMethod: 'cash', courseDuration: '60 min'
  },
  { 
    id: 'Q-002', orderType: 'booking', customerName: 'Sarah Jenkins', gender: 'Female', phone: '089-876-5432', 
    serviceId: 's2', staffId: 'st2', date: new Date(), time: '14:30', status: 'in-progress',
    preferences: { waterTemp: 'Warm', oil: 'White Tea', shampoo: 'Pink Gold', massagePressure: 'Gentle', headPressure: 'Gentle', caution: 'Sensitive skin' },
    paymentStatus: 'pending', paymentMethod: undefined, courseDuration: '90 min'
  },
  { 
    id: 'Q-003', orderType: 'walkin', customerName: 'Khun Nattapong', gender: 'Male', phone: '082-333-4444', 
    serviceId: 's1', staffId: 'st3', date: new Date(), time: '16:00', status: 'confirmed',
    preferences: { waterTemp: 'Cold', oil: 'Choose at shop', shampoo: 'Choose at shop', massagePressure: 'Strong', headPressure: 'Medium', caution: '' },
    paymentStatus: 'pending', paymentMethod: undefined, courseDuration: '60 min'
  },
  { 
    id: 'Q-004', orderType: 'booking', customerName: 'Emma Watson', gender: 'Female', phone: '085-555-6666', 
    serviceId: 's2', staffId: 'st1', date: addDays(new Date(), 1), time: '11:00', status: 'confirmed',
    preferences: { waterTemp: 'Warm', oil: 'Marigold', shampoo: 'Honey sunset', massagePressure: 'Medium', headPressure: 'Gentle', caution: 'Avoid right shoulder' },
    paymentStatus: 'pending', paymentMethod: undefined, courseDuration: '90 min'
  },
];
