import React from 'react';
import { LogOut } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../ui/Button';

export function LogoutModal({ isOpen, onClose, onConfirm }: { isOpen: boolean; onClose: () => void; onConfirm: () => void }) {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 mx-auto mb-4">
          <LogOut size={24} />
        </div>
        <h3 className="text-lg font-serif font-medium text-gray-900 mb-2">{t('confirmLogoutTitle')}</h3>
        <p className="text-sm text-gray-500 mb-6">{t('confirmLogoutMessage')}</p>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose}>{t('cancel')}</Button>
          <Button variant="primary" className="flex-1 bg-red-600 hover:bg-red-700 focus:ring-red-600" onClick={onConfirm}>{t('confirm')}</Button>
        </div>
      </div>
    </div>
  );
}
