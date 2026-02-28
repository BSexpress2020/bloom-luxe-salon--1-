import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../ui/Button';
import { MOCK_SERVICES, MOCK_STAFF } from '../../data/mockData';

export function CustomerModal({ 
  isOpen, 
  onClose, 
  onSave,
  services,
  staff,
  initialData
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (customer: any) => void;
  services: typeof MOCK_SERVICES;
  staff: typeof MOCK_STAFF;
  initialData?: any;
}) {
  const { t, lang } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    preferredTherapistId: '',
    favoriteServiceId: '',
    notes: '',
    specialRequests: '',
    allergies: '',
    dateOfBirth: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
        address: initialData.address || '',
        preferredTherapistId: initialData.preferredTherapistId || '',
        favoriteServiceId: initialData.favoriteServiceId || '',
        notes: initialData.notes || '',
        specialRequests: initialData.specialRequests || '',
        allergies: initialData.allergies || '',
        dateOfBirth: initialData.dateOfBirth || ''
      });
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        address: '',
        preferredTherapistId: '',
        favoriteServiceId: '',
        notes: '',
        specialRequests: '',
        allergies: '',
        dateOfBirth: ''
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id || `c${Math.floor(Math.random() * 10000)}`,
      ...formData
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-serif text-[var(--color-spa-olive)]">
            {initialData ? 'Edit Customer' : 'New Customer'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={24} className="text-gray-500" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input 
                required
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Full Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input 
                required
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                placeholder="08x-xxx-xxxx"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email"
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
                placeholder="Street address"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input 
                type="date"
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.dateOfBirth}
                onChange={e => setFormData({...formData, dateOfBirth: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Allergies / Medical Conditions</label>
              <input 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.allergies}
                onChange={e => setFormData({...formData, allergies: e.target.value})}
                placeholder="e.g. Nut allergy, Sensitive skin"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Therapist</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] bg-white"
                value={formData.preferredTherapistId}
                onChange={e => setFormData({...formData, preferredTherapistId: e.target.value})}
              >
                <option value="">Select Therapist</option>
                {staff.map(s => (
                  <option key={s.id} value={s.id}>{lang === 'th' ? s.nameTh : s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Favorite Service</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] bg-white"
                value={formData.favoriteServiceId}
                onChange={e => setFormData({...formData, favoriteServiceId: e.target.value})}
              >
                <option value="">Select Service</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{lang === 'th' ? s.nameTh : s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
            <textarea 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
              rows={2}
              value={formData.specialRequests}
              onChange={e => setFormData({...formData, specialRequests: e.target.value})}
              placeholder="e.g. Likes warm water, Gentle pressure"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea 
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
              rows={3}
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              placeholder="Additional notes..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1">Save Customer</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
