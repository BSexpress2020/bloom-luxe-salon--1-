import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Sparkles, 
  LayoutDashboard, 
  UserCircle,
  Globe,
  LogOut,
  BarChart3,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { isSameDay, differenceInMinutes } from 'date-fns';
import { cn } from './lib/utils';

import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { Language, TRANSLATIONS } from './data/translations';
import { MOCK_SERVICES, MOCK_STAFF, MOCK_BOOKINGS } from './data/mockData';

import { DashboardView } from './views/DashboardView';
import { BookingsView } from './views/BookingsView';
import { ServicesView } from './views/ServicesView';
import { StaffView } from './views/StaffView';
import { CustomersView } from './views/CustomersView';
import { ReportsView } from './views/ReportsView';
import { LoginView } from './views/LoginView';
import { ProfileView } from './views/ProfileView';
import { UsersView } from './views/UsersView';
import { CustomerPortal } from './views/CustomerPortal';
import { LogoutModal } from './components/modals/LogoutModal';

import { sendLineNotification } from './lib/lineNotification';

type ViewType = 'dashboard' | 'bookings' | 'services' | 'staff' | 'customers' | 'reports' | 'profile' | 'users';

function MainApp() {
  const { addNotification } = useNotification();
  const { lang, setLang, t } = useLanguage();
  const [appMode, setAppMode] = useState<'customer' | 'staff'>('customer');
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [user, setUser] = useState<{ name: string; role: string; username: string } | null>(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [data, setData] = useState<{
    services: typeof MOCK_SERVICES;
    staff: typeof MOCK_STAFF;
    bookings: typeof MOCK_BOOKINGS;
    customers: any[];
    users: any[];
    settings?: {
      reminderTimeMinutes: number;
    };
  } | null>(null);

  // Initial Fetch
  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(dbData => {
        // Convert date strings back to Date objects for bookings
        const processedBookings = dbData.bookings.map((b: any) => ({
          ...b,
          date: new Date(b.date)
        }));
        setData({
          ...dbData,
          bookings: processedBookings,
          customers: dbData.customers || [],
          users: dbData.users || [],
          settings: dbData.settings || { reminderTimeMinutes: 15 }
        });
      })
      .catch(err => {
        console.error("Failed to load data:", err);
        addNotification('error', "Failed to load application data.", 'Error');
      });
  }, []);

  // WebSocket Connection
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('Connected to WebSocket');
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'DATA_UPDATED') {
          const dbData = message.payload;
          
          // Convert date strings back to Date objects for bookings
          const processedBookings = dbData.bookings.map((b: any) => ({
            ...b,
            date: new Date(b.date)
          }));

          setData(prevData => {
            // Check if there are new bookings to notify about
            if (prevData) {
              const oldBookingIds = new Set(prevData.bookings.map((b: any) => b.id));
              const newBookings = processedBookings.filter((b: any) => !oldBookingIds.has(b.id));
              
              if (newBookings.length > 0) {
                // It's a new booking!
                addNotification('info', `New booking received: ${newBookings[0].customerName}`, 'Real-time Update');
              } else if (processedBookings.length === prevData.bookings.length) {
                 // Check for status changes
                 processedBookings.forEach((newBooking: any) => {
                    const oldBooking = prevData.bookings.find((b: any) => b.id === newBooking.id);
                    if (oldBooking && oldBooking.status !== newBooking.status) {
                       addNotification('info', `Booking status for ${newBooking.customerName} changed to ${newBooking.status}`, 'Status Update');
                    }
                 });
              }
            }
            
            return {
              ...dbData,
              bookings: processedBookings,
              customers: dbData.customers || [],
              users: dbData.users || [],
              settings: dbData.settings || { reminderTimeMinutes: 15 }
            };
          });
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from WebSocket');
    };

    return () => {
      ws.close();
    };
  }, [addNotification]);

  const { services: servicesData, staff: staffData, bookings: bookingsData, customers: customersData, users: usersData } = data || { services: [], staff: [], bookings: [], customers: [], users: [] };

  const [notifiedBookings, setNotifiedBookings] = useState<Set<string>>(new Set());

  // Notification Logic
  useEffect(() => {
    if (!data) return;

    const checkReminders = () => {
      const now = new Date();
      const reminderTime = data.settings?.reminderTimeMinutes || 15;

      bookingsData.forEach(booking => {
        if (booking.status === 'cancelled' || booking.status === 'completed' || notifiedBookings.has(booking.id)) return;
        
        const bookingDate = new Date(booking.date);
        if (!isSameDay(bookingDate, now)) return;

        const [hours, minutes] = booking.time.split(':').map(Number);
        const bookingDateTime = new Date(bookingDate);
        bookingDateTime.setHours(hours, minutes, 0, 0);

        const diffMinutes = differenceInMinutes(bookingDateTime, now);
        
        if (diffMinutes <= reminderTime && diffMinutes > 0) {
          addNotification('info', `Upcoming appointment for ${booking.customerName} in ${diffMinutes} minutes`, 'Appointment Reminder');
          setNotifiedBookings(prev => {
            const newSet = new Set(prev);
            newSet.add(booking.id);
            return newSet;
          });
        }
      });
    };

    checkReminders(); // Check immediately
    const intervalId = setInterval(checkReminders, 60000); // Check every minute

    return () => clearInterval(intervalId);
  }, [data, bookingsData, notifiedBookings, addNotification]);

  const handleAddBooking = (newBooking: any | any[]) => {
    const newBookings = Array.isArray(newBooking) ? newBooking : [newBooking];
    const updatedBookings = [...bookingsData, ...newBookings];
    const updatedData = { ...data!, bookings: updatedBookings };
    
    // Optimistic update
    setData(updatedData);
    
    if (newBookings.length === 1) {
      addNotification('success', `New booking added for ${newBookings[0].customerName}`, 'Booking Added');
    } else {
      addNotification('success', `${newBookings.length} bookings added for ${newBookings[0].customerName}`, 'Recurring Booking Added');
    }
    
    // Persist to server
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to save booking:", err);
      addNotification('error', "Failed to save booking. Please try again.", 'Error');
    });
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    const bookingToUpdate = bookingsData.find(b => b.id === id);
    const updatedBookings = bookingsData.map(b => b.id === id ? { ...b, status } : b);
    const updatedData = { ...data!, bookings: updatedBookings };
    
    setData(updatedData);
    addNotification('info', `Booking status updated to ${status}`, 'Status Updated');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to update booking status:", err);
      addNotification('error', "Failed to update status. Please try again.", 'Error');
    });

    // Send LINE Notification if user has lineUserId
    if (bookingToUpdate && bookingToUpdate.lineUserId) {
      let msg = '';
      if (status === 'in-progress') {
        msg = `🎉 ถึงคิวของคุณแล้ว! (${bookingToUpdate.id})\nกรุณามาที่จุดให้บริการค่ะ\nIt's your turn! Please come to the service point.`;
      } else if (status === 'completed') {
        msg = `🌸 ขอบคุณที่ใช้บริการ BLOOM LUXE SALON ค่ะ (${bookingToUpdate.id})\n\nหวังว่าจะได้ดูแลคุณลูกค้าอีกครั้งนะคะ 💖\n\nThank you for visiting us! We look forward to seeing you again. ✨`;
      } else if (status === 'cancelled') {
        msg = `❌ Booking Cancelled (${bookingToUpdate.id})\n\nYour booking has been cancelled. Please contact us if you need to reschedule.`;
      }

      if (msg) {
        await sendLineNotification(bookingToUpdate.lineUserId, msg, data?.settings?.gasWebhookUrl);
      }
    }
  };

  const handleUpdatePayment = (id: string, paymentStatus: string, paymentMethod: string) => {
    const updatedBookings = bookingsData.map(b => b.id === id ? { ...b, paymentStatus, paymentMethod } : b);
    const updatedData = { ...data!, bookings: updatedBookings };
    
    setData(updatedData);
    addNotification('success', `Payment updated: ${paymentStatus} via ${paymentMethod}`, 'Payment Updated');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to update payment:", err);
      addNotification('error', "Failed to update payment. Please try again.", 'Error');
    });
  };

  const handleUpdateStaffStatus = (id: string, status: string) => {
    const updatedStaff = staffData.map(s => s.id === id ? { ...s, status } : s);
    const updatedData = { ...data!, staff: updatedStaff };
    
    setData(updatedData);
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to update staff status:", err);
      addNotification('error', "Failed to update staff status. Please try again.", 'Error');
    });
  };

  const handleAddStaff = (newStaff: any) => {
    const updatedStaff = [...staffData, newStaff];
    const updatedData = { ...data!, staff: updatedStaff };
    
    setData(updatedData);
    addNotification('success', `Added new therapist: ${newStaff.name}`, 'Staff Added');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to add staff:", err);
      addNotification('error', "Failed to add staff. Please try again.", 'Error');
    });
  };

  const handleDeleteStaff = (id: string) => {
    const updatedStaff = staffData.filter(s => s.id !== id);
    const updatedData = { ...data!, staff: updatedStaff };
    
    setData(updatedData);
    addNotification('info', `Therapist removed`, 'Staff Removed');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to remove staff:", err);
      addNotification('error', "Failed to remove staff. Please try again.", 'Error');
    });
  };

  const handleAddCustomer = (newCustomer: any) => {
    const updatedCustomers = [...(customersData || []), newCustomer];
    const updatedData = { ...data!, customers: updatedCustomers };
    
    setData(updatedData);
    addNotification('success', `Added new customer: ${newCustomer.name}`, 'Customer Added');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to save customer:", err);
      addNotification('error', "Failed to save customer. Please try again.", 'Error');
    });
  };

  const handleEditCustomer = (updatedCustomer: any) => {
    const updatedCustomers = (customersData || []).map(c => c.id === updatedCustomer.id ? updatedCustomer : c);
    const updatedData = { ...data!, customers: updatedCustomers };
    
    setData(updatedData);
    addNotification('success', `Updated customer: ${updatedCustomer.name}`, 'Customer Updated');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to update customer:", err);
      addNotification('error', "Failed to update customer. Please try again.", 'Error');
    });
  };

  const handleDeleteCustomer = (id: string) => {
    const updatedCustomers = (customersData || []).filter(c => c.id !== id);
    const updatedData = { ...data!, customers: updatedCustomers };
    
    setData(updatedData);
    addNotification('info', `Customer removed`, 'Customer Removed');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to remove customer:", err);
      addNotification('error', "Failed to remove customer. Please try again.", 'Error');
    });
  };

  const handleAddService = (newService: any) => {
    const updatedServices = [...servicesData, newService];
    const updatedData = { ...data!, services: updatedServices };
    
    setData(updatedData);
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to save service:", err);
      alert("Failed to save service. Please try again.");
    });
  };

  const handleDeleteService = (id: string) => {
    const updatedServices = servicesData.filter(s => s.id !== id);
    const updatedData = { ...data!, services: updatedServices };
    
    setData(updatedData);
    addNotification('info', `Service removed`, 'Service Removed');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to remove service:", err);
      addNotification('error', "Failed to remove service. Please try again.", 'Error');
    });
  };

  const handleResetQueue = (type: 'walkin' | 'booking') => {
    if (!confirm(`Are you sure you want to clear all ${type} queues? This action cannot be undone.`)) return;

    const updatedBookings = bookingsData.filter(b => {
      if (type === 'walkin') {
        return b.orderType !== 'walkin' || b.status === 'completed' || b.status === 'cancelled';
      } else {
        return b.orderType !== 'booking' || b.status === 'completed' || b.status === 'cancelled';
      }
    });

    const updatedData = { ...data!, bookings: updatedBookings };
    setData(updatedData);

    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to reset queue:", err);
      alert("Failed to reset queue. Please try again.");
    });
  };

  const handleUpdateUser = (updatedUser: any) => {
    setUser(updatedUser);
  };

  const handleAddUser = (newUser: any) => {
    const updatedUsers = [...(usersData || []), newUser];
    const updatedData = { ...data!, users: updatedUsers };
    
    setData(updatedData);
    addNotification('success', `Added new user: ${newUser.name}`, 'User Added');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to add user:", err);
      addNotification('error', "Failed to add user. Please try again.", 'Error');
    });
  };

  const handleEditUser = (updatedUser: any) => {
    const updatedUsers = usersData.map(u => u.id === updatedUser.id ? updatedUser : u);
    const updatedData = { ...data!, users: updatedUsers };
    
    setData(updatedData);
    addNotification('success', `Updated user: ${updatedUser.name}`, 'User Updated');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
  };

  const handleDeleteUser = (id: string) => {
    const updatedUsers = usersData.filter(u => u.id !== id);
    const updatedData = { ...data!, users: updatedUsers };
    
    setData(updatedData);
    addNotification('info', `User removed`, 'User Removed');
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
  };

  const handleUpdateSettings = (newSettings: any) => {
    const updatedData = { ...data!, settings: { ...data!.settings, ...newSettings } };
    setData(updatedData);
    
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    }).catch(err => {
      console.error("Failed to update settings:", err);
      addNotification('error', "Failed to update settings. Please try again.", 'Error');
    });
  };

  // Check for upcoming appointments
  useEffect(() => {
    if (!data) return;

    const interval = setInterval(() => {
      const now = new Date();
      data.bookings.forEach(booking => {
        if (booking.status !== 'confirmed') return;
        
        const bookingDate = new Date(booking.date);
        if (!isSameDay(bookingDate, now)) return;

        const [hours, minutes] = booking.time.split(':').map(Number);
        const bookingTime = new Date(now);
        bookingTime.setHours(hours, minutes, 0, 0);

        const diffMinutes = (bookingTime.getTime() - now.getTime()) / (1000 * 60);

        const reminderTime = data.settings?.reminderTimeMinutes || 15;

        // Notify at the configured time before
        if (diffMinutes > (reminderTime - 1) && diffMinutes < (reminderTime + 1)) {
          // Placeholder for actual SMS/Email integration
          console.log(`[MOCK SMS/EMAIL] Sending reminder to ${booking.customerName} for appointment at ${booking.time}`);
          addNotification('info', `Automated reminder sent to ${booking.customerName} for ${booking.time}`, 'Reminder Sent');
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [data, addNotification]);

  // Loading state
  if (!data) {
    return <div className="min-h-screen flex items-center justify-center bg-[var(--color-spa-bg)] text-[var(--color-spa-olive)]">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-[var(--color-spa-bg)]">
      
      {/* Top Navigation for Mode Switching */}
      <nav className="flex justify-between items-center px-4 md:px-6 py-4 bg-[#2A050A]/90 backdrop-blur-md sticky top-0 z-50 w-full border-b border-white/10">
        <div className="flex items-center gap-3 shrink-0">
          <div className="inline-flex flex-col items-center justify-center w-8 h-8 rounded-full bg-[#B59A72] text-[#2A050A] shadow-sm">
            <span className="font-serif text-lg font-bold tracking-widest">B</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold font-serif tracking-widest hidden md:block leading-tight text-[#FDFBF7]">BLOOM</span>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-[10px] text-green-400 font-medium uppercase tracking-widest">Live System</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 shrink-0 items-center">
          <button 
            onClick={() => setAppMode('customer')} 
            className={cn(
              "px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium shadow-md whitespace-nowrap transition-all",
              appMode === 'customer' 
                ? "bg-[#B59A72] text-[#2A050A]" 
                : "bg-[#1A0306]/60 text-[#EAE3D9] hover:text-[#FDFBF7] border border-white/10"
            )}
          >
            Customer
          </button>
          <button 
            onClick={() => setAppMode('staff')} 
            className={cn(
              "px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium shadow-md whitespace-nowrap transition-all",
              appMode === 'staff' 
                ? "bg-[#B59A72] text-[#2A050A]" 
                : "bg-[#1A0306]/60 text-[#EAE3D9] hover:text-[#FDFBF7] border border-white/10"
            )}
          >
            Staff
          </button>
        </div>
      </nav>

      {appMode === 'customer' ? (
        <CustomerPortal 
          services={servicesData} 
          bookings={bookingsData} 
          onAddBooking={handleAddBooking} 
          settings={data?.settings}
        />
      ) : (
        // Staff Mode
        !user ? (
          <LoginView onLogin={setUser} />
        ) : (
          <div className="flex h-[calc(100vh-73px)]"> {/* Adjust height for navbar */}
            {/* Sidebar (Desktop) */}
            <aside className={cn(
              "hidden md:flex bg-white border-r border-gray-100 flex-col sticky top-0 h-full overflow-y-auto shrink-0 transition-all duration-300",
              isSidebarCollapsed ? "w-20" : "w-64"
            )}>
              <div className="p-6 flex items-center justify-between">
                <div className={cn("flex items-center gap-3 text-[var(--color-spa-olive)] transition-all", isSidebarCollapsed && "justify-center w-full")}>
                  <div className="inline-flex flex-col items-center justify-center w-10 h-10 rounded-full bg-[var(--color-spa-olive)] text-[var(--color-spa-bg)] shadow-sm shrink-0">
                    <span className="font-serif text-xl font-bold tracking-widest">B</span>
                  </div>
                  {!isSidebarCollapsed && <span className="font-serif text-2xl font-bold tracking-widest animate-in fade-in duration-200">BLOOM</span>}
                </div>
                
                {!isSidebarCollapsed && (
                  <button 
                    onClick={() => setIsSidebarCollapsed(true)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ChevronLeft size={18} />
                  </button>
                )}
              </div>
              
              {isSidebarCollapsed && (
                <div className="px-4 mb-4 flex justify-center">
                  <button 
                    onClick={() => setIsSidebarCollapsed(false)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
              
              <nav className="flex-1 px-4 py-4 space-y-1">
                {[
                  { id: 'dashboard', label: 'dashboard', icon: LayoutDashboard },
                  { id: 'bookings', label: 'appointments', icon: Calendar },
                  { id: 'services', label: 'spaMenu', icon: Sparkles },
                  { id: 'staff', label: 'therapists', icon: Users },
                  { id: 'customers', label: 'customers', icon: UserCircle },
                  { id: 'reports', label: 'reports', icon: BarChart3 },
                  ...(user?.role === 'manager' || user?.role === 'admin' ? [{ id: 'users', label: 'users', icon: Users }] : []),
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.id as ViewType)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                        isActive 
                          ? "bg-[var(--color-spa-olive)] text-white shadow-md shadow-[var(--color-spa-olive)]/20" 
                          : "text-gray-600 hover:bg-[var(--color-spa-sand)]/30 hover:text-[var(--color-spa-olive)]",
                        isSidebarCollapsed && "justify-center px-2"
                      )}
                      title={isSidebarCollapsed ? t(item.label as any) : undefined}
                    >
                      <Icon size={20} className={cn("stroke-[1.5] shrink-0", isActive ? "text-white" : "text-gray-400")} />
                      {!isSidebarCollapsed && <span className="animate-in fade-in duration-200">{t(item.label as any)}</span>}
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-gray-100 space-y-4">
                {/* Language Toggle */}
                <div className={cn("flex items-center justify-between px-4 py-2 bg-gray-50 rounded-xl", isSidebarCollapsed && "flex-col gap-2 px-2")}>
                  {!isSidebarCollapsed && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Globe size={16} />
                      <span>Language</span>
                    </div>
                  )}
                  {isSidebarCollapsed && <Globe size={16} className="text-gray-400" />}
                  <div className={cn("flex items-center gap-1 bg-white rounded-lg p-0.5 shadow-sm border border-gray-100", isSidebarCollapsed && "flex-col")}>
                    <button 
                      onClick={() => setLang('en')}
                      className={cn("px-2 py-1 text-xs font-medium rounded-md transition-colors", lang === 'en' ? "bg-[var(--color-spa-olive)] text-white" : "text-gray-500 hover:text-gray-900")}
                    >
                      EN
                    </button>
                    <button 
                      onClick={() => setLang('th')}
                      className={cn("px-2 py-1 text-xs font-medium rounded-md transition-colors", lang === 'th' ? "bg-[var(--color-spa-olive)] text-white" : "text-gray-500 hover:text-gray-900")}
                    >
                      TH
                    </button>
                  </div>
                </div>

                <div 
                  className={cn("flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 rounded-xl transition-colors", isSidebarCollapsed && "justify-center px-2")}
                  onClick={() => setCurrentView('profile')}
                  title={isSidebarCollapsed ? user.name : undefined}
                >
                  <div className="w-8 h-8 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] font-serif shrink-0">
                    {user.name.charAt(0)}
                  </div>
                  {!isSidebarCollapsed && (
                    <div className="flex-1 text-left overflow-hidden">
                      <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize truncate">{user.role}</p>
                    </div>
                  )}
                  {!isSidebarCollapsed && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsLogoutModalOpen(true);
                      }}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      title={t('logout')}
                    >
                      <LogOut size={16} />
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto pb-20 md:pb-0">
              <div className="max-w-6xl mx-auto p-4 md:p-8">
                {currentView === 'dashboard' && <DashboardView services={servicesData} staff={staffData} bookings={bookingsData} />}
                {currentView === 'bookings' && (
                  <BookingsView 
                    services={servicesData} 
                    staff={staffData} 
                    bookings={bookingsData} 
                    onAddBooking={handleAddBooking} 
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                    onUpdatePayment={handleUpdatePayment}
                    onResetQueue={handleResetQueue}
                  />
                )}
                {currentView === 'services' && <ServicesView services={servicesData} onAddService={handleAddService} onDeleteService={handleDeleteService} />}
                {currentView === 'staff' && (
                  <StaffView 
                    staff={staffData} 
                    onUpdateStatus={handleUpdateStaffStatus} 
                    onAddStaff={handleAddStaff}
                    onDeleteStaff={handleDeleteStaff}
                  />
                )}
                {currentView === 'customers' && (
                  <CustomersView 
                    customers={customersData || []} 
                    services={servicesData} 
                    staff={staffData} 
                    bookings={bookingsData}
                    onAddCustomer={handleAddCustomer} 
                    onEditCustomer={handleEditCustomer}
                    onDeleteCustomer={handleDeleteCustomer}
                  />
                )}
                {currentView === 'reports' && (
                  <ReportsView 
                    services={servicesData} 
                    staff={staffData} 
                    bookings={bookingsData} 
                    customers={customersData || []}
                  />
                )}
                {currentView === 'users' && (
                  <UsersView 
                    users={usersData || []}
                    onAddUser={handleAddUser}
                    onEditUser={handleEditUser}
                    onDeleteUser={handleDeleteUser}
                  />
                )}
                {currentView === 'profile' && (
                  <ProfileView 
                    user={user} 
                    settings={data.settings}
                    onUpdateUser={handleUpdateUser} 
                    onUpdateSettings={handleUpdateSettings}
                  />
                )}
              </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center px-2 py-3 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
              {[
                { id: 'dashboard', icon: LayoutDashboard },
                { id: 'bookings', icon: Calendar },
                { id: 'services', icon: Sparkles },
                { id: 'staff', icon: Users },
                { id: 'customers', icon: UserCircle },
                { id: 'reports', icon: BarChart3 },
                ...(user?.role === 'manager' || user?.role === 'admin' ? [{ id: 'users', icon: Users }] : []),
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id as ViewType)}
                    className={cn(
                      "p-2 rounded-xl flex flex-col items-center gap-1 transition-all relative",
                      isActive ? "text-[var(--color-spa-olive)]" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Icon size={24} className={isActive ? "stroke-[2]" : "stroke-[1.5]"} />
                    {isActive && <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-[var(--color-spa-olive)]"></div>}
                  </button>
                );
              })}
            </nav>

            <LogoutModal 
              isOpen={isLogoutModalOpen} 
              onClose={() => setIsLogoutModalOpen(false)} 
              onConfirm={() => {
                setUser(null);
                setIsLogoutModalOpen(false);
              }} 
            />
          </div>
        )
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <NotificationProvider>
        <MainApp />
      </NotificationProvider>
    </LanguageProvider>
  );
}
