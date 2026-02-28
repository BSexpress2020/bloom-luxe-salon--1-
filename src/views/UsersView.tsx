import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Shield, User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { UserModal } from '../components/modals/UserModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function UsersView({ 
  users, 
  onAddUser, 
  onEditUser, 
  onDeleteUser 
}: { 
  users: any[]; 
  onAddUser: (u: any) => void; 
  onEditUser: (u: any) => void; 
  onDeleteUser: (id: string) => void; 
}) {
  const { t, lang } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-serif text-[var(--color-spa-olive)]">{t('users')}</h1>
        <Button onClick={() => { setEditingUser(null); setIsModalOpen(true); }} className="flex items-center gap-2">
          <Plus size={20} />
          {t('addUser')}
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder={t('searchUser')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-spa-olive)] bg-white"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map(user => (
          <Card key={user.id} className="p-6 flex flex-col hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[var(--color-spa-sand)] flex items-center justify-center text-[var(--color-spa-olive)] font-serif text-xl">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-medium text-lg text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-500">@{user.username}</p>
                </div>
              </div>
              <Badge variant={user.role === 'manager' || user.role === 'admin' ? 'info' : 'default'}>
                {user.role === 'manager' || user.role === 'admin' ? <Shield size={12} className="mr-1 inline" /> : <User size={12} className="mr-1 inline" />}
                <span className="capitalize">{user.role}</span>
              </Badge>
            </div>

            <div className="mt-auto pt-4 border-t border-gray-100 flex justify-end gap-2">
              <button 
                onClick={() => { setEditingUser(user); setIsModalOpen(true); }}
                className="p-2 text-gray-400 hover:text-[var(--color-spa-olive)] hover:bg-[var(--color-spa-sand)] rounded-lg transition-colors"
                title={t('edit')}
              >
                <Edit2 size={18} />
              </button>
              <button 
                onClick={() => setUserToDelete(user.id)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title={t('delete')}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12 text-gray-500 bg-white rounded-2xl border border-gray-100">
          <User className="mx-auto h-12 w-12 text-gray-300 mb-3" />
          <p className="text-lg font-medium text-gray-900">{t('noUsersFound')}</p>
          <p className="text-sm mt-1">Try adjusting your search terms.</p>
        </div>
      )}

      <UserModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingUser(null); }} 
        onSave={(user) => {
          if (editingUser) {
            onEditUser({ ...editingUser, ...user });
          } else {
            onAddUser({ ...user, id: `u${Date.now()}` });
          }
          setIsModalOpen(false);
          setEditingUser(null);
        }} 
        user={editingUser}
      />

      <ConfirmDialog
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          if (userToDelete) {
            onDeleteUser(userToDelete);
          }
          setUserToDelete(null);
        }}
        title={t('confirmDeleteUserTitle') || 'Delete User'}
        message={t('confirmDeleteUserMessage') || 'Are you sure you want to delete this user? This action cannot be undone.'}
        confirmText={t('confirm') || 'Confirm'}
        cancelText={t('cancel') || 'Cancel'}
      />
    </div>
  );
}
