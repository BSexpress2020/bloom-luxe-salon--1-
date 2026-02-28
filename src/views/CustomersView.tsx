import React, { useState } from 'react';
import { Plus, Search, MoreVertical, Edit, Trash2, Calendar, DollarSign, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from '../data/mockData';
import { CustomerModal } from '../components/modals/CustomerModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function CustomersView({ 
  customers, 
  services, 
  staff, 
  bookings,
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer
}: { 
  customers: any[]; 
  services: typeof MOCK_SERVICES; 
  staff: typeof MOCK_STAFF;
  bookings: typeof MOCK_BOOKINGS;
  onAddCustomer: (c: any) => void;
  onEditCustomer: (c: any) => void;
  onDeleteCustomer: (id: string) => void;
}) {
  const { t, lang } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);

  const filteredCustomers = customers?.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  ) || [];

  const handleSave = (customer: any) => {
    if (editingCustomer) {
      onEditCustomer(customer);
    } else {
      onAddCustomer(customer);
    }
    setIsModalOpen(false);
    setEditingCustomer(null);
  };

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleAddNew = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('customers')}</h1>
        <Button onClick={handleAddNew}>
          <Plus size={18} className="mr-2" />
          Add Customer
        </Button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder={t('searchCustomer')} 
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map(customer => {
          const preferredTherapist = staff.find(s => s.id === customer.preferredTherapistId);
          const favoriteService = services.find(s => s.id === customer.favoriteServiceId);
          
          // Filter bookings for this customer
          const customerBookings = bookings
            .filter(b => b.customerName === customer.name)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

          const completedBookings = customerBookings.filter(b => b.status === 'completed');
          const lastVisit = completedBookings.length > 0 ? new Date(completedBookings[0].date) : null;
          
          // Calculate total spend
          const totalSpend = completedBookings.reduce((sum, booking) => {
            const service = services.find(s => s.id === booking.serviceId);
            return sum + (service?.price || 0);
          }, 0);

          return (
            <Card key={customer.id} className="p-6 relative hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] font-serif text-xl font-bold">
                    {customer.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 text-lg">{customer.name}</h3>
                    <p className="text-sm text-gray-500">{customer.phone}</p>
                  </div>
                </div>
                <div className="relative">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-8 h-8 p-0 rounded-full hover:bg-gray-100"
                    onClick={() => setOpenMenuId(openMenuId === customer.id ? null : customer.id)}
                  >
                    <MoreVertical size={16} className="text-gray-500" />
                  </Button>
                  
                  {openMenuId === customer.id && (
                    <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                      <div className="p-1">
                        <button 
                          onClick={() => handleEdit(customer)}
                          className="w-full text-left px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                        <button 
                          onClick={() => { setCustomerToDelete(customer.id); setOpenMenuId(null); }}
                          className="w-full text-left px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 gap-4 mb-4 py-3 border-y border-gray-50">
                <div className="text-center border-r border-gray-50">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Last Visit</p>
                  <p className="font-medium text-gray-900 text-sm">
                    {lastVisit ? lastVisit.toLocaleDateString() : '-'}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total Spend</p>
                  <p className="font-medium text-[var(--color-spa-olive)] text-sm">
                    ฿{totalSpend.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-6">
                {customer.email && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 w-4">✉️</span>
                    <span className="truncate">{customer.email}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 w-4">📍</span>
                    <span className="truncate">{customer.address}</span>
                  </div>
                )}
                {preferredTherapist && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 w-4">💆‍♀️</span>
                    <span className="text-gray-500">Prefers:</span>
                    <span className="font-medium text-[var(--color-spa-olive)]">{lang === 'th' ? preferredTherapist.nameTh : preferredTherapist.name}</span>
                  </div>
                )}
                {customer.allergies && (
                  <div className="flex items-start gap-2 text-red-600 bg-red-50 p-2 rounded-lg">
                    <span className="w-4 mt-0.5">⚠️</span>
                    <div>
                      <span className="font-medium text-xs uppercase tracking-wide block mb-0.5">Allergies / Medical</span>
                      <span className="text-sm">{customer.allergies}</span>
                    </div>
                  </div>
                )}
                {customer.specialRequests && (
                  <div className="flex items-start gap-2 text-blue-700 bg-blue-50 p-2 rounded-lg">
                    <span className="w-4 mt-0.5">✨</span>
                    <div>
                      <span className="font-medium text-xs uppercase tracking-wide block mb-0.5">Special Requests</span>
                      <span className="text-sm">{customer.specialRequests}</span>
                    </div>
                  </div>
                )}
                {customer.notes && (
                  <div className="flex items-start gap-2 text-gray-600 bg-gray-50 p-2 rounded-lg">
                    <span className="w-4 mt-0.5">📝</span>
                    <div>
                      <span className="font-medium text-xs uppercase tracking-wide block mb-0.5">Notes</span>
                      <span className="text-sm italic">{customer.notes}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Booking History Section */}
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock size={12} />
                  Recent History
                </h4>
                {customerBookings.length > 0 ? (
                  <div className="space-y-2">
                    {(expandedCustomerId === customer.id ? customerBookings : customerBookings.slice(0, 3)).map(booking => {
                      const service = services.find(s => s.id === booking.serviceId);
                      const staffMember = staff.find(s => s.id === booking.staffId);
                      
                      return (
                        <div key={booking.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-900 truncate max-w-[120px]">
                              {lang === 'th' ? service?.nameTh : service?.name}
                            </span>
                            <div className="flex items-center gap-1 text-gray-500">
                              <span>{new Date(booking.date).toLocaleDateString()}</span>
                              {staffMember && (
                                <>
                                  <span>•</span>
                                  <span>{lang === 'th' ? staffMember.nameTh : staffMember.name}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide",
                            {
                              'bg-green-100 text-green-700': booking.status === 'completed',
                              'bg-yellow-100 text-yellow-700': booking.status === 'in-progress',
                              'bg-blue-100 text-blue-700': booking.status === 'confirmed' || booking.status === 'pending',
                              'bg-red-100 text-red-700': booking.status === 'cancelled'
                            }
                          )}>
                            {booking.status}
                          </span>
                        </div>
                      );
                    })}
                    {customerBookings.length > 3 && (
                      <button 
                        onClick={() => setExpandedCustomerId(expandedCustomerId === customer.id ? null : customer.id)}
                        className="w-full text-center text-xs text-gray-400 hover:text-[var(--color-spa-olive)] mt-2 transition-colors"
                      >
                        {expandedCustomerId === customer.id ? 'Show less' : `View all ${customerBookings.length} bookings`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p className="text-xs text-gray-400">No booking history</p>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <CustomerModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(null);
        }}
        onSave={handleSave}
        services={services}
        staff={staff}
        initialData={editingCustomer}
      />

      <ConfirmDialog
        isOpen={!!customerToDelete}
        onClose={() => setCustomerToDelete(null)}
        onConfirm={() => {
          if (customerToDelete) {
            onDeleteCustomer(customerToDelete);
          }
        }}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? All their history and preferences will be removed. This action cannot be undone."
        confirmText="Delete Customer"
        type="danger"
      />
    </div>
  );
}
