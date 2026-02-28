import React, { useState, useEffect } from 'react';
import { X, User, Phone, Sparkles, Users, Calendar, Clock } from 'lucide-react';
import { format, addWeeks, addMonths } from 'date-fns';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { MOCK_SERVICES, MOCK_STAFF } from '../../data/mockData';

export function NewBookingModal({ 
  isOpen, 
  onClose, 
  onSave, 
  services, 
  staff 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (booking: any) => void;
  services: typeof MOCK_SERVICES;
  staff: typeof MOCK_STAFF;
}) {
  const { t, lang } = useLanguage();
  const [orderType, setOrderType] = useState<'walkin' | 'booking'>('walkin');
  const [recurrence, setRecurrence] = useState<'none' | 'weekly' | 'monthly'>('none');
  const [recurrenceCount, setRecurrenceCount] = useState(1);
  const [formData, setFormData] = useState({
    customerName: '', // Nickname
    phone: '',
    courseDuration: '60 min', // '60 min' | '90 min'
    serviceId: services[0]?.id || '',
    staffId: staff[0]?.id || '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '',
    gender: 'Female',
    preferences: {
      waterTemp: 'Warm',
      oil: 'Jasmine Rice',
      shampoo: 'Chance rich',
      massagePressure: 'Medium',
      headPressure: 'Medium',
      caution: ''
    }
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        customerName: '',
        phone: '',
        courseDuration: '60 min',
        serviceId: services[0]?.id || '',
        staffId: staff[0]?.id || '',
        date: format(new Date(), 'yyyy-MM-dd'),
        time: format(new Date(), 'HH:mm'),
        gender: 'Female',
        preferences: {
          waterTemp: 'Warm',
          oil: 'Jasmine Rice',
          shampoo: 'Chance rich',
          massagePressure: 'Medium',
          headPressure: 'Medium',
          caution: ''
        }
      });
      setOrderType('walkin');
      setRecurrence('none');
      setRecurrenceCount(1);
    }
  }, [isOpen, services, staff]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const baseDate = new Date(formData.date);
    const bookings = [];
    const count = recurrence === 'none' ? 1 : recurrenceCount;

    for (let i = 0; i < count; i++) {
      let bookingDate = baseDate;
      if (recurrence === 'weekly') {
        bookingDate = addWeeks(baseDate, i);
      } else if (recurrence === 'monthly') {
        bookingDate = addMonths(baseDate, i);
      }

      const newBooking = {
        id: `Q-${Math.floor(Math.random() * 1000000)}`,
        customerName: formData.customerName,
        phone: formData.phone,
        serviceId: formData.serviceId,
        staffId: formData.staffId,
        date: bookingDate,
        time: formData.time,
        gender: formData.gender,
        orderType: orderType,
        status: 'confirmed',
        paymentStatus: 'pending',
        preferences: formData.preferences,
        courseDuration: formData.courseDuration
      };
      bookings.push(newBooking);
    }

    onSave(bookings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-2xl font-serif text-[var(--color-spa-olive)]">{t('newBooking')}</h2>
            <p className="text-sm text-gray-500">Add a new customer queue or booking</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} className="text-gray-500" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          
          {/* Order Type Toggle */}
          <div className="flex bg-gray-100 p-1.5 rounded-xl">
            <button 
              type="button"
              onClick={() => setOrderType('walkin')}
              className={cn(
                "flex-1 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2",
                orderType === 'walkin' 
                  ? "bg-white text-[var(--color-spa-olive)] shadow-sm" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              🚶 {t('walkIn')}
            </button>
            <button 
              type="button"
              onClick={() => setOrderType('booking')}
              className={cn(
                "flex-1 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2",
                orderType === 'booking' 
                  ? "bg-white text-[var(--color-spa-olive)] shadow-sm" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              📅 {t('booking')}
            </button>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nickname / Customer Name</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.customerName}
                  onChange={e => setFormData({...formData, customerName: e.target.value})}
                  placeholder="Enter nickname"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="08x-xxx-xxxx"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('gender')}</label>
              <div className="flex gap-3">
                {['Female', 'Male'].map(g => (
                  <label key={g} className={cn(
                    "flex-1 flex items-center justify-center py-2.5 rounded-xl border cursor-pointer transition-all text-sm",
                    formData.gender === g 
                      ? "bg-[var(--color-spa-olive)] text-white border-[var(--color-spa-olive)]" 
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Duration</label>
              <div className="flex gap-3">
                {['60 min', '90 min'].map(d => (
                  <label key={d} className={cn(
                    "flex-1 flex items-center justify-center py-2.5 rounded-xl border cursor-pointer transition-all text-sm",
                    formData.courseDuration === d 
                      ? "bg-[var(--color-spa-olive)] text-white border-[var(--color-spa-olive)]" 
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                  )}>
                    <input 
                      type="radio" 
                      name="course" 
                      value={d}
                      checked={formData.courseDuration === d}
                      onChange={() => setFormData({...formData, courseDuration: d})}
                      className="hidden"
                    />
                    {d}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Service & Staff */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('service')}</label>
              <div className="relative">
                <Sparkles size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] appearance-none bg-white"
                  value={formData.serviceId}
                  onChange={e => setFormData({...formData, serviceId: e.target.value})}
                >
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{lang === 'th' ? s.nameTh : s.name} ({s.duration} min)</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('therapist')}</label>
              <div className="relative">
                <Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] appearance-none bg-white"
                  value={formData.staffId}
                  onChange={e => setFormData({...formData, staffId: e.target.value})}
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{lang === 'th' ? s.nameTh : s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('selectDate')}</label>
              <div className="relative">
                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="date"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('time')}</label>
              <div className="relative">
                <Clock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="time"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.time}
                  onChange={e => setFormData({...formData, time: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Recurrence Options */}
          {orderType === 'booking' && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Calendar size={16} className="text-[var(--color-spa-olive)]" />
                  Recurring Appointment
                </label>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as any)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                >
                  <option value="none">Does not repeat</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              
              {recurrence !== 'none' && (
                <div className="flex items-center gap-3 animate-in slide-in-from-top-2 duration-200">
                  <label className="text-sm text-gray-600">Repeat for</label>
                  <input
                    type="number"
                    min="2"
                    max="12"
                    value={recurrenceCount}
                    onChange={(e) => setRecurrenceCount(parseInt(e.target.value) || 2)}
                    className="w-16 px-2 py-1.5 rounded-lg border border-gray-200 text-center text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  />
                  <span className="text-sm text-gray-600">times</span>
                </div>
              )}
            </div>
          )}

          {/* Preferences Section */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles size={18} className="text-[var(--color-spa-olive)]" />
              {t('preferences')}
            </h3>
            
            <div className="space-y-4">
              {/* Water Temp */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('waterTemp')}</label>
                <div className="flex gap-3">
                  {['Warm', 'Cold'].map(t => (
                    <label key={t} className={cn(
                      "flex-1 flex items-center justify-center py-2 rounded-lg border cursor-pointer transition-all text-sm",
                      formData.preferences.waterTemp === t
                        ? "bg-blue-50 border-blue-200 text-blue-700 font-medium" 
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('oil')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['Jasmine Rice', 'White Tea', 'Marigold', 'Orchid', 'Choose at shop'].map(o => (
                    <label key={o} className={cn(
                      "flex items-center justify-center py-2 px-3 rounded-lg border cursor-pointer transition-all text-xs text-center",
                      formData.preferences.oil === o
                        ? "bg-amber-50 border-amber-200 text-amber-800 font-medium" 
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    )}>
                      <input 
                        type="radio" 
                        name="oil" 
                        value={o}
                        checked={formData.preferences.oil === o}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, oil: o}})}
                        className="hidden"
                      />
                      {o}
                    </label>
                  ))}
                </div>
              </div>

              {/* Shampoo */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('shampoo')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {['Chance rich', 'Honey sunset', 'Pink Gold', 'Choose at shop'].map(s => (
                    <label key={s} className={cn(
                      "flex items-center justify-center py-2 px-3 rounded-lg border cursor-pointer transition-all text-xs text-center",
                      formData.preferences.shampoo === s
                        ? "bg-pink-50 border-pink-200 text-pink-800 font-medium" 
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    )}>
                      <input 
                        type="radio" 
                        name="shampoo" 
                        value={s}
                        checked={formData.preferences.shampoo === s}
                        onChange={() => setFormData({...formData, preferences: {...formData.preferences, shampoo: s}})}
                        className="hidden"
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>

              {/* Pressures */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('massagePressure')}</label>
                  <div className="flex gap-2">
                    {['Gentle', 'Medium', 'Strong'].map(p => (
                      <label key={p} className={cn(
                        "flex-1 flex items-center justify-center py-2 rounded-lg border cursor-pointer transition-all text-xs",
                        formData.preferences.massagePressure === p
                          ? "bg-[var(--color-spa-olive)] text-white border-[var(--color-spa-olive)]" 
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('headPressure')}</label>
                  <div className="flex gap-2">
                    {['Gentle', 'Medium', 'Strong'].map(p => (
                      <label key={p} className={cn(
                        "flex-1 flex items-center justify-center py-2 rounded-lg border cursor-pointer transition-all text-xs",
                        formData.preferences.headPressure === p
                          ? "bg-[var(--color-spa-olive)] text-white border-[var(--color-spa-olive)]" 
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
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
              </div>

              {/* Caution */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">{t('caution')}</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] text-sm"
                  value={formData.preferences.caution}
                  onChange={e => setFormData({...formData, preferences: {...formData.preferences, caution: e.target.value}})}
                  placeholder="Allergies, injuries, sensitive areas..."
                  rows={2}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>{t('cancel')}</Button>
            <Button type="submit" className="flex-1">{t('confirm')}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
