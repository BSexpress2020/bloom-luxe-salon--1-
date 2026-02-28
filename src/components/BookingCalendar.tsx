import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, isSameDay, addDays } from 'date-fns';
import { th, enUS } from 'date-fns/locale';
import { useLanguage } from '../contexts/LanguageContext';
import { Card } from './ui/Card';
import { cn } from '../lib/utils';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from '../data/mockData';

export function BookingCalendar({ 
  bookings, 
  staff, 
  services,
  onAddBooking,
  onBookingClick
}: { 
  bookings: typeof MOCK_BOOKINGS; 
  staff: typeof MOCK_STAFF; 
  services: typeof MOCK_SERVICES;
  onAddBooking: (b: any | any[]) => void;
  onBookingClick: (b: any) => void;
}) {
  const { t, lang } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());

  const timeSlots = Array.from({ length: 11 }, (_, i) => i + 10); // 10:00 to 20:00

  const getBookingStyle = (booking: any) => {
    const [hours, minutes] = booking.time.split(':').map(Number);
    const startMinutes = (hours - 10) * 60 + minutes;
    const service = services.find(s => s.id === booking.serviceId);
    const duration = service?.duration || 60;
    
    return {
      top: `${(startMinutes / 60) * 100}px`,
      height: `${(duration / 60) * 100}px`,
    };
  };

  const dayBookings = bookings.filter(b => isSameDay(b.date, currentDate));

  return (
    <Card className="overflow-hidden flex flex-col h-[600px]">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <CalendarIcon size={20} className="text-[var(--color-spa-olive)]" />
            {format(currentDate, 'EEEE, MMMM d, yyyy', { locale: lang === 'th' ? th : enUS })}
          </h2>
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button 
              onClick={() => setCurrentDate(d => addDays(d, -1))}
              className="p-1 hover:bg-white rounded-md transition-all text-gray-600"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-xs font-medium hover:bg-white rounded-md transition-all text-gray-600"
            >
              {t('today')}
            </button>
            <button 
              onClick={() => setCurrentDate(d => addDays(d, 1))}
              className="p-1 hover:bg-white rounded-md transition-all text-gray-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto relative">
        <div className="flex min-w-[800px]">
          {/* Time Column */}
          <div className="w-20 flex-shrink-0 bg-gray-50 border-r border-gray-100 sticky left-0 z-10">
            <div className="h-12 border-b border-gray-100 bg-gray-50 sticky top-0 z-20"></div>
            {timeSlots.map(hour => (
              <div key={hour} className="h-[100px] border-b border-gray-100 text-xs text-gray-400 text-center pt-2 relative">
                {hour}:00
                <div className="absolute top-0 right-0 w-2 h-[1px] bg-gray-200"></div>
              </div>
            ))}
          </div>

          {/* Staff Columns */}
          <div className="flex-1 flex">
            {staff.map(s => (
              <div key={s.id} className="flex-1 min-w-[150px] border-r border-gray-100 relative">
                {/* Header */}
                <div className="h-12 border-b border-gray-100 bg-white sticky top-0 z-10 flex items-center justify-center gap-2 px-2">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] text-xs font-serif">
                    {(lang === 'th' ? s.nameTh : s.name).charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-gray-900 truncate">
                    {lang === 'th' ? s.nameTh : s.name}
                  </span>
                </div>

                {/* Grid Lines */}
                {timeSlots.map(hour => (
                  <div key={hour} className="h-[100px] border-b border-gray-50"></div>
                ))}

                {/* Bookings */}
                {dayBookings
                  .filter(b => b.staffId === s.id)
                  .map(booking => {
                    const service = services.find(srv => srv.id === booking.serviceId);
                    return (
                      <div
                        key={booking.id}
                        className={cn(
                          "absolute left-1 right-1 rounded-lg p-2 text-xs border-l-4 shadow-sm overflow-hidden cursor-pointer hover:brightness-95 transition-all z-0",
                          {
                            'bg-blue-50 border-l-blue-400 text-blue-900': booking.orderType === 'booking' && booking.status !== 'cancelled',
                            'bg-gray-50 border-l-gray-400 text-gray-900': booking.orderType === 'walkin' && booking.status !== 'cancelled',
                            'opacity-60': booking.status === 'completed',
                            'ring-2 ring-yellow-400': booking.status === 'in-progress',
                            'bg-red-50 border-l-red-400 text-red-900 opacity-50 line-through': booking.status === 'cancelled'
                          }
                        )}
                        style={getBookingStyle(booking)}
                        title={`${booking.time} - ${booking.customerName}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookingClick(booking);
                        }}
                      >
                        <div className="font-medium truncate">{booking.time} {booking.customerName}</div>
                        <div className="truncate opacity-75">{lang === 'th' ? service?.nameTh : service?.name}</div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
