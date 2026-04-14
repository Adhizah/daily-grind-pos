import React, { useState, useEffect } from 'react';
import { 
  Tag, Plus, Pencil, Trash2, Search, 
  Calendar, CheckCircle2, AlertCircle, 
  BarChart3, Clock, Users, ArrowRight,
  EyeOff, Eye, Filter, ChevronDown
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';
import PromotionModal from '../components/PromotionModal';

const Promotions: React.FC = () => {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState<any | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const data = await api.getPromotions();
      setPromotions(data);
    } catch (err) {
      showStatus('error', 'Failed to load promotions');
    } finally {
      setLoading(false);
    }
  };

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleToggle = async (id: number, currentStatus: number) => {
    try {
      await api.togglePromotion(id, currentStatus === 1 ? 0 : 1);
      fetchPromotions();
      showStatus('success', 'Promotion status updated');
    } catch (err) {
      showStatus('error', 'Failed to update status');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this promotion? This will remove all records of its usage.')) return;
    try {
      await api.deletePromotion(id);
      fetchPromotions();
      showStatus('success', 'Promotion deleted');
    } catch (err) {
      showStatus('error', 'Failed to delete');
    }
  };

  const getStatus = (p: any) => {
    const now = new Date().toISOString();
    if (p.is_active === 0) return { label: 'Disabled', color: 'bg-gray-100 text-gray-400' };
    if (p.start_date && now < p.start_date) return { label: 'Scheduled', color: 'bg-blue-50 text-blue-600' };
    if (p.end_date && now > p.end_date) return { label: 'Expired', color: 'bg-red-50 text-red-400' };
    if (p.usage_limit > 0 && p.current_usage >= p.usage_limit) return { label: 'Maxed', color: 'bg-orange-50 text-orange-600' };
    return { label: 'Active', color: 'bg-green-50 text-green-600' };
  };

  const filteredPromos = promotions.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.code.toLowerCase().includes(searchTerm.toLowerCase());
    const s = getStatus(p);
    const matchesStatus = statusFilter === 'All' || s.label === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/promotions" />

      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      <PromotionModal 
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedPromo(null); }}
        onSave={() => { fetchPromotions(); showStatus('success', 'Promotion saved successfully'); }}
        editPromo={selectedPromo}
      />

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative overflow-y-auto scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8 space-y-8">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Marketing & Offers</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">Manage discounts and rewards</p>
            </div>
            
            <button 
              onClick={() => { setSelectedPromo(null); setIsModalOpen(true); }}
              className="bg-[#6F4E37] text-white px-6 py-4 rounded-[24px] font-black flex items-center justify-center gap-2 hover:bg-[#553722] transition-all shadow-xl shadow-[#6F4E37]/20 whitespace-nowrap active:scale-95 w-full md:w-auto"
            >
              <Plus size={20} /> Launch New Campaign
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             <StatCard label="Total Offers" value={promotions.length} icon={<Tag size={20}/>} color="bg-blue-50 text-blue-600" />
             <StatCard label="Active Now" value={promotions.filter(p => getStatus(p).label === 'Active').length} icon={<CheckCircle2 size={20}/>} color="bg-green-50 text-green-600" />
             <StatCard label="Total Redemptions" value={promotions.reduce((acc, p) => acc + (p.current_usage || 0), 0)} icon={<BarChart3 size={20}/>} color="bg-purple-50 text-purple-600" />
             <StatCard label="Upcoming" value={promotions.filter(p => getStatus(p).label === 'Scheduled').length} icon={<Clock size={20}/>} color="bg-orange-50 text-orange-600" />
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-4 items-center">
            <div className="relative w-full lg:flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search campaign name or code..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 transition-all"
              />
            </div>
            
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-none lg:min-w-[160px]">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-11 pr-8 py-3 bg-gray-50 border border-transparent rounded-2xl focus:outline-none focus:border-[#6F4E37] focus:bg-white text-sm font-bold text-gray-700 appearance-none shadow-sm"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Expired">Expired</option>
                  <option value="Disabled">Disabled</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                   <ChevronDown size={14} />
                </div>
              </div>
            </div>
          </div>

          {/* Promotions Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {loading ? (
              <div className="col-span-full py-20 text-center">
                <div className="w-10 h-10 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Scanning offers...</p>
              </div>
            ) : filteredPromos.length === 0 ? (
              <div className="col-span-full py-20 bg-white rounded-[40px] border border-dashed border-gray-200 text-center opacity-40">
                 <Tag size={48} className="mx-auto mb-4 text-gray-300" />
                 <p className="text-sm font-black text-gray-500 uppercase tracking-widest">No promotions found</p>
              </div>
            ) : (
              filteredPromos.map(promo => {
                const s = getStatus(promo);
                return (
                  <div key={promo.promo_id} className={`bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex flex-col hover:border-[#6F4E37] transition-all group ${promo.is_active === 0 ? 'opacity-60 grayscale' : ''}`}>
                    <div className="flex justify-between items-start mb-6">
                       <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xs ${s.color}`}>
                             {promo.discount_type === 'Percentage' ? '%' : 'GH₵'}
                          </div>
                          <div>
                             <h3 className="font-black text-[#553722] text-lg leading-tight">{promo.name}</h3>
                             <div className="flex items-center gap-2 mt-1">
                                <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${s.color}`}>{s.label}</span>
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CODE: {promo.code}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex gap-1">
                          <button onClick={() => { setSelectedPromo(promo); setIsModalOpen(true); }} className="p-2 text-gray-400 hover:text-[#6F4E37] hover:bg-[#6F4E37]/10 rounded-xl transition-all"><Pencil size={18}/></button>
                          <button onClick={() => handleDelete(promo.promo_id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                       </div>
                    </div>

                    <p className="text-gray-500 text-sm font-medium mb-6 leading-relaxed flex-1">{promo.description || 'No description provided for this offer.'}</p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Discount</p>
                          <p className="text-base font-black text-[#6F4E37]">
                             {promo.discount_type === 'Percentage' ? `${promo.discount_value}% OFF` : `GH₵ ${promo.discount_value} OFF`}
                          </p>
                       </div>
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Min. Purchase</p>
                          <p className="text-base font-black text-[#553722]">GH₵ {promo.min_purchase.toFixed(2)}</p>
                       </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-50">
                       <div className="flex items-center gap-4">
                          <div className="flex flex-col">
                             <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Usage</p>
                             <div className="flex items-center gap-2">
                                <div className="h-1.5 w-24 bg-gray-100 rounded-full overflow-hidden">
                                   <div 
                                     className="h-full bg-[#6F4E37] rounded-full" 
                                     style={{ width: promo.usage_limit > 0 ? `${(promo.current_usage / promo.usage_limit) * 100}%` : '5%' }}
                                   ></div>
                                </div>
                                <span className="text-[10px] font-black text-gray-600">{promo.current_usage}{promo.usage_limit > 0 ? `/${promo.usage_limit}` : ''}</span>
                             </div>
                          </div>
                       </div>
                       
                       <button 
                         onClick={() => handleToggle(promo.promo_id, promo.is_active)}
                         className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                           promo.is_active === 1 ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' : 'bg-green-50 text-green-600 hover:bg-green-100'
                         }`}
                       >
                         {promo.is_active === 1 ? 'Pause Offer' : 'Enable Offer'}
                       </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: any) => (
  <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-5 group hover:border-[#6F4E37] transition-all">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-2xl font-black text-[#553722]">{value}</h3>
    </div>
  </div>
);

export default Promotions;
