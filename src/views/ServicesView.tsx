import React, { useState } from 'react';
import { Plus, Search, MoreVertical, Trash2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { MOCK_SERVICES } from '../data/mockData';
import { NewServiceModal } from '../components/modals/NewServiceModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function ServicesView({ services, onAddService, onDeleteService }: { services: typeof MOCK_SERVICES, onAddService: (s: any) => void, onDeleteService?: (id: string) => void }) {
  const { t, lang } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nameTh.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('services')}</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={18} className="mr-2" />
          {t('newService')}
        </Button>
      </div>

      <NewServiceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={onAddService}
      />

      <ConfirmDialog
        isOpen={!!serviceToDelete}
        onClose={() => setServiceToDelete(null)}
        onConfirm={() => {
          if (serviceToDelete && onDeleteService) {
            onDeleteService(serviceToDelete);
          }
          setServiceToDelete(null);
        }}
        title={t('confirmDeleteServiceTitle') || 'Delete Service'}
        message={t('confirmDeleteServiceMessage') || 'Are you sure you want to delete this service?'}
        confirmText={t('confirm') || 'Confirm'}
        cancelText={t('cancel') || 'Cancel'}
        type="danger"
      />

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder={t('searchService')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map(service => (
          <Card key={service.id} className="p-6 hover:shadow-md transition-shadow group relative">
            {onDeleteService && (
              <button 
                onClick={() => setServiceToDelete(service.id)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                title="Delete Service"
              >
                <Trash2 size={16} />
              </button>
            )}
            <div className="flex justify-between items-start mb-4">
              <div className="px-3 py-1 rounded-lg bg-[var(--color-spa-sand)] text-[var(--color-spa-olive)] text-xs font-medium uppercase tracking-wider">
                {service.category}
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">{lang === 'th' ? service.nameTh : service.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{service.duration} {t('min')}</p>
            <div className="flex items-end justify-between border-t border-gray-100 pt-4">
              <span className="text-2xl font-serif text-[var(--color-spa-olive)]">฿{service.price}</span>
              <Button variant="ghost" size="sm">{t('edit')}</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
