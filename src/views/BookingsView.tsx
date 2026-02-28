import React, { useState } from 'react';
import { AlertTriangle, List, Calendar as CalendarIcon, Plus, Clock, CheckCircle, Sparkles, ArrowUp, ArrowDown, Search, Calendar, Phone, Droplets, Wind, Banknote, CreditCard, ArrowRightLeft, Users, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { th, enUS } from 'date-fns/locale';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { cn } from '../lib/utils';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from '../data/mockData';
import { NewBookingModal } from '../components/modals/NewBookingModal';
import { BookingDetailsModal } from '../components/modals/BookingDetailsModal';
import { BookingCalendar } from '../components/BookingCalendar';

export function BookingsView({ 
  services, 
  staff, 
  bookings, 
  onAddBooking, 
  onUpdateBookingStatus, 
  onUpdatePayment,
  onResetQueue 
}: { 
  services: typeof MOCK_SERVICES, 
  staff: typeof MOCK_STAFF, 
  bookings: typeof MOCK_BOOKINGS, 
  onAddBooking: (b: any | any[]) => void, 
  onUpdateBookingStatus: (id: string, status: string) => void, 
  onUpdatePayment: (id: string, paymentStatus: string, paymentMethod: string) => void,
  onResetQueue: (type: 'walkin' | 'booking') => void
}) {
  const { t, lang } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [activeStatusTab, setActiveStatusTab] = useState<'all' | 'waiting' | 'serving' | 'completed' | 'cancelled'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'time', direction: 'asc' | 'desc' }>({ key: 'time', direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBookings = bookings.filter(b => {
    // Status Filter
    if (activeStatusTab === 'waiting' && !(b.status === 'confirmed' || b.status === 'pending')) return false;
    if (activeStatusTab === 'serving' && b.status !== 'in-progress') return false;
    if (activeStatusTab === 'completed' && b.status !== 'completed') return false;
    if (activeStatusTab === 'cancelled' && b.status !== 'cancelled') return false;
    
    // Search Filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = b.customerName.toLowerCase().includes(term);
      const matchPhone = b.phone?.includes(term);
      if (!matchName && !matchPhone) return false;
    }

    return true;
  });

  const sortedBookings = [...filteredBookings].sort((a, b) => {
    if (sortConfig.key === 'date') {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) {
        return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
      }
      // Fallback to time if dates are equal
      return a.time.localeCompare(b.time);
    } else {
      // Time sort
      const timeCompare = a.time.localeCompare(b.time);
      if (timeCompare !== 0) {
        return sortConfig.direction === 'asc' ? timeCompare : -timeCompare;
      }
      // Fallback to date if times are equal
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    }
  });

  const handleSort = (key: 'date' | 'time') => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('appointments')}</h1>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Button 
            variant="outline" 
            onClick={() => onResetQueue('walkin')}
            className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 flex-1 md:flex-none justify-center"
          >
            <AlertTriangle size={16} className="mr-2" />
            <span className="hidden sm:inline">Clear Walk-ins</span>
            <span className="sm:hidden">Clear</span>
          </Button>
          <div className="bg-white rounded-lg p-1 border border-gray-200 flex shrink-0">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all",
                viewMode === 'list' 
                  ? "bg-[var(--color-spa-olive)] text-white shadow-sm" 
                  : "text-gray-500 hover:text-gray-900"
              )}
            >
              <List size={16} />
              <span className="hidden sm:inline">{t('list')}</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all",
                viewMode === 'calendar' 
                  ? "bg-[var(--color-spa-olive)] text-white shadow-sm" 
                  : "text-gray-500 hover:text-gray-900"
              )}
            >
              <CalendarIcon size={16} />
              <span className="hidden sm:inline">{t('calendar')}</span>
            </button>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="flex-1 md:flex-none justify-center">
            <Plus size={18} className="mr-2" />
            {t('newBooking')}
          </Button>
        </div>
      </div>

      <NewBookingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={onAddBooking}
        services={services}
        staff={staff}
      />

      <BookingDetailsModal
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        booking={selectedBooking}
        service={selectedBooking ? services.find(s => s.id === selectedBooking.serviceId) : null}
        staffMember={selectedBooking ? staff.find(s => s.id === selectedBooking.staffId) : null}
        onUpdateStatus={onUpdateBookingStatus}
        onUpdatePayment={onUpdatePayment}
      />

      {viewMode === 'calendar' ? (
        <BookingCalendar 
          bookings={bookings} 
          staff={staff} 
          services={services} 
          onAddBooking={onAddBooking}
          onBookingClick={setSelectedBooking}
        />
      ) : (
        <>
          <div className="flex flex-col md:flex-row gap-4 mb-4 justify-between items-end md:items-center">
            {/* Status Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
              {[
                { id: 'all', label: t('viewAll'), icon: List },
                { id: 'waiting', label: t('confirmed'), icon: Clock },
                { id: 'serving', label: t('inProgress'), icon: Sparkles },
                { id: 'completed', label: t('completed'), icon: CheckCircle },
                { id: 'cancelled', label: t('cancelled'), icon: XCircle },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveStatusTab(tab.id as any)}
                  className={cn(
                    "flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all whitespace-nowrap",
                    activeStatusTab === tab.id
                      ? "bg-white text-[var(--color-spa-olive)] shadow-sm"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                  )}
                >
                  <tab.icon size={14} />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2 w-full md:w-auto items-center">
              {/* Sort Controls */}
              <div className="flex bg-white rounded-xl border border-gray-200 p-1 shrink-0">
                 <button 
                    onClick={() => handleSort('date')}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors", 
                      sortConfig.key === 'date' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-50"
                    )}
                    title="Sort by Date"
                 >
                   Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? <ArrowUp size={12}/> : <ArrowDown size={12}/>)}
                 </button>
                 <div className="w-px bg-gray-200 my-1 mx-1"></div>
                 <button 
                    onClick={() => handleSort('time')}
                    className={cn("px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors", 
                      sortConfig.key === 'time' ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-50"
                    )}
                    title="Sort by Time"
                 >
                   Time {sortConfig.key === 'time' && (sortConfig.direction === 'asc' ? <ArrowUp size={12}/> : <ArrowDown size={12}/>)}
                 </button>
              </div>

              <div className="relative flex-1 md:flex-none">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder={t('searchCustomer')} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full md:w-64 pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {sortedBookings.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <div className="text-gray-400 mb-2">No bookings found in this status</div>
              </div>
            ) : (
              sortedBookings.map(booking => {
                const service = services.find(s => s.id === booking.serviceId);
                const staffMember = staff.find(s => s.id === booking.staffId);
                const isServing = booking.status === 'in-progress';
                const isCompleted = booking.status === 'completed';
                const isCancelled = booking.status === 'cancelled';

                return (
                  <Card 
                    key={booking.id} 
                    className={cn("p-4 md:p-5 border-l-4 cursor-pointer hover:shadow-md transition-all", {
                      'border-l-yellow-400 bg-yellow-50/30': isServing,
                      'border-l-gray-300 opacity-75': isCompleted,
                      'border-l-red-400 bg-red-50/30 opacity-60': isCancelled,
                      'border-l-[var(--color-spa-olive)]': !isServing && !isCompleted && !isCancelled
                    })}
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start mb-4 border-b border-gray-100 pb-4 gap-4">
                      <div className="flex items-start gap-3 w-full">
                        <div className="bg-white px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-base md:text-lg font-mono text-[var(--color-spa-olive)] font-bold border border-[var(--color-spa-sand)] shadow-sm shrink-0">
                          {booking.id}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-gray-900 font-bold text-base md:text-lg flex flex-wrap items-center gap-2">
                            <span className="truncate">{booking.customerName}</span>
                            <span className="font-normal text-xs text-gray-500 whitespace-nowrap">({booking.gender})</span>
                            <Badge variant={booking.orderType === 'booking' ? 'info' : 'neutral'} className="shrink-0">
                              {booking.orderType === 'booking' ? t('booking') : t('walkIn')}
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500 font-medium mt-1 flex flex-wrap items-center gap-3">
                            <span className="flex items-center gap-1 whitespace-nowrap"><Calendar size={12}/> {format(booking.date, 'MMM d', { locale: lang === 'th' ? th : enUS })}</span>
                            <span className="flex items-center gap-1 whitespace-nowrap"><Clock size={12}/> {booking.time}</span>
                            <span className="flex items-center gap-1 whitespace-nowrap"><Phone size={12}/> {booking.phone}</span>
                          </div>
                        </div>
                      </div>
                      <div className="self-end md:self-start mt-2 md:mt-0">
                        {booking.status === 'completed' && <Badge variant="success">{t('completed')}</Badge>}
                        {booking.status === 'in-progress' && <Badge variant="warning">{t('inProgress')}</Badge>}
                        {booking.status === 'confirmed' && <Badge variant="default">{t('confirmed')}</Badge>}
                        {booking.status === 'cancelled' && <Badge variant="danger">{t('cancelled')}</Badge>}
                      </div>
                    </div>

                    {/* Preferences Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-6 text-sm text-gray-600 bg-[var(--color-spa-bg)] p-3 md:p-4 rounded-xl border border-[var(--color-spa-sand)]/50">
                      <div className="col-span-1 sm:col-span-2 md:col-span-3 mb-1 font-medium text-[var(--color-spa-olive)] flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1"><Sparkles size={14} /> {lang === 'th' ? service?.nameTh : service?.name} ({service?.duration} {t('min')})</span>
                        <span className="hidden sm:inline text-gray-400 mx-2">|</span>
                        <span className="flex items-center gap-1"><Users size={14} /> {t('therapist')}: {lang === 'th' ? staffMember?.nameTh : staffMember?.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Droplets size={14} className="text-blue-400 shrink-0" />
                        <span className="text-gray-500">{t('waterTemp')}:</span> 
                        <span className="font-medium text-gray-900">{booking.preferences.waterTemp}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Droplets size={14} className="text-amber-500 shrink-0" />
                        <span className="text-gray-500">{t('oil')}:</span> 
                        <span className="font-medium text-gray-900">{booking.preferences.oil}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wind size={14} className="text-pink-400 shrink-0" />
                        <span className="text-gray-500">{t('shampoo')}:</span> 
                        <span className="font-medium text-gray-900">{booking.preferences.shampoo}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 shrink-0">💆 {t('massagePressure')}:</span> 
                        <span className="font-medium text-gray-900">{booking.preferences.massagePressure}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 shrink-0">💆‍♀️ {t('headPressure')}:</span> 
                        <span className="font-medium text-gray-900">{booking.preferences.headPressure}</span>
                      </div>
                      
                      {booking.preferences.caution && (
                        <div className="col-span-1 sm:col-span-2 md:col-span-3 mt-2 pt-2 border-t border-[var(--color-spa-sand)] flex items-start gap-2 text-red-600">
                          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                          <span className="font-medium">{t('caution')}: {booking.preferences.caution}</span>
                        </div>
                      )}
                    </div>

                    {/* Payment Status Section */}
                    <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">{t('paymentStatus')}:</span>
                          <Badge variant={booking.paymentStatus === 'paid' ? 'success' : booking.paymentStatus === 'overdue' ? 'danger' : 'warning'}>
                            {booking.paymentStatus === 'paid' ? t('paid') : booking.paymentStatus === 'overdue' ? t('overdue') : t('pending')}
                          </Badge>
                        </div>
                        {booking.paymentStatus === 'paid' && booking.paymentMethod && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span className="text-gray-400 hidden sm:inline">|</span>
                            {booking.paymentMethod === 'cash' && <Banknote size={14} />}
                            {booking.paymentMethod === 'credit_card' && <CreditCard size={14} />}
                            {booking.paymentMethod === 'transfer' && <ArrowRightLeft size={14} />}
                            <span>{booking.paymentMethod === 'cash' ? t('cash') : booking.paymentMethod === 'credit_card' ? t('creditCard') : t('transfer')}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end gap-2 w-full sm:w-auto">
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }} className="flex-1 sm:flex-none">{t('viewDetails')}</Button>
                        {!isCompleted && !isCancelled && <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()} className="flex-1 sm:flex-none">{isServing ? t('completed') : t('inProgress')}</Button>}
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
