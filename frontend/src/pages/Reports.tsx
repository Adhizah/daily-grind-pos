import React, { useState, useEffect } from 'react';
import { 
  BarChart3, LineChart as LucideLineChart, PieChart as LucidePieChart, TrendingUp, Calendar, 
  Download, RefreshCw, Printer, FileText, Package, 
  Users, ShoppingBag, ArrowUpRight, ArrowDownRight, ChevronDown
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { api } from '../services/api';

const COLORS = ['#553722', '#6F4E37', '#A4CEE6', '#E6BEA4'];

const Reports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('Sales Overview');
  const [dateRange, setDateRange] = useState('Last 7 Days');
  
  const [stats, setStats] = useState<any>(null);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<{time: string, sales: number}[]>([]);

  useEffect(() => {
    fetchData();
  }, [dateRange, reportType]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [today, top, categories, weekly] = await Promise.all([
        api.getTodayReport(dateRange),
        api.getTopProducts(),
        api.getCategoriesReport(),
        api.getWeeklyReport()
      ]);
      setStats(today);
      setTopProducts(top);
      setCategoryData(categories);
      setSalesData(weekly);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans print:bg-white">
      <div className="print:hidden">
        <Sidebar activePath="/reports" />
      </div>

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 overflow-y-auto scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8 space-y-8">
          
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 print:hidden">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Business Analytics</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">Generate and export performance reports</p>
            </div>
            
            <div className="flex flex-wrap gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:flex-none min-w-[160px]">
                <select 
                  value={reportType} 
                  onChange={e => setReportType(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-black text-[#553722] appearance-none focus:border-[#6F4E37] outline-none shadow-sm"
                >
                  <option>Sales Overview</option>
                  <option>Product Performance</option>
                  <option>Inventory Report</option>
                  <option>Staff Performance</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
              </div>

              <div className="relative flex-1 lg:flex-none min-w-[160px]">
                <select 
                  value={dateRange} 
                  onChange={e => setDateRange(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-black text-[#553722] appearance-none focus:border-[#6F4E37] outline-none shadow-sm"
                >
                  <option>Today</option>
                  <option>Yesterday</option>
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>Custom Range</option>
                </select>
                <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
              </div>

              <button onClick={handlePrint} className="p-3 bg-white border border-gray-200 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm">
                <Printer size={20} />
              </button>
              <button className="flex items-center gap-2 px-5 py-3 bg-[#6F4E37] text-white rounded-2xl font-black text-sm hover:bg-[#553722] transition-all shadow-lg shadow-[#6F4E37]/20">
                <Download size={18} />
                Export
              </button>
            </div>
          </div>

          {/* Print Header */}
          <div className="hidden print:block text-center mb-10 border-b-2 border-dashed border-gray-200 pb-8">
             <h1 className="text-3xl font-black text-[#553722] mb-2">Daily Grind Coffee</h1>
             <h2 className="text-xl font-bold text-gray-600 uppercase tracking-widest">{reportType}</h2>
             <p className="text-sm text-gray-400 mt-2">Generated on {new Date().toLocaleString()} · Period: {dateRange}</p>
          </div>

          {loading ? (
             <div className="flex flex-col items-center justify-center py-32">
                <div className="w-12 h-12 border-4 border-[#6F4E37] border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Compiling Data...</p>
             </div>
          ) : (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Summary Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <ReportCard 
                   icon={<TrendingUp size={24}/>} 
                   label="Net Revenue" 
                   value={`GH₵ ${stats?.revenue?.toFixed(2) || '0.00'}`} 
                   trend="+12.5%" 
                   trendUp={true} 
                   color="bg-green-50 text-green-600"
                 />
                 <ReportCard 
                   icon={<ShoppingBag size={24}/>} 
                   label="Total Orders" 
                   value={stats?.total_orders || 0} 
                   trend="+5.2%" 
                   trendUp={true} 
                   color="bg-blue-50 text-blue-600"
                 />
                 <ReportCard 
                   icon={<FileText size={24}/>} 
                   label="Avg. Order Value" 
                   value={`GH₵ ${stats?.avg_order_value?.toFixed(2) || '0.00'}`} 
                   trend="-2.1%" 
                   trendUp={false} 
                   color="bg-purple-50 text-purple-600"
                 />
                 <ReportCard 
                   icon={<Package size={24}/>} 
                   label="Units Sold" 
                   value={stats?.items_sold || 0} 
                   trend="+18.4%" 
                   trendUp={true} 
                   color="bg-orange-50 text-orange-600"
                 />
              </div>

              {/* Charts & Alerts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                
                {/* Main Chart */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 lg:col-span-2 flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-black text-[#553722]">Sales Trend</h2>
                    <div className="flex gap-2">
                      {['Daily', 'Weekly'].map(opt => (
                        <button key={opt} className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${opt === 'Daily' ? 'bg-[#6F4E37] text-white' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex-1 min-h-[300px]">
                    {salesData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={salesData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                          <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} dx={-10} />
                          <RechartsTooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }}
                            itemStyle={{ color: '#553722', fontWeight: 900 }}
                          />
                          <Line type="monotone" dataKey="sales" stroke="#6F4E37" strokeWidth={4} dot={{ r: 4, fill: '#6F4E37', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">No sales data for today</div>
                    )}
                  </div>
                </div>

                {/* Category Pie Chart */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col">
                   <h2 className="text-lg font-black text-[#553722] mb-6">Sales by Category</h2>
                   <div className="flex-1 flex flex-col items-center justify-center">
                     {categoryData.length > 0 ? (
                       <>
                         <div className="h-[200px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                               <Pie
                                 data={categoryData}
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={60}
                                 outerRadius={80}
                                 paddingAngle={5}
                                 dataKey="value"
                                 stroke="none"
                               >
                                 {categoryData.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                 ))}
                               </Pie>
                               <RechartsTooltip 
                                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                  itemStyle={{ fontWeight: 900 }}
                                />
                             </PieChart>
                           </ResponsiveContainer>
                         </div>
                         <div className="w-full mt-4 space-y-2">
                           {categoryData.map((cat, idx) => (
                             <div key={idx} className="flex justify-between items-center text-sm">
                               <div className="flex items-center gap-2">
                                 <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                 <span className="font-bold text-gray-500">{cat.name}</span>
                               </div>
                               <span className="font-black text-[#553722]">{cat.value}%</span>
                             </div>
                           ))}
                         </div>
                       </>
                     ) : (
                       <div className="text-gray-400 font-bold">No category data</div>
                     )}
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Product Performance Table */}
                <div className="lg:col-span-2 bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                   <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                      <h2 className="text-lg font-black text-[#553722]">Product Performance</h2>
                      <button className="text-xs font-black text-[#6F4E37] hover:underline uppercase tracking-widest">Full Report</button>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <th className="p-5">Product Name</th>
                            <th className="p-5">Units Sold</th>
                            <th className="p-5">Revenue</th>
                            <th className="p-5">Growth</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {topProducts.map((p, i) => (
                            <tr key={p.id} className="hover:bg-gray-50/30 transition-colors">
                              <td className="p-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">{i+1}</div>
                                  <span className="font-black text-sm text-[#553722]">{p.name}</span>
                                </div>
                              </td>
                              <td className="p-5 font-bold text-gray-600">{p.sold}</td>
                              <td className="p-5 font-black text-[#6F4E37]">GH₵ {p.revenue?.toFixed(2)}</td>
                              <td className="p-5">
                                <span className="inline-flex items-center gap-1 text-green-500 font-black text-[10px] bg-green-50 px-2 py-1 rounded-lg">
                                  <ArrowUpRight size={12}/> +{(Math.random() * 15).toFixed(1)}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-6 flex flex-col">
                   <h2 className="text-lg font-black text-[#553722] mb-8">Sales by Category</h2>
                   <div className="space-y-6 flex-1">
                      {categoryData.map((cat, idx) => (
                        <div key={idx} className="space-y-2">
                           <div className="flex justify-between items-end">
                              <span className="text-xs font-black text-[#553722] uppercase tracking-wider">{cat.name}</span>
                              <span className="text-xs font-bold text-gray-400">{cat.value}%</span>
                           </div>
                           <div className="h-3 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                              <div 
                                className="h-full bg-[#6F4E37] rounded-full transition-all duration-1000" 
                                style={{ width: `${cat.value}%`, opacity: 1 - (idx * 0.2) }}
                              ></div>
                           </div>
                        </div>
                      ))}
                   </div>
                   <div className="mt-8 pt-6 border-t border-gray-50">
                      <div className="flex items-center gap-3 p-4 bg-[#E6BEA4]/10 rounded-2xl">
                         <div className="w-10 h-10 rounded-xl bg-[#6F4E37] text-white flex items-center justify-center">
                            <LucidePieChart size={20} />
                         </div>
                         <p className="text-[10px] font-bold text-[#6F4E37] leading-tight">Hot Coffee remains your top category this period.</p>
                      </div>
                   </div>
                </div>

              </div>

              {/* Inventory Summary Section */}
              <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-8">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                       <h2 className="text-xl font-black text-[#553722]">Inventory Health</h2>
                       <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Stock levels and restock alerts</p>
                    </div>
                    <button className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-black hover:bg-gray-100 transition-all border border-gray-100">View Inventory Ledger</button>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <InventoryStat label="Low Stock Items" value="12" sub="Requires attention" color="text-red-500" bg="bg-red-50" />
                    <InventoryStat label="Out of Stock" value="3" sub="Urgent restock" color="text-gray-400" bg="bg-gray-50" />
                    <InventoryStat label="Stock Value" value="GH₵ 4,250" sub="Total inventory asset" color="text-[#6F4E37]" bg="bg-[#E6BEA4]/10" />
                 </div>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const ReportCard = ({ icon, label, value, trend, trendUp, color }: any) => (
  <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col group hover:border-[#6F4E37] transition-all">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${color}`}>
      {icon}
    </div>
    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{label}</p>
    <h3 className="text-2xl font-black text-[#553722] mb-3">{value}</h3>
    <div className={`flex items-center gap-1.5 text-[10px] font-black ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
      {trendUp ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}
      {trend} 
      <span className="text-gray-300 ml-1 font-bold uppercase tracking-tighter">vs last period</span>
    </div>
  </div>
);

const InventoryStat = ({ label, value, sub, color, bg }: any) => (
  <div className={`p-6 rounded-[24px] border border-transparent hover:border-gray-100 transition-all ${bg}`}>
     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
     <p className={`text-2xl font-black mb-1 ${color}`}>{value}</p>
     <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{sub}</p>
  </div>
);

export default Reports;
