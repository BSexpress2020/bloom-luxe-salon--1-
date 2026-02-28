import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

import { sendLineNotification } from '../lib/lineNotification';

export function ProfileView({ user, settings, onUpdateUser, onUpdateSettings }: { user: any, settings: any, onUpdateUser: (updatedUser: any) => void, onUpdateSettings: (settings: any) => void }) {
  const { t } = useLanguage();
  const [isTestingLine, setIsTestingLine] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name,
    username: user.username,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    reminderTimeMinutes: settings?.reminderTimeMinutes || 15,
    liffId: settings?.liffId || import.meta.env.VITE_LIFF_ID || '',
    gasWebhookUrl: settings?.gasWebhookUrl || import.meta.env.VITE_GAS_WEBHOOK_URL || ''
  });

  const handleTestLineNotification = async () => {
    const userId = prompt("Enter a LINE User ID to test (e.g., U1234...):");
    if (!userId) return;

    setIsTestingLine(true);
    try {
      await sendLineNotification(userId, "🔔 This is a test notification from BLOOM Luxe Salon System.", formData.gasWebhookUrl);
      alert("Test notification sent! Check your LINE.");
    } catch (error) {
      alert("Failed to send test notification. Check console for details.");
    } finally {
      setIsTestingLine(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert("New passwords do not match");
      return;
    }
    
    onUpdateUser({
      ...user,
      name: formData.name,
    });
    onUpdateSettings({
      reminderTimeMinutes: formData.reminderTimeMinutes,
      liffId: formData.liffId,
      gasWebhookUrl: formData.gasWebhookUrl
    });
    alert("Profile and settings updated successfully");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">My Profile</h1>
      
      <Card className="p-8">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] font-serif text-4xl">
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-medium text-gray-900">{user.name}</h2>
            <p className="text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                value={formData.username}
                disabled
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-4">System Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Automated Reminder Time (Minutes before appointment)</label>
                <input 
                  type="number"
                  min="5"
                  max="1440"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.reminderTimeMinutes}
                  onChange={e => setFormData({...formData, reminderTimeMinutes: parseInt(e.target.value) || 15})}
                />
                <p className="text-xs text-gray-500 mt-1">Customers will receive an automated SMS/Email reminder this many minutes before their scheduled appointment time.</p>
              </div>
            </div>
          </div>

          {(user.role === 'admin' || user.role === 'manager') && (
            <div className="pt-6 border-t border-gray-100">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-[#06C755]">💬</span> LINE Integration Settings
              </h3>
              <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">LINE LIFF ID</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#06C755]"
                    placeholder="e.g., 1657000000-xxxxxxx"
                    value={formData.liffId}
                    onChange={e => setFormData({...formData, liffId: e.target.value})}
                  />
                  <p className="text-xs text-gray-500 mt-1">Required for the Customer Portal to work inside LINE.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Google Apps Script Webhook URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="url"
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#06C755]"
                      placeholder="https://script.google.com/macros/s/..."
                      value={formData.gasWebhookUrl}
                      onChange={e => setFormData({...formData, gasWebhookUrl: e.target.value})}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleTestLineNotification}
                      disabled={isTestingLine || !formData.gasWebhookUrl}
                      className="whitespace-nowrap"
                    >
                      {isTestingLine ? 'Sending...' : 'Test'}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Required for sending notifications to LINE users.</p>
                </div>
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input 
                  type="password"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                  value={formData.currentPassword}
                  onChange={e => setFormData({...formData, currentPassword: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <input 
                    type="password"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                    value={formData.newPassword}
                    onChange={e => setFormData({...formData, newPassword: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <input 
                    type="password"
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)]"
                    value={formData.confirmPassword}
                    onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
