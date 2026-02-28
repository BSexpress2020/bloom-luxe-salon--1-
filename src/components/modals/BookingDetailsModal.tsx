import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Clock, Calendar, CreditCard, User, Phone, Mail, Sparkles, Users, Droplets, Wind, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { th, enUS } from 'date-fns/locale';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

export function BookingDetailsModal({
  isOpen,
  onClose,
  booking,
  service,
  staffMember,
  onUpdateStatus,
  onUpdatePayment
}: {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
  service: any;
  staffMember: any;
  onUpdateStatus: (id: string, status: string) => void;
  onUpdatePayment: (id: string, paymentStatus: string, paymentMethod: string) => void;
}) {
  const { t, lang } = useLanguage();
  const [paymentStatus, setPaymentStatus] = useState(booking?.paymentStatus || 'pending');
  const [paymentMethod, setPaymentMethod] = useState(booking?.paymentMethod || 'cash');

  useEffect(() => {
    if (booking) {
      setPaymentStatus(booking.paymentStatus || 'pending');
      setPaymentMethod(booking.paymentMethod || 'cash');
    }
  }, [booking]);

  if (!isOpen || !booking) return null;

  const handleStatusUpdate = (newStatus: string) => {
    onUpdateStatus(booking.id, newStatus);
    onClose();
  };

  const handlePaymentUpdate = () => {
    onUpdatePayment(booking.id, paymentStatus, paymentMethod);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-serif text-[var(--color-spa-olive)] flex items-center gap-3">
              Booking Details
              <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-600 text-sm font-mono font-bold">
                {booking.id}
              </span>
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Status Banner */}
          <div className={cn("p-4 rounded-xl flex items-center justify-between border", {
            'bg-green-50 border-green-200 text-green-800': booking.status === 'completed',
            'bg-yellow-50 border-yellow-200 text-yellow-800': booking.status === 'in-progress',
            'bg-blue-50 border-blue-200 text-blue-800': booking.status === 'confirmed',
            'bg-gray-50 border-gray-200 text-gray-800': booking.status === 'pending' || booking.status === 'cancelled',
          })}>
            <div className="flex items-center gap-3">
              {booking.status === 'completed' && <CheckCircle className="w-6 h-6" />}
              {booking.status === 'in-progress' && <Clock className="w-6 h-6" />}
              {booking.status === 'confirmed' && <Calendar className="w-6 h-6" />}
              <div>
                <div className="font-bold text-lg capitalize">{booking.status.replace('-', ' ')}</div>
                <div className="text-sm opacity-80">
                  {booking.orderType === 'booking' ? 'Advance Booking' : 'Walk-in Customer'}
                </div>
              </div>
            </div>
            
            {/* Payment Status Display (Read-only in banner, editable below) */}
            <div className="text-right">
              <div className="text-sm opacity-70">Payment Status</div>
              <div className={cn("font-bold capitalize", {
                'text-green-600': booking.paymentStatus === 'paid',
                'text-yellow-600': booking.paymentStatus === 'pending',
                'text-red-600': booking.paymentStatus === 'overdue'
              })}>
                {booking.paymentStatus}
              </div>
            </div>
          </div>

          {/* Payment Controls */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2 flex items-center gap-2">
              <CreditCard size={16} /> Payment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Status</label>
                <select 
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Method</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                >
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end">
               <button 
                 onClick={handlePaymentUpdate}
                 disabled={paymentStatus === booking.paymentStatus && paymentMethod === booking.paymentMethod}
                 className="text-xs bg-[var(--color-spa-olive)] text-white px-3 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#4A3B32] transition-colors"
               >
                 Update Payment
               </button>
            </div>
          </div>

          {/* Customer & Service Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Customer Info</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)]">
                    <User size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">{booking.customerName}</div>
                    <div className="text-gray-500 text-sm">{booking.gender}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 pl-2">
                  <Phone size={16} className="text-gray-400" />
                  <span>{booking.phone || '-'}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 pl-2">
                  <Mail size={16} className="text-gray-400" />
                  <span>{booking.email || '-'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Service Info</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)]">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">{lang === 'th' ? service?.nameTh : service?.name}</div>
                    <div className="text-gray-500 text-sm">{service?.duration} {t('min')} • ฿{service?.price}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 pl-2">
                  <Calendar size={16} className="text-gray-400" />
                  <span>{format(new Date(booking.date), 'EEEE, d MMMM yyyy', { locale: lang === 'th' ? th : enUS })}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 pl-2">
                  <Clock size={16} className="text-gray-400" />
                  <span>{booking.time} - {booking.endTime || '...'}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 pl-2">
                  <Users size={16} className="text-gray-400" />
                  <span>Therapist: <span className="font-medium text-[var(--color-spa-olive)]">{lang === 'th' ? staffMember?.nameTh : staffMember?.name}</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences Grid */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b pb-2">Preferences</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Water Temp</div>
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  <Droplets size={14} className="text-blue-400" />
                  {booking.preferences.waterTemp}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Massage Oil</div>
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  <Droplets size={14} className="text-amber-500" />
                  {booking.preferences.oil}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Shampoo</div>
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  <Wind size={14} className="text-pink-400" />
                  {booking.preferences.shampoo}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Massage Pressure</div>
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  💆 {booking.preferences.massagePressure}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div className="text-xs text-gray-500 mb-1">Head Pressure</div>
                <div className="font-medium text-gray-900 flex items-center gap-2">
                  💆‍♀️ {booking.preferences.headPressure}
                </div>
              </div>
            </div>
            
            {booking.preferences.caution && (
              <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 flex items-start gap-3">
                <AlertTriangle className="shrink-0 mt-0.5" size={20} />
                <div>
                  <div className="font-bold text-sm uppercase tracking-wide mb-1">Special Caution</div>
                  <p>{booking.preferences.caution}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-between gap-3 rounded-b-2xl">
          <Button variant="ghost" onClick={onClose}>Close</Button>
          
          <div className="flex gap-2">
             {booking.status === 'confirmed' && (
               <Button 
                 variant="primary" 
                 className="bg-yellow-500 hover:bg-yellow-600 text-white border-none"
                 onClick={() => handleStatusUpdate('in-progress')}
               >
                 <Sparkles size={16} className="mr-2" />
                 Start Service
               </Button>
             )}
             
             {booking.status === 'in-progress' && (
               <Button 
                 variant="primary" 
                 className="bg-green-600 hover:bg-green-700 text-white border-none"
                 onClick={() => handleStatusUpdate('completed')}
               >
                 <CheckCircle size={16} className="mr-2" />
                 Complete Service
               </Button>
             )}

             {booking.status === 'completed' && (
               <Button variant="outline" disabled>
                 <CheckCircle size={16} className="mr-2" />
                 Completed
               </Button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
