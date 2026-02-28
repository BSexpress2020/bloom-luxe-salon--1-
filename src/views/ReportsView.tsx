import React, { useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card } from '../components/ui/Card';
import { format, subDays, isSameDay, startOfDay, endOfDay, eachDayOfInterval, parseISO } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { Calendar as CalendarIcon } from 'lucide-react';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from '../data/mockData';

const COLORS = ['#8C7462', '#D4C4B7', '#4A3B32', '#A39182', '#E8DFD3', '#5A4A3D'];

export function ReportsView({ 
  services, 
  staff, 
  bookings, 
  customers 
}: { 
  services: typeof MOCK_SERVICES, 
  staff: typeof MOCK_STAFF, 
  bookings: typeof MOCK_BOOKINGS,
  customers: any[]
}) {
  const { t, lang } = useLanguage();
  const [dateRange, setDateRange] = useState<'custom' | '7days' | '30days' | 'all'>('7days');
  const [customStartDate, setCustomStartDate] = useState<string>(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [customEndDate, setCustomEndDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

  const [revenueDateRange, setRevenueDateRange] = useState<'7days' | '30days' | 'all'>('7days');
  const [staffDateRange, setStaffDateRange] = useState<'7days' | '30days' | 'all'>('30days');

  // Filter bookings based on date range
  const filteredBookings = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0); // Beginning of time
    let endDate = now;

    if (dateRange === '7days') startDate = subDays(now, 7);
    else if (dateRange === '30days') startDate = subDays(now, 30);
    else if (dateRange === 'custom') {
      startDate = startOfDay(parseISO(customStartDate));
      endDate = endOfDay(parseISO(customEndDate));
    }

    return bookings.filter(b => new Date(b.date) >= startOfDay(startDate) && new Date(b.date) <= endOfDay(endDate));
  }, [bookings, dateRange, customStartDate, customEndDate]);

  // Daily Revenue (Line Chart)
  const dailyRevenue = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0);
    let endDate = now;

    if (revenueDateRange === '7days') startDate = subDays(now, 6);
    else if (revenueDateRange === '30days') startDate = subDays(now, 29);

    const revenueBookings = bookings.filter(b => new Date(b.date) >= startOfDay(startDate) && new Date(b.date) <= endOfDay(endDate));
    
    if (revenueBookings.length === 0) return [];

    if (revenueDateRange === 'all') {
      startDate = new Date(Math.min(...revenueBookings.map(b => new Date(b.date).getTime())));
    }

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    
    return days.map(day => {
      const dayBookings = revenueBookings.filter(b => isSameDay(new Date(b.date), day) && (b.status === 'completed' || b.status === 'paid' || b.paymentStatus === 'paid'));
      const revenue = dayBookings.reduce((sum, b) => {
        const service = services.find(s => s.id === b.serviceId);
        return sum + (service?.price || 0);
      }, 0);
      return {
        date: format(day, 'MMM dd'),
        revenue
      };
    });
  }, [bookings, services, revenueDateRange]);

  // Popular Services (Pie Chart)
  const popularServices = useMemo(() => {
    const serviceCounts: Record<string, number> = {};
    filteredBookings.forEach(b => {
      serviceCounts[b.serviceId] = (serviceCounts[b.serviceId] || 0) + 1;
    });

    return Object.entries(serviceCounts)
      .map(([serviceId, count]) => {
        const service = services.find(s => s.id === serviceId);
        return {
          name: service ? (lang === 'th' ? service.nameTh : service.name) : 'Unknown',
          value: count
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Top 5
  }, [filteredBookings, services, lang]);

  // Staff Performance (Bar Chart)
  const staffPerformance = useMemo(() => {
    const now = new Date();
    let startDate = new Date(0);
    let endDate = now;

    if (staffDateRange === '7days') startDate = subDays(now, 7);
    else if (staffDateRange === '30days') startDate = subDays(now, 30);

    const staffBookings = bookings.filter(b => new Date(b.date) >= startOfDay(startDate) && new Date(b.date) <= endOfDay(endDate));

    const staffStats: Record<string, { bookings: number, revenue: number }> = {};
    
    staffBookings.forEach(b => {
      if (b.status === 'completed' || b.status === 'paid' || b.paymentStatus === 'paid') {
        if (!staffStats[b.staffId]) {
          staffStats[b.staffId] = { bookings: 0, revenue: 0 };
        }
        staffStats[b.staffId].bookings += 1;
        const service = services.find(s => s.id === b.serviceId);
        staffStats[b.staffId].revenue += (service?.price || 0);
      }
    });

    return Object.entries(staffStats).map(([staffId, stats]) => {
      const staffMember = staff.find(s => s.id === staffId);
      return {
        name: staffMember ? (lang === 'th' ? staffMember.nameTh : staffMember.name) : 'Unknown',
        bookings: stats.bookings,
        revenue: stats.revenue
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [bookings, services, staff, lang, staffDateRange]);

  const totalRevenue = dailyRevenue.reduce((sum, day) => sum + day.revenue, 0);
  const totalBookings = filteredBookings.length;
  const completedBookings = filteredBookings.filter(b => b.status === 'completed' || b.paymentStatus === 'paid').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('reports')}</h1>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
          <select 
            className="px-3 py-2 rounded-lg border-none focus:ring-0 bg-transparent text-gray-700 font-medium cursor-pointer"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
          >
            <option value="7days">{lang === 'th' ? '7 วันที่ผ่านมา' : 'Last 7 Days'}</option>
            <option value="30days">{lang === 'th' ? '30 วันที่ผ่านมา' : 'Last 30 Days'}</option>
            <option value="all">{lang === 'th' ? 'ทั้งหมด' : 'All Time'}</option>
            <option value="custom">{lang === 'th' ? 'กำหนดเอง' : 'Custom Range'}</option>
          </select>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-2 px-2 border-l border-gray-200">
              <div className="relative">
                <input 
                  type="date" 
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                />
                <CalendarIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              <span className="text-gray-400">-</span>
              <div className="relative">
                <input 
                  type="date" 
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                />
                <CalendarIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-[#8C7462] to-[#705C4D] text-white">
          <h3 className="text-white/80 text-sm font-medium mb-2">{lang === 'th' ? 'รายได้รวม' : 'Total Revenue'}</h3>
          <p className="text-3xl font-bold font-serif">฿{totalRevenue.toLocaleString()}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-gray-500 text-sm font-medium mb-2">{lang === 'th' ? 'การจองทั้งหมด' : 'Total Bookings'}</h3>
          <p className="text-3xl font-bold font-serif text-[var(--color-spa-olive)]">{totalBookings}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-gray-500 text-sm font-medium mb-2">{lang === 'th' ? 'บริการที่เสร็จสิ้น' : 'Completed Services'}</h3>
          <p className="text-3xl font-bold font-serif text-[var(--color-spa-olive)]">{completedBookings}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">{lang === 'th' ? 'แนวโน้มรายได้' : 'Revenue Trend'}</h3>
            <select 
              className="px-2 py-1 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] bg-white text-gray-600"
              value={revenueDateRange}
              onChange={(e) => setRevenueDateRange(e.target.value as any)}
            >
              <option value="7days">{lang === 'th' ? '7 วัน' : '7 Days'}</option>
              <option value="30days">{lang === 'th' ? '30 วัน' : '30 Days'}</option>
              <option value="all">{lang === 'th' ? 'ทั้งหมด' : 'All'}</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dx={-10} tickFormatter={(value) => `฿${value}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`฿${value.toLocaleString()}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#8C7462" strokeWidth={3} dot={{ r: 4, fill: '#8C7462', strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Popular Services */}
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">{lang === 'th' ? 'บริการยอดนิยม' : 'Popular Services'}</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={popularServices}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {popularServices.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Staff Performance */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">{lang === 'th' ? 'ผลงานพนักงาน (รายได้)' : 'Staff Performance (Revenue)'}</h3>
            <select 
              className="px-2 py-1 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] bg-white text-gray-600"
              value={staffDateRange}
              onChange={(e) => setStaffDateRange(e.target.value as any)}
            >
              <option value="7days">{lang === 'th' ? '7 วัน' : '7 Days'}</option>
              <option value="30days">{lang === 'th' ? '30 วัน' : '30 Days'}</option>
              <option value="all">{lang === 'th' ? 'ทั้งหมด' : 'All'}</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={staffPerformance} layout="vertical" margin={{ left: 50 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} tickFormatter={(value) => `฿${value}`} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#4A3B32', fontSize: 12, fontWeight: 500 }} />
                <Tooltip 
                  cursor={{ fill: '#F3F4F6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`฿${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#D4C4B7" radius={[0, 4, 4, 0]} barSize={32}>
                  {staffPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#8C7462' : '#D4C4B7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
