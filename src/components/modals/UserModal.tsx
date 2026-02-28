import React, { useState, useEffect } from 'react';
import { X, Shield, User } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../ui/Button';

export function UserModal({ 
  isOpen, 
  onClose, 
  onSave, 
  user 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (u: any) => void; 
  user?: any; 
}) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    role: 'staff'
  });

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        password: user.password || '',
        name: user.name || '',
        role: user.role || 'staff'
      });
    } else {
      setFormData({
        username: '',
        password: '',
        name: '',
        role: 'staff'
      });
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-slide-up">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-[var(--color-spa-bg)]">
          <h2 className="text-2xl font-serif text-[var(--color-spa-olive)]">
            {user ? t('editUser') || 'Edit User' : t('addUser') || 'Add User'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('name') || 'Full Name'}</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                placeholder="Enter full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('username')}</label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={e => setFormData({...formData, username: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('password')}</label>
              <input
                type="password"
                required={!user}
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                placeholder={user ? "Leave blank to keep current password" : "Enter password"}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('role') || 'Role'}</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'staff'})}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    formData.role === 'staff' 
                      ? 'border-[var(--color-spa-olive)] bg-[var(--color-spa-sand)] text-[var(--color-spa-olive)]' 
                      : 'border-gray-100 hover:border-gray-200 text-gray-500'
                  }`}
                >
                  <User size={24} className="mb-2" />
                  <span className="font-medium">Staff</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'manager'})}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    formData.role === 'manager' || formData.role === 'admin'
                      ? 'border-[var(--color-spa-olive)] bg-[var(--color-spa-sand)] text-[var(--color-spa-olive)]' 
                      : 'border-gray-100 hover:border-gray-200 text-gray-500'
                  }`}
                >
                  <Shield size={24} className="mb-2" />
                  <span className="font-medium">Manager</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              {t('cancel')}
            </Button>
            <Button type="submit" className="flex-1">
              {t('save') || 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
