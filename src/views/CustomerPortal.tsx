import React, { useState, useEffect } from 'react';
import { format, isSameDay } from 'date-fns';
import liff from '@line/liff';
import { cn } from '../lib/utils';
import { MOCK_SERVICES, MOCK_BOOKINGS } from '../data/mockData';
import { sendLineNotification } from '../lib/lineNotification';

export function CustomerPortal({ 
  services, 
  bookings, 
  onAddBooking,
  settings
}: { 
  services: typeof MOCK_SERVICES; 
  bookings: typeof MOCK_BOOKINGS; 
  onAddBooking: (b: any) => void; 
  settings?: any;
}) {
  const [activeTab, setActiveTab] = useState<'form' | 'confirmation' | 'queue'>('form');
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);
  const [orderType, setOrderType] = useState<'walkin' | 'booking'>('walkin');
  const [liffProfile, setLiffProfile] = useState<{ displayName: string; userId: string } | null>(null);
  const [myBookingId, setMyBookingId] = useState<string | null>(localStorage.getItem('myBookingId'));
  
  const [formData, setFormData] = useState({
    nickname: '',
    phone: '',
    courseDuration: '60 min', // '60 min' | '90 min'
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '',
    gender: 'Male',
    preferences: {
      waterTemp: 'Warm',
      oil: 'Jasmine Rice',
      shampoo: 'Chance rich',
      massagePressure: 'Medium',
      headPressure: 'Medium',
      caution: ''
    }
  });

  // Initialize LIFF
  useEffect(() => {
    const initLiff = async () => {
      const liffId = settings?.liffId || import.meta.env.VITE_LIFF_ID;
      if (!liffId || liffId === 'YOUR_LIFF_ID') {
        console.warn('LIFF ID not configured.');
        return;
      }

      try {
        await liff.init({ liffId });
        
        // Only auto-login or fetch profile if inside LINE client
        if (liff.isInClient()) {
          if (!liff.isLoggedIn()) {
            liff.login();
          } else {
            const profile = await liff.getProfile();
            setLiffProfile({ displayName: profile.displayName, userId: profile.userId });
            setFormData(prev => ({ ...prev, nickname: profile.displayName }));
          }
        }
      } catch (err) {
        console.error('LIFF Initialization failed', err);
      }
    };
    initLiff();
  }, [settings?.liffId]);

  // Filter for today's queue
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayBookings = bookings.filter(b => isSameDay(new Date(b.date), new Date()));
  const serving = todayBookings.find(b => b.status === 'in-progress');
  const waiting = todayBookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
  
  const myBookingStatus = myBookingId ? bookings.find(b => b.id === myBookingId) : null;

  // Generate time slots
  const generateTimeSlots = () => {
    const slots = [];
    const startHour = 10;
    const endHour = 20;
    const duration = formData.courseDuration === '90 min' ? 90 : 60;
    
    for (let h = startHour; h < endHour; h++) {
      for (let m = 0; m < 60; m += 30) {
        if (h === endHour && m > 0) break; // Don't go past closing
        
        const timeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        const slotDate = new Date(`${formData.date}T${timeStr}`);
        const slotEnd = new Date(slotDate.getTime() + duration * 60000);
        
        // Check if slot exceeds closing time
        if (slotEnd.getHours() > 20 || (slotEnd.getHours() === 20 && slotEnd.getMinutes() > 0)) continue;

        // Smart Booking: Check availability (simple check against existing bookings)
        const isOccupied = bookings.some(b => {
          if (b.status === 'completed' || b.status === 'cancelled') return false;
          if (!isSameDay(new Date(b.date), new Date(formData.date))) return false;
          
          const bStart = new Date(`${format(new Date(b.date), 'yyyy-MM-dd')}T${b.time}`);
          const bDuration = b.courseDuration === '90 min' ? 90 : 60; 
          const bEnd = new Date(bStart.getTime() + bDuration * 60000);
          
          const currentStart = slotDate;
          const currentEnd = slotEnd;

          return (currentStart < bEnd && currentEnd > bStart);
        });

        slots.push({ time: timeStr, available: !isOccupied });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (orderType === 'booking' && !formData.time) {
      alert("Please select a time slot.");
      return;
    }

    // Find a matching service based on duration or default to first
    const service = services.find(s => s.duration === (formData.courseDuration === '90 min' ? 90 : 60)) || services[0];
    const newBookingId = `Q-${Math.floor(Math.random() * 10000)}`;

    const newBooking = {
      id: newBookingId,
      customerName: formData.nickname,
      phone: formData.phone,
      serviceId: service?.id || 's1',
      staffId: 'st1', // Default assignment
      date: new Date(formData.date),
      time: orderType === 'booking' ? formData.time : format(new Date(), 'HH:mm'),
      gender: formData.gender,
      orderType: orderType,
      status: 'confirmed',
      paymentStatus: 'pending',
      preferences: formData.preferences,
      courseDuration: formData.courseDuration,
      lineUserId: liffProfile?.userId // Store LINE User ID for notifications
    };
    
    onAddBooking(newBooking);
    setConfirmedBooking(newBooking);
    setActiveTab('confirmation');
    
    // Save to local storage for tracking
    localStorage.setItem('myBookingId', newBookingId);
    setMyBookingId(newBookingId);

    // Send LINE Notification via GAS
    if (liffProfile?.userId) {
      // Calculate queues ahead (count of currently waiting bookings for today)
      const todayBookings = bookings.filter(b => isSameDay(new Date(b.date), new Date()));
      const queuesAhead = todayBookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length;
      
      const msg = `✅ จองคิวสำเร็จ / Booking Confirmed (${newBookingId})\nประเภท/Type: ${orderType === 'walkin' ? 'Walk-in' : 'Booking'}\n⏳ มีคิวรอก่อนหน้าคุณ / Queues ahead of you: ${queuesAhead} คิว`;
      await sendLineNotification(liffProfile.userId, msg, settings?.gasWebhookUrl);
    }
  };

  return (
    <div className="min-h-screen bg-[#4A0E17] text-[#FDFBF7] font-sans pb-20">
      <div className="max-w-md mx-auto px-4 pt-6">
        {/* Header Card */}
        <div className="bg-[#2A050A]/60 backdrop-blur-xl rounded-3xl p-6 mb-6 text-center border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#B59A72] to-[#FDFBF7]"></div>
          <h2 className="text-3xl font-serif font-bold text-[#FDFBF7] mb-1 tracking-widest">BLOOM</h2>
          <p className="text-[#B59A72] text-sm font-serif tracking-widest uppercase">Luxe Salon</p>
          
          {/* LINE Status Indicator */}
          <div className="absolute top-3 right-3">
            {liffProfile ? (
              <div className="flex items-center gap-1 bg-[#06C755]/20 px-2 py-1 rounded-full border border-[#06C755]/30">
                <div className="w-2 h-2 bg-[#06C755] rounded-full animate-pulse"></div>
                <span className="text-[10px] text-[#06C755] font-bold">LINE Connected</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-full border border-white/10">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span className="text-[10px] text-gray-400">Guest Mode</span>
              </div>
            )}
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex gap-3 mb-6">
          <button 
            onClick={() => setActiveTab('form')}
            className={cn(
              "flex-1 py-3 rounded-2xl font-bold text-sm transition-all border",
              activeTab === 'form' 
                ? "bg-[#B59A72] text-[#2A050A] shadow-lg border-[#B59A72] scale-105" 
                : "bg-[#2A050A]/40 text-[#EAE3D9] border-white/10"
            )}
          >
            📝 Register
          </button>
          <button 
            onClick={() => setActiveTab('queue')}
            className={cn(
              "flex-1 py-3 rounded-2xl font-bold text-sm transition-all border",
              activeTab === 'queue' 
                ? "bg-[#B59A72] text-[#2A050A] shadow-lg border-[#B59A72] scale-105" 
                : "bg-[#2A050A]/40 text-[#EAE3D9] border-white/10"
            )}
          >
            👀 Queue Status
          </button>
        </div>

        {activeTab === 'form' ? (
          <div className="bg-[#2A050A]/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/10 animate-slide-in">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Order Type Tabs */}
              <div className="flex bg-[#1A0306]/50 p-1.5 rounded-2xl border border-white/5">
                <button 
                  type="button"
                  onClick={() => setOrderType('walkin')}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-medium text-sm transition-all",
                    orderType === 'walkin' 
                      ? "bg-gradient-to-br from-[#B59A72] to-[#8A7355] text-[#2A050A] shadow-md" 
                      : "text-[#EAE3D9] hover:bg-white/10"
                  )}
                >
                  🚶 Walk-in
                </button>
                <button 
                  type="button"
                  onClick={() => setOrderType('booking')}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-medium text-sm transition-all",
                    orderType === 'booking' 
                      ? "bg-gradient-to-br from-[#B59A72] to-[#8A7355] text-[#2A050A] shadow-md" 
                      : "text-[#EAE3D9] hover:bg-white/10"
                  )}
                >
                  📅 Booking
                </button>
              </div>

              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-2">Nickname</label>
                <input 
                  required
                  className="w-full px-4 py-3 rounded-xl bg-[#1A0306]/80 border border-white/10 focus:outline-none focus:border-[#B59A72] focus:ring-2 focus:ring-[#B59A72]/20 transition-all text-[#FDFBF7] placeholder-white/30"
                  placeholder="Enter your nickname..."
                  value={formData.nickname}
                  onChange={e => setFormData({...formData, nickname: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-2">Phone Number</label>
                <input 
                  required
                  type="tel"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A0306]/80 border border-white/10 focus:outline-none focus:border-[#B59A72] focus:ring-2 focus:ring-[#B59A72]/20 transition-all text-[#FDFBF7] placeholder-white/30"
                  placeholder="Enter your phone number..."
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              {/* Course Duration */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3">⏱️ Duration (Course)</label>
                <div className="flex gap-3 w-full">
                  {['60 min', '90 min'].map(d => (
                    <label key={d} className={cn(
                      "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all",
                      formData.courseDuration === d
                        ? "bg-[#B59A72] border-[#B59A72] shadow-sm" 
                        : "bg-[#1A0306]/60 border-white/10 hover:bg-white/5"
                    )}>
                      <input 
                        type="radio" 
                        name="course" 
                        value={d}
                        checked={formData.courseDuration === d}
                        onChange={() => setFormData({...formData, courseDuration: d})}
                        className="hidden"
                      />
                      <span className={cn("text-xs font-medium", formData.courseDuration === d ? "text-[#2A050A] font-bold" : "text-[#EAE3D9]")}>
                        {d === '60 min' ? 'Origin course 60 min' : 'Premium course 90 min'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Smart Booking Section */}
              {orderType === 'booking' && (
                <div className="mt-6 animate-slide-in">
                  <div className="bg-[#1A0306]/40 border border-white/10 rounded-2xl p-4 md:p-5 relative overflow-hidden w-full shadow-sm">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B59A72]/20 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <div className="flex items-center gap-2 mb-4 text-[#B59A72]">
                      <span className="text-xl">📅</span>
                      <span className="font-bold text-sm">Select Date & Time</span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[#EAE3D9] text-xs mb-1.5 ml-1">Date</label>
                        <input 
                          type="date" 
                          required
                          min={format(new Date(), 'yyyy-MM-dd')}
                          className="w-full px-4 py-3 rounded-xl bg-[#1A0306]/60 border border-white/10 focus:outline-none focus:border-[#B59A72] text-[#FDFBF7]"
                          value={formData.date}
                          onChange={e => setFormData({...formData, date: e.target.value, time: ''})}
                        />
                      </div>

                      <div>
                        <label className="block text-[#EAE3D9] text-xs mb-2 ml-1">Available Slots</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                          {timeSlots.map(slot => (
                            <button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => setFormData({...formData, time: slot.time})}
                              className={cn(
                                "py-2 px-1 rounded-xl text-xs font-bold border transition-all text-center relative",
                                !slot.available 
                                  ? "bg-white/5 text-white/30 border-transparent cursor-not-allowed decoration-slice line-through" 
                                  : formData.time === slot.time
                                    ? "bg-gradient-to-br from-[#B59A72] to-[#8A7355] text-[#2A050A] border-transparent shadow-md scale-105 ring-2 ring-[#B59A72]/50"
                                    : "bg-[#1A0306]/60 border-white/10 text-[#FDFBF7] hover:border-[#B59A72] hover:shadow-sm"
                              )}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                        {timeSlots.length === 0 && (
                          <div className="text-center text-red-400 text-xs py-4">No slots available</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Gender */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-2">Gender</label>
                <div className="flex gap-3">
                  {['Male', 'Female'].map(g => (
                    <label key={g} className={cn(
                      "flex-1 flex items-center justify-center p-2.5 rounded-xl border cursor-pointer transition-all",
                      formData.gender === g 
                        ? "bg-[#B59A72] border-[#B59A72] text-[#2A050A] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="gender" 
                        value={g}
                        checked={formData.gender === g}
                        onChange={() => setFormData({...formData, gender: g})}
                        className="hidden"
                      />
                      {g}
                    </label>
                  ))}
                </div>
              </div>

              {/* Water Temp */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3">🌡️ Water Temperature</label>
                <div className="flex gap-3 w-full">
                  {['Warm', 'Cold'].map(t => (
                    <label key={t} className={cn(
                      "flex-1 flex items-center justify-center p-2.5 rounded-xl border cursor-pointer transition-all",
                      formData.preferences.waterTemp === t
                        ? "bg-[#B59A72] border-[#B59A72] text-[#2A050A] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="waterTemp" 
                        value={t}
                        checked={formData.preferences.waterTemp === t}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, waterTemp: t}})}
                        className="hidden"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>

              {/* Oil */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3 flex flex-wrap items-center gap-2">
                  <span>🌿 Signature Oil Massage</span> 
                  <span className="text-[10px] text-[#B59A72] bg-[#B59A72]/10 px-2 py-0.5 rounded-full border border-[#B59A72]/20">(*Can choose at shop)</span>
                </label>
                <div className="grid grid-cols-2 gap-3 w-full">
                  {['Jasmine Rice', 'White Tea', 'Marigold', 'Orchid', 'Choose at shop'].map(o => (
                    <label key={o} className={cn(
                      "flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all",
                      o === 'Choose at shop' ? "col-span-2 justify-center border-dashed" : "",
                      formData.preferences.oil === o
                        ? "bg-[#B59A72] border-[#B59A72] text-[#2A050A] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="oil" 
                        value={o}
                        checked={formData.preferences.oil === o}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, oil: o}})}
                        className="hidden"
                      />
                      <span className="text-xs">{o}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Shampoo */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3 flex flex-wrap items-center gap-2">
                  <span>🧴 The Scent of Shampoo</span> 
                  <span className="text-[10px] text-[#B59A72] bg-[#B59A72]/10 px-2 py-0.5 rounded-full border border-[#B59A72]/20">(*Can choose at shop)</span>
                </label>
                <div className="grid grid-cols-2 gap-3 w-full">
                  {['Chance rich', 'Honey sunset', 'Pink Gold', 'Choose at shop'].map(s => (
                    <label key={s} className={cn(
                      "flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all",
                      s === 'Choose at shop' ? "col-span-2 justify-center border-dashed" : "",
                      formData.preferences.shampoo === s
                        ? "bg-[#B59A72] border-[#B59A72] text-[#2A050A] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="shampoo" 
                        value={s}
                        checked={formData.preferences.shampoo === s}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, shampoo: s}})}
                        className="hidden"
                      />
                      <span className="text-xs">{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Massage Pressure */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3">💆 Levels of Massage</label>
                <div className="flex gap-2 w-full">
                  {['Gentle', 'Medium', 'Strong'].map(p => (
                    <label key={p} className={cn(
                      "flex-1 flex items-center justify-center p-2 rounded-lg border cursor-pointer text-xs transition-all",
                      formData.preferences.massagePressure === p
                        ? "bg-[#B59A72] text-[#2A050A] border-[#B59A72] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="massagePressure" 
                        value={p}
                        checked={formData.preferences.massagePressure === p}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, massagePressure: p}})}
                        className="hidden"
                      />
                      {p}
                    </label>
                  ))}
                </div>
              </div>

              {/* Head Pressure */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-3">💆‍♀️ Level of Pressure Hair</label>
                <div className="flex gap-2 w-full">
                  {['Gentle', 'Medium', 'Strong'].map(p => (
                    <label key={p} className={cn(
                      "flex-1 flex items-center justify-center p-2 rounded-lg border cursor-pointer text-xs transition-all",
                      formData.preferences.headPressure === p
                        ? "bg-[#B59A72] text-[#2A050A] border-[#B59A72] font-bold" 
                        : "bg-[#1A0306]/60 border-white/10 text-[#EAE3D9]"
                    )}>
                      <input 
                        type="radio" 
                        name="headPressure" 
                        value={p}
                        checked={formData.preferences.headPressure === p}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, headPressure: p}})}
                        className="hidden"
                      />
                      {p}
                    </label>
                  ))}
                </div>
              </div>

              {/* Caution */}
              <div>
                <label className="block text-[#EAE3D9] font-medium text-sm mb-2">⚠️ Special Caution Areas</label>
                <textarea 
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-[#1A0306]/80 border border-white/10 focus:outline-none focus:border-[#B59A72] focus:ring-2 focus:ring-[#B59A72]/20 transition-all text-[#FDFBF7] placeholder-white/30"
                  placeholder="e.g., Surgery wound, Sensitive skin..."
                  value={formData.preferences.caution}
                  onChange={e => setFormData({...formData, preferences: {...formData.preferences, caution: e.target.value}})}
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-4 rounded-xl font-bold text-[#2A050A] text-lg bg-gradient-to-r from-[#B59A72] to-[#8A7355] shadow-lg shadow-[#B59A72]/30 transition-all hover:scale-[1.02] active:scale-95"
              >
                ✅ Confirm Service
              </button>
              <div className="text-[10px] text-[#EAE3D9] text-center mt-2 font-medium">*Notifications enabled to alert you when it's your queue.</div>
            </form>
          </div>
        ) : activeTab === 'confirmation' && confirmedBooking ? (
          <div className="bg-[#2A050A]/60 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/10 animate-slide-in text-center">
            <div className="w-20 h-20 bg-[#B59A72]/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">✅</span>
            </div>
            <h3 className="text-2xl font-bold text-[#FDFBF7] mb-2">Booking Confirmed!</h3>
            <p className="text-[#EAE3D9] mb-8">Thank you, {confirmedBooking.customerName}. Your appointment has been successfully scheduled.</p>
            
            <div className="bg-[#1A0306]/40 rounded-2xl p-6 mb-8 border border-white/10 text-left">
              <div className="text-center mb-6 pb-6 border-b border-white/10">
                <p className="text-sm text-[#EAE3D9] uppercase tracking-wider mb-1">Your Queue ID</p>
                <p className="text-4xl font-mono font-bold text-[#B59A72]">{confirmedBooking.id}</p>
              </div>
              
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#EAE3D9]">Date:</span>
                  <span className="font-bold text-[#FDFBF7]">{format(new Date(confirmedBooking.date), 'MMMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#EAE3D9]">Time:</span>
                  <span className="font-bold text-[#FDFBF7]">{confirmedBooking.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#EAE3D9]">Service:</span>
                  <span className="font-bold text-[#FDFBF7]">{services.find(s => s.id === confirmedBooking.serviceId)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#EAE3D9]">Type:</span>
                  <span className="font-bold text-[#FDFBF7] capitalize">{confirmedBooking.orderType}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => setActiveTab('queue')}
                className="w-full py-4 rounded-xl font-bold text-[#2A050A] text-lg bg-gradient-to-r from-[#B59A72] to-[#8A7355] shadow-lg shadow-[#B59A72]/30 transition-all hover:scale-[1.02] active:scale-95"
              >
                View Queue Status
              </button>
              <button 
                onClick={() => {
                  setConfirmedBooking(null);
                  setActiveTab('form');
                  setFormData({
                    ...formData,
                    nickname: '',
                    phone: '',
                    time: ''
                  });
                }}
                className="w-full py-4 rounded-xl font-bold text-[#B59A72] text-lg bg-[#1A0306]/60 border border-[#B59A72]/30 shadow-sm transition-all hover:bg-[#1A0306]"
              >
                Book Another
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-slide-in">
            {/* Now Serving */}
            <div className="bg-gradient-to-br from-[#B59A72]/20 to-[#1A0306]/60 border border-[#B59A72]/30 p-6 rounded-3xl text-center relative overflow-hidden">
              <div className="text-[#B59A72] text-sm font-bold uppercase tracking-widest mb-2 animate-pulse">Now Serving</div>
              <div className="text-6xl font-bold text-[#FDFBF7] font-mono mb-2">
                {serving ? serving.id : '-'}
              </div>
              <div className="text-xl text-[#EAE3D9] font-bold">
                {serving ? serving.customerName : 'No active queue'}
              </div>
            </div>

            {/* Waiting List */}
            <div>
              <h3 className="text-[#FDFBF7] font-bold mb-4 flex items-center gap-2">
                <span>⏳</span> Waiting Queue
              </h3>
              <div className="space-y-3">
                {waiting.length === 0 ? (
                  <div className="text-center text-[#EAE3D9] py-6 bg-[#2A050A]/60 rounded-2xl border border-white/10">
                    No waiting queue...
                  </div>
                ) : (
                  waiting.map(q => (
                    <div key={q.id} className="flex justify-between items-center p-4 rounded-2xl bg-[#2A050A]/60 border border-white/10 shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="font-mono text-xl font-bold text-[#FDFBF7]">{q.id}</div>
                        <div>
                          <div className="text-[#FDFBF7] font-bold text-sm">{q.customerName}</div>
                          <div className="text-[#EAE3D9] text-[10px]">{q.orderType === 'booking' ? `Booking: ${q.time}` : 'Walk-in'}</div>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold border",
                        q.orderType === 'booking' 
                          ? "bg-[#B59A72]/20 text-[#B59A72] border-[#B59A72]/30" 
                          : "bg-white/10 text-[#EAE3D9] border-white/20"
                      )}>
                        {q.orderType === 'booking' ? 'Booking' : 'Waiting'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Tracking Bottom Bar */}
      {myBookingStatus && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#2A050A] border-t border-[#B59A72]/30 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-50 animate-slide-in">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-[#B59A72] text-[#2A050A] font-mono font-bold px-3 py-1.5 rounded-lg text-lg">
                {myBookingStatus.id}
              </div>
              <div>
                <div className="text-[#EAE3D9] text-xs uppercase tracking-wider">Your Status</div>
                <div className={cn(
                  "font-bold text-sm",
                  myBookingStatus.status === 'in-progress' ? "text-yellow-400" :
                  myBookingStatus.status === 'completed' ? "text-green-400" :
                  myBookingStatus.status === 'cancelled' ? "text-red-400" :
                  "text-[#FDFBF7]"
                )}>
                  {myBookingStatus.status === 'in-progress' ? 'Now Serving' :
                   myBookingStatus.status === 'completed' ? 'Completed' :
                   myBookingStatus.status === 'cancelled' ? 'Cancelled' :
                   'Waiting in Queue'}
                </div>
              </div>
            </div>
            {myBookingStatus.status === 'confirmed' && (
              <div className="text-right">
                <div className="text-[#EAE3D9] text-xs">Time</div>
                <div className="text-[#FDFBF7] font-bold">{myBookingStatus.time}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
