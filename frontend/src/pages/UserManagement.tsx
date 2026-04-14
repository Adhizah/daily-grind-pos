import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Shield, CheckCircle2, AlertCircle, Trash2, Pencil, Ban, Phone, Mail } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import { User as UserType } from '../types';
import { useAuth } from '../context/AuthContext';
import UserForm from '../components/UserForm';

const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err) {
      showStatus('error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (id === currentUser?.user_id) {
      showStatus('error', 'You cannot delete your own account.');
      return;
    }
    
    // Check if it's an admin and there's only one admin left
    const adminCount = users.filter(u => u.role === 'Admin' && u.is_active).length;
    const userToDelete = users.find(u => u.user_id === id);
    if (userToDelete?.role === 'Admin' && adminCount <= 1) {
      showStatus('error', 'Cannot delete the last active admin.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await api.deleteUser(id);
      showStatus('success', 'User deleted successfully');
      fetchUsers();
    } catch (err: any) {
      showStatus('error', err.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.full_name && u.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (u.phone && u.phone.includes(searchTerm))
  );

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/users" />

      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      <UserForm 
        isOpen={isFormOpen} 
        onClose={() => { setIsFormOpen(false); setSelectedUser(null); }} 
        onSave={() => { fetchUsers(); showStatus('success', 'User saved successfully'); }} 
        editUser={selectedUser} 
      />

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative overflow-y-auto scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">User Management</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">Manage staff access and roles</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name, role, phone..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:border-[#6F4E37] text-sm font-bold text-gray-700 shadow-sm"
                />
              </div>
              <button 
                onClick={() => { setSelectedUser(null); setIsFormOpen(true); }}
                className="bg-[#6F4E37] text-white px-5 py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-[#553722] transition-colors shadow-lg shadow-[#6F4E37]/20 whitespace-nowrap"
              >
                <UserPlus size={18} /> Add User
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Team Member</th>
                    <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                    <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Contact Info</th>
                    <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                    <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center">
                        <div className="w-8 h-8 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Loading staff...</p>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center opacity-40">
                         <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserPlus size={32} className="text-gray-300" />
                         </div>
                         <p className="text-xs font-black text-gray-500 uppercase tracking-widest">No matching users found</p>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(u => (
                      <tr key={u.user_id} className={`hover:bg-gray-50/50 transition-colors group ${!u.is_active ? 'bg-gray-50/30' : ''}`}>
                        <td className="p-5">
                           <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black shadow-sm ${
                                u.role === 'Admin' ? 'bg-purple-50 text-purple-600' :
                                u.role === 'Manager' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                              }`}>
                                {u.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-black text-[#553722] text-sm">{u.username}</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{u.full_name || 'No full name'}</p>
                              </div>
                           </div>
                        </td>
                        <td className="p-5">
                           <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                             u.role === 'Admin' ? 'bg-purple-100 text-purple-700' :
                             u.role === 'Manager' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                           }`}>
                             <Shield size={12}/> {u.role}
                           </span>
                        </td>
                        <td className="p-5">
                           <div className="space-y-1">
                              <div className="flex items-center gap-2 text-gray-500">
                                 <Mail size={12}/>
                                 <span className="text-xs font-bold">{u.email || 'N/A'}</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-500">
                                 <Phone size={12}/>
                                 <span className="text-xs font-bold">{u.phone || 'N/A'}</span>
                              </div>
                           </div>
                        </td>
                        <td className="p-5 text-center">
                           {u.is_active ? (
                             <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-3 py-1.5 rounded-full"><CheckCircle2 size={12}/> Active</span>
                           ) : (
                             <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-50 px-3 py-1.5 rounded-full"><Ban size={12}/> Inactive</span>
                           )}
                        </td>
                        <td className="p-5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button 
                              onClick={() => { setSelectedUser(u); setIsFormOpen(true); }} 
                              className="p-2.5 text-gray-400 hover:text-[#6F4E37] hover:bg-[#6F4E37]/10 rounded-xl transition-all" 
                              title="Edit User"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              onClick={() => handleDelete(u.user_id)} 
                              disabled={u.user_id === currentUser?.user_id} 
                              className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all disabled:opacity-20" 
                              title="Delete User"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserManagement;
