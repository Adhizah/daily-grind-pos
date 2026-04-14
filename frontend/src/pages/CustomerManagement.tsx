import React, { useState, useEffect } from 'react';
import { 
  Search, UserPlus, Pencil, Trash2, Star, 
  History, CreditCard, ChevronRight, X, 
  TrendingUp, Calendar, MapPin, Mail, Phone,
  AlertCircle, CheckCircle2, Filter, ChevronUp, ChevronDown, 
  ArrowLeft, Download, ShoppingBag, Info
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import { Customer, Sale } from '../types';
import { useAuth } from '../context/AuthContext';
import CustomerForm from '../components/CustomerForm';

const CustomerManagement: React.FC = () => {
  const { user } = useAuth();
  const [customers, setProducts] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  // Filtering/Sorting
  const [minPoints, setMinPoints] = useState<string>('');
  const [maxPoints, setMaxPoints] = useState<string>('');
  const [sortField, setSortField] = useState<'name' | 'loyalty_points' | 'total_purchases'>('name');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  // Selection/Detail View
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerDetails, setCustomerDetails] = useState<any>(null);
  const [purchaseHistory, setPurchaseHistory] = useState<any[]>([]);
  const [pointsHistory, setPointsHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'points' | 'info'>('history');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPointsModalOpen, setIsPointsModalOpen] = useState(false);
  const [pointsAdjustment, setPointsAdjustment] = useState<string>('');
  const [adjustmentReason, setAdjustmentReason] = useState('Reward');

  useEffect(() => {
    fetchCustomers();
  }, [searchTerm, minPoints, maxPoints, sortField, sortOrder]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        min_points: minPoints,
        max_points: maxPoints,
        sort_by: sortField,
        sort_order: sortOrder
      };
      const data = await api.getCustomers(params);
      setProducts(data);
    } catch (err) {
      showStatus('error', 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleViewDetails = async (customer: Customer) => {
    try {
      setLoading(true);
      const details = await api.getCustomer(customer.customer_id);
      const history = await api.getCustomerPurchases(customer.customer_id);
      const points = await api.getPointsHistory(customer.customer_id);
      
      setSelectedCustomer(customer);
      setCustomerDetails(details);
      setPurchaseHistory(history);
      setPointsHistory(points);
      setActiveTab('history');
    } catch (err) {
      showStatus('error', 'Failed to load details');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustPoints = async () => {
    if (!selectedCustomer || !user || user.role !== 'Admin') return;
    const pts = parseInt(pointsAdjustment);
    if (isNaN(pts) || pts === 0) return;

    try {
      setLoading(true);
      await api.adjustCustomerPoints(selectedCustomer.customer_id, pts, adjustmentReason);
      
      // Refresh
      const updatedDetails = await api.getCustomer(selectedCustomer.customer_id);
      const updatedPoints = await api.getPointsHistory(selectedCustomer.customer_id);
      setCustomerDetails(updatedDetails);
      setPointsHistory(updatedPoints);
      
      setIsPointsModalOpen(false);
      setPointsAdjustment('');
      showStatus('success', 'Points adjusted successfully');
      fetchCustomers();
    } catch (err) {
      showStatus('error', 'Failed to adjust points');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: any) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortField(field);
      setSortOrder('ASC');
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/customers" />

      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      <CustomerForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={() => { fetchCustomers(); showStatus('success', 'Customer saved'); }}
        customer={null}
      />

      {/* Points Adjustment Modal */}
      {isPointsModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[250] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-sm p-8 shadow-2xl animate-scaleIn">
            <h2 className="text-2xl font-black text-[#553722] mb-1">Adjust Points</h2>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6">{selectedCustomer?.name}</p>
            
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Amount (+ or -)</label>
                <input 
                  type="number" 
                  value={pointsAdjustment}
                  onChange={e => setPointsAdjustment(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-black text-lg"
                  placeholder="e.g. 50 or -20"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Reason</label>
                <select 
                  value={adjustmentReason}
                  onChange={e => setAdjustmentReason(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-sm"
                >
                  <option value="Reward">Special Reward</option>
                  <option value="Correction">Data Correction</option>
                  <option value="Promotion">Promotion Bonus</option>
                  <option value="Service Issue">Service Recovery</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setIsPointsModalOpen(false)} className="flex-1 py-4 bg-gray-100 text-gray-600 font-black rounded-2xl text-sm">Cancel</button>
              <button onClick={handleAdjustPoints} className="flex-1 py-4 bg-[#6F4E37] text-white font-black rounded-2xl text-sm shadow-lg shadow-[#6F4E37]/20">Confirm</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative">
        <div className="h-full flex flex-col lg:flex-row">
          {/* List Section */}
          <div className={`flex-1 flex flex-col h-full p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto scrollbar-hide ${selectedCustomer ? 'hidden lg:flex' : 'flex'}`}>
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Customer Loyalty</h1>
                <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">{customers.length} Members registered</p>
              </div>
              <button 
                onClick={() => setIsFormOpen(true)}
                className="bg-[#6F4E37] text-white px-5 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-[#553722] transition-all shadow-lg active:scale-95"
              >
                <UserPlus size={18} />
                <span className="hidden sm:inline">Add Customer</span>
              </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100 space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name, phone, or email..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all"
                />
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                 <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
                    <Star size={14} className="text-orange-500" />
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Points Range:</span>
                    <input type="number" placeholder="Min" value={minPoints} onChange={e => setMinPoints(e.target.value)} className="w-16 bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold outline-none" />
                    <span className="text-gray-300">-</span>
                    <input type="number" placeholder="Max" value={maxPoints} onChange={e => setMaxPoints(e.target.value)} className="w-16 bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold outline-none" />
                 </div>
                 <button onClick={() => { setSearchTerm(''); setMinPoints(''); setMaxPoints(''); }} className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors">Clear All</button>
              </div>
            </div>

            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden flex-1">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722]" onClick={() => handleSort('name')}>
                        <div className="flex items-center gap-1">Name {sortField === 'name' && (sortOrder === 'ASC' ? <ChevronUp size={12}/> : <ChevronDown size={12}/>)}</div>
                      </th>
                      <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Contact</th>
                      <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722]" onClick={() => handleSort('loyalty_points')}>
                        <div className="flex items-center gap-1">Points {sortField === 'loyalty_points' && (sortOrder === 'ASC' ? <ChevronUp size={12}/> : <ChevronDown size={12}/>)}</div>
                      </th>
                      <th className="p-5 text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer hover:text-[#553722]" onClick={() => handleSort('total_purchases')}>
                        <div className="flex items-center gap-1">Orders {sortField === 'total_purchases' && (sortOrder === 'ASC' ? <ChevronUp size={12}/> : <ChevronDown size={12}/>)}</div>
                      </th>
                      <th className="p-5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loading && customers.length === 0 ? (
                      <tr><td colSpan={5} className="p-10 text-center"><div className="w-8 h-8 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mx-auto"></div></td></tr>
                    ) : customers.length === 0 ? (
                      <tr><td colSpan={5} className="p-10 text-center opacity-40"><p className="text-xs font-black text-gray-400 uppercase tracking-widest">No customers found</p></td></tr>
                    ) : (
                      customers.map(c => (
                        <tr 
                          key={c.customer_id} 
                          onClick={() => handleViewDetails(c)}
                          className={`hover:bg-gray-50/50 transition-colors cursor-pointer group ${selectedCustomer?.customer_id === c.customer_id ? 'bg-[#6F4E37]/5' : ''}`}
                        >
                          <td className="p-5">
                            <p className="font-black text-sm text-[#553722]">{c.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">ID: CUST-{c.customer_id.toString().padStart(4, '0')}</p>
                          </td>
                          <td className="p-5">
                            <p className="text-xs font-bold text-gray-600">{c.phone}</p>
                            <p className="text-[10px] font-medium text-gray-400">{c.email || 'No Email'}</p>
                          </td>
                          <td className="p-5">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-black">
                              <Star size={12} className="fill-orange-600" />
                              {c.loyalty_points}
                            </div>
                          </td>
                          <td className="p-5">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black">
                              <ShoppingBag size={12} />
                              {(c as any).total_purchases}
                            </div>
                          </td>
                          <td className="p-5">
                            <ChevronRight size={18} className="text-gray-300 group-hover:text-[#6F4E37] transition-all" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Details Pane */}
          {selectedCustomer && (
            <div className="w-full lg:w-[450px] bg-white border-l border-gray-100 h-full flex flex-col shadow-2xl animate-slideLeft">
              {/* Header */}
              <div className="p-6 md:p-8 bg-gray-50/50 border-b border-gray-100 flex-shrink-0 relative">
                <button 
                  onClick={() => setSelectedCustomer(null)}
                  className="absolute top-6 right-6 p-2 bg-white text-gray-400 rounded-full shadow-sm border border-gray-100 lg:hidden"
                >
                  <ArrowLeft size={20} />
                </button>
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-[28px] bg-[#6F4E37] flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-[#6F4E37]/20">
                    {selectedCustomer.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-[#553722]">{selectedCustomer.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                       <span className="px-2.5 py-0.5 bg-orange-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">Loyalty Member</span>
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Since {new Date().getFullYear()}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-8">
                   <div className="bg-white p-3 rounded-2xl border border-gray-100 text-center">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Balance</p>
                      <p className="text-lg font-black text-[#6F4E37]">{customerDetails?.loyalty_points || 0}</p>
                   </div>
                   <div className="bg-white p-3 rounded-2xl border border-gray-100 text-center">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Spent</p>
                      <p className="text-lg font-black text-[#553722]">GH₵ {customerDetails?.total_spent?.toFixed(2) || '0.00'}</p>
                   </div>
                   <div className="bg-white p-3 rounded-2xl border border-gray-100 text-center">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Visits</p>
                      <p className="text-lg font-black text-[#553722]">{customerDetails?.total_purchases || 0}</p>
                   </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-100 bg-white">
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'history' ? 'text-[#6F4E37]' : 'text-gray-400'}`}
                >
                  Purchase History
                  {activeTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#6F4E37] rounded-t-full mx-8"></div>}
                </button>
                <button 
                  onClick={() => setActiveTab('points')}
                  className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'points' ? 'text-[#6F4E37]' : 'text-gray-400'}`}
                >
                  Points Log
                  {activeTab === 'points' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#6F4E37] rounded-t-full mx-8"></div>}
                </button>
                <button 
                  onClick={() => setActiveTab('info')}
                  className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'info' ? 'text-[#6F4E37]' : 'text-gray-400'}`}
                >
                  Profile
                  {activeTab === 'info' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#6F4E37] rounded-t-full mx-8"></div>}
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide bg-gray-50/30">
                {activeTab === 'history' && (
                  <div className="space-y-3">
                    {purchaseHistory.length === 0 ? (
                      <div className="py-10 text-center opacity-30">
                        <ShoppingBag size={40} className="mx-auto mb-3" />
                        <p className="text-xs font-black uppercase tracking-widest">No orders yet</p>
                      </div>
                    ) : (
                      purchaseHistory.map((sale: any) => (
                        <div key={sale.sale_id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group hover:border-[#6F4E37] transition-all">
                          <div>
                            <p className="font-black text-sm text-[#553722]">Order #DG-{sale.sale_id}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mt-0.5">
                              <Calendar size={10} /> {new Date(sale.date).toLocaleDateString()} · {sale.items_count} items
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-sm text-[#6F4E37]">GH₵ {sale.total_amount.toFixed(2)}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-tight">{sale.payment_method}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'points' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center mb-4">
                       <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Adjustment History</h4>
                       {user?.role === 'Admin' && (
                         <button onClick={() => setIsPointsModalOpen(true)} className="text-[10px] font-black text-[#6F4E37] hover:underline uppercase tracking-widest">Manual Adjust</button>
                       )}
                    </div>
                    {pointsHistory.length === 0 ? (
                      <div className="py-10 text-center opacity-30">
                        <Star size={40} className="mx-auto mb-3" />
                        <p className="text-xs font-black uppercase tracking-widest">No points log</p>
                      </div>
                    ) : (
                      pointsHistory.map((log: any) => (
                        <div key={log.log_id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                          <div className="flex gap-3 items-center">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${log.points_change > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                              {log.points_change > 0 ? '+' : ''}{log.points_change}
                            </div>
                            <div>
                              <p className="font-black text-xs text-[#553722]">{log.reason}</p>
                              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{new Date(log.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'info' && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                       <InfoItem icon={<Phone size={16}/>} label="Phone" value={selectedCustomer.phone} />
                       <InfoItem icon={<Mail size={16}/>} label="Email" value={selectedCustomer.email || 'Not provided'} />
                       <InfoItem icon={<MapPin size={16}/>} label="Address" value={selectedCustomer.address || 'Not provided'} />
                       <InfoItem icon={<Calendar size={16}/>} label="Birthday" value={selectedCustomer.birthday ? new Date(selectedCustomer.birthday).toLocaleDateString() : 'Not provided'} />
                    </div>
                    
                    {selectedCustomer.notes && (
                      <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
                        <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          <Info size={12} /> Notes & Preferences
                        </p>
                        <p className="text-xs font-bold text-orange-700 leading-relaxed">{selectedCustomer.notes}</p>
                      </div>
                    )}

                    <div className="pt-4 flex gap-3">
                       <button className="flex-1 py-3 bg-white border border-gray-200 rounded-xl text-xs font-black text-gray-600 flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
                         <Pencil size={14} /> Edit Profile
                       </button>
                       <button className="flex-1 py-3 bg-white border border-gray-200 rounded-xl text-xs font-black text-gray-600 flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
                         <Download size={14} /> Export Data
                       </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="p-6 bg-white border-t border-gray-100 flex-shrink-0 flex gap-3">
                 <button 
                   onClick={() => setSelectedCustomer(null)}
                   className="flex-1 py-4 bg-gray-50 text-gray-400 font-black rounded-[20px] text-xs uppercase tracking-widest hover:bg-gray-100 transition-all"
                 >
                   Close Details
                 </button>
                 <button 
                   onClick={() => { /* Quick POS select maybe? */ }}
                   className="flex-1 py-4 bg-[#6F4E37] text-white font-black rounded-[20px] text-xs uppercase tracking-widest shadow-xl shadow-[#6F4E37]/20 hover:bg-[#553722] transition-all"
                 >
                   View Summary
                 </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
      {icon}
    </div>
    <div>
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
      <p className="text-sm font-black text-[#553722]">{value}</p>
    </div>
  </div>
);

export default CustomerManagement;
