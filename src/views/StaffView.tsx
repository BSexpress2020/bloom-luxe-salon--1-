import React, { useState } from 'react';
import { Plus, Search, MoreVertical, Trash2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';
import { MOCK_STAFF } from '../data/mockData';
import { NewStaffModal } from '../components/modals/NewStaffModal';

export function StaffView({ staff, onAddStaff, onUpdateStatus, onDeleteStaff }: { staff: typeof MOCK_STAFF, onAddStaff: (s: any) => void, onUpdateStatus: (id: string, status: string) => void, onDeleteStaff: (id: string) => void }) {
  const { t, lang } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nameTh.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('staff')}</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2" />
          {t('newStaff')}
        </Button>
      </div>

      <NewStaffModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={onAddStaff}
      />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder={t('searchStaff')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map(s => (
          <Card key={s.id} className="p-6 hover:shadow-md transition-shadow group relative">
            <button 
              onClick={() => onDeleteStaff(s.id)}
              className="absolute top-4 right-4 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 size={16} />
            </button>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] text-2xl font-serif">
                {(lang === 'th' ? s.nameTh : s.name).charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">{lang === 'th' ? s.nameTh : s.name}</h3>
                <p className="text-sm text-gray-500">{s.skills.join(', ')}</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {['available', 'busy', 'off'].map((status) => (
                <button
                  key={status}
                  onClick={() => onUpdateStatus(s.id, status)}
                  className={cn(
                    "flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors border",
                    s.status === status
                      ? {
                          'bg-green-50 border-green-200 text-green-700': status === 'available',
                          'bg-yellow-50 border-yellow-200 text-yellow-700': status === 'busy',
                          'bg-gray-50 border-gray-200 text-gray-700': status === 'off',
                        }
                      : "bg-white border-transparent text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  )}
                >
                  {t(status as any)}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
