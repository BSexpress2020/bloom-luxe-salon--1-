import React, { useState } from 'react';
import { Calendar, Users, Settings, BarChart, PieChart, TrendingUp } from 'lucide-react';
import { format, isSameDay, subDays, startOfDay, endOfDay } from 'date-fns';
import { th, enUS } from 'date-fns/locale';
import { useLanguage } from '../contexts/LanguageContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from '../data/mockData';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';

type WidgetId = 'stats' | 'revenue_chart' | 'top_services' | 'upcoming_schedule' | 'staff_status';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function DashboardView({ services, staff, bookings }: { services: typeof MOCK_SERVICES, staff: typeof MOCK_STAFF, bookings: typeof MOCK_BOOKINGS }) {
  const { t, lang } = useLanguage();
  const [visibleWidgets, setVisibleWidgets] = useState<Record<WidgetId, boolean>>({
    stats: true,
    revenue_chart: true,
    top_services: true,
    upcoming_schedule: true,
    staff_status: true
  });
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  const toggleWidget = (id: WidgetId) => {
    setVisibleWidgets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const todayBookings = bookings.filter(b => isSameDay(b.date, new Date()));
  const revenueToday = todayBookings
    .filter(b => b.status === 'completed' || b.status === 'in-progress')
    .reduce((sum, b) => {
      const service = services.find(s => s.id === b.serviceId);
      return sum + (service?.price || 0);
    }, 0);

  // Calculate Weekly Revenue Data
  const weeklyRevenueData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayBookings = bookings.filter(b => isSameDay(b.date, date) && (b.status === 'completed' || b.status === 'in-progress'));
    const revenue = dayBookings.reduce((sum, b) => {
      const service = services.find(s => s.id === b.serviceId);
      return sum + (service?.price || 0);
    }, 0);
    return {
      name: format(date, 'EEE', { locale: lang === 'th' ? th : enUS }),
      revenue
    };
  });

  // Calculate Top Services Data
  const serviceCounts = bookings.reduce((acc, b) => {
    const service = services.find(s => s.id === b.serviceId);
    if (service) {
      acc[service.name] = (acc[service.name] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const topServicesData = Object.entries(serviceCounts)
    .map(([name, value]) => ({ name, value: value as number }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const hour = new Date().getHours();
  let greeting = t('goodMorning');
  if (hour >= 12 && hour < 17) greeting = t('goodAfternoon');
  else if (hour >= 17) greeting = t('goodEvening');

  return (
    <div className="space-y-8 relative">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif text-[var(--color-spa-olive)] mb-2 tracking-wide">{greeting}, Bloom</h1>
          <p className="text-gray-500">{t('whatsHappening')}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm text-gray-500 uppercase tracking-wider font-medium mb-1">
              {format(new Date(), 'EEEE, MMMM d', { locale: lang === 'th' ? th : enUS })}
            </p>
          </div>
          <Button variant="outline" onClick={() => setIsCustomizeOpen(!isCustomizeOpen)} className="gap-2">
            <Settings size={16} />
            Customize
          </Button>
        </div>
      </div>

      {/* Customization Panel */}
      {isCustomizeOpen && (
        <Card className="p-4 mb-6 bg-gray-50 border-dashed border-2 border-gray-200 animate-in slide-in-from-top-2">
          <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Settings size={16} />
            Dashboard Widgets
          </h3>
          <div className="flex flex-wrap gap-3">
            {[
              { id: 'stats', label: 'Key Stats', icon: TrendingUp },
              { id: 'revenue_chart', label: 'Revenue Chart', icon: BarChart },
              { id: 'top_services', label: 'Top Services', icon: PieChart },
              { id: 'upcoming_schedule', label: 'Upcoming Schedule', icon: Calendar },
              { id: 'staff_status', label: 'Staff Status', icon: Users },
            ].map(widget => (
              <button
                key={widget.id}
                onClick={() => toggleWidget(widget.id as WidgetId)}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all border",
                  visibleWidgets[widget.id as WidgetId]
                    ? "bg-white border-[var(--color-spa-olive)] text-[var(--color-spa-olive)] shadow-sm"
                    : "bg-gray-100 border-transparent text-gray-500 hover:bg-gray-200"
                )}
              >
                <widget.icon size={14} />
                {widget.label}
              </button>
            ))}
          </div>
        </Card>
      )}

      {visibleWidgets.stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
          <Card className="p-6 border-t-4 border-[var(--color-spa-olive)] hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">{t('todaysAppointments')}</h3>
              <div className="p-2 bg-[var(--color-spa-sand)] rounded-full text-[var(--color-spa-olive)]">
                <Calendar size={20} />
              </div>
            </div>
            <p className="text-4xl font-serif">{todayBookings.length}</p>
            <p className="text-sm text-gray-500 mt-2">
              <span className="text-green-600 font-medium">+2</span> {t('fromYesterday')}
            </p>
          </Card>
          
          <Card className="p-6 border-t-4 border-[var(--color-spa-brown)] hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">{t('estimatedRevenue')}</h3>
              <div className="p-2 bg-[var(--color-spa-sand)] rounded-full text-[var(--color-spa-olive)]">
                <span className="font-serif font-bold text-lg leading-none">฿</span>
              </div>
            </div>
            <p className="text-4xl font-serif">{revenueToday.toLocaleString()}</p>
            <p className="text-sm text-gray-500 mt-2">{t('basedOnCompleted')}</p>
          </Card>

          <Card className="p-6 border-t-4 border-[var(--color-spa-olive-light)] hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">{t('availableStaff')}</h3>
              <div className="p-2 bg-[var(--color-spa-sand)] rounded-full text-[var(--color-spa-olive)]">
                <Users size={20} />
              </div>
            </div>
            <p className="text-4xl font-serif">
              {staff.filter(s => s.status === 'available').length}
              <span className="text-xl text-gray-400"> / {staff.length}</span>
            </p>
            <p className="text-sm text-gray-500 mt-2">{t('currentlyOnShift')}</p>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {visibleWidgets.revenue_chart && (
            <Card className="p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <BarChart size={20} className="text-[var(--color-spa-olive)]" />
                  Weekly Revenue
                </h3>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={weeklyRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6B7280', fontSize: 12 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6B7280', fontSize: 12 }} 
                      tickFormatter={(value) => `฿${value}`}
                    />
                    <Tooltip 
                      cursor={{ fill: '#F3F4F6' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Bar dataKey="revenue" fill="var(--color-spa-olive)" radius={[4, 4, 0, 0]} barSize={40} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {visibleWidgets.upcoming_schedule && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif text-[var(--color-spa-olive)]">{t('upcomingSchedule')}</h2>
                <Button variant="ghost" size="sm">{t('viewAll')}</Button>
              </div>
              
              <Card>
                <div className="divide-y divide-gray-100">
                  {todayBookings.sort((a,b) => a.time.localeCompare(b.time)).map(booking => {
                    const service = services.find(s => s.id === booking.serviceId);
                    const staffMember = staff.find(s => s.id === booking.staffId);
                    
                    return (
                      <div key={booking.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
                        <div className="w-16 text-center">
                          <p className="font-medium text-[var(--color-spa-olive)]">{booking.time}</p>
                          <p className="text-xs text-gray-400">{service?.duration}{t('min')}</p>
                        </div>
                        
                        <div className="w-1 h-12 rounded-full bg-[var(--color-spa-sand)]"></div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-gray-900">{booking.customerName}</h4>
                            <Badge variant={booking.orderType === 'booking' ? 'info' : 'neutral'}>
                              {booking.orderType === 'booking' ? t('booking') : t('walkIn')}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 mt-0.5">{lang === 'th' ? service?.nameTh : service?.name} • {lang === 'th' ? staffMember?.nameTh : staffMember?.name}</p>
                        </div>
                        
                        <div>
                          {booking.status === 'completed' && <Badge variant="success">{t('completed')}</Badge>}
                          {booking.status === 'in-progress' && <Badge variant="warning">{t('inProgress')}</Badge>}
                          {booking.status === 'confirmed' && <Badge variant="default">{t('confirmed')}</Badge>}
                        </div>
                        
                        <Button variant="ghost" size="sm" className="w-8 h-8 p-0 rounded-full">
                          <Users size={16} />
                        </Button>
                      </div>
                    );
                  })}
                  {todayBookings.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      {t('noAppointments')}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {visibleWidgets.top_services && (
            <Card className="p-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <PieChart size={20} className="text-[var(--color-spa-olive)]" />
                  Top Services
                </h3>
              </div>
              <div className="h-[250px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={topServicesData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {topServicesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="mt-4 space-y-2">
                  {topServicesData.map((entry, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-gray-600 truncate max-w-[150px]">{entry.name}</span>
                      </div>
                      <span className="font-medium text-gray-900">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {visibleWidgets.staff_status && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif text-[var(--color-spa-olive)]">{t('staffStatus')}</h2>
              </div>
              
              <Card className="p-4">
                <div className="space-y-4">
                  {staff.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] font-serif font-medium">
                            {s.name.charAt(0)}
                          </div>
                          <div className={cn(
                            "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white",
                            {
                              'bg-green-500': s.status === 'available',
                              'bg-red-500': s.status === 'busy',
                              'bg-gray-400': s.status === 'off',
                            }
                          )}></div>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{lang === 'th' ? s.nameTh : s.name}</p>
                          <p className="text-xs text-gray-500 capitalize">{t(s.status as any)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
