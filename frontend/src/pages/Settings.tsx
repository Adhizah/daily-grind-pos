import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings as SettingsIcon, Save, Store, Receipt, Bell, 
  Database, Shield, CheckCircle2, AlertCircle, Download, 
  Upload, Image as ImageIcon, Clock, Globe, Trash2, RefreshCw, FileText
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('Store Info');
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [backups, setBackups] = useState<any[]>([]);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === 'Admin';

  const tabs = [
    { id: 'Store Info', icon: <Store size={18} /> },
    { id: 'Taxes', icon: <ImageIcon size={18} /> },
    { id: 'Receipt', icon: <Receipt size={18} /> },
    ...(isAdmin ? [{ id: 'Backup', icon: <Database size={18} /> }] : []),
    ...(isAdmin ? [{ id: 'Advanced', icon: <Shield size={18} /> }] : []),
  ];

  useEffect(() => {
    fetchSettings();
    if (isAdmin) fetchBackups();
  }, []);

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 3000);
  };

  const fetchSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (err) {
      showStatus('error', 'Failed to load settings');
    }
  };

  const fetchBackups = async () => {
    try {
      const data = await api.getBackups();
      setBackups(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateSettings(settings);
      showStatus('success', 'Settings saved successfully');
    } catch (err) {
      showStatus('error', 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key: string, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [key]: typeof value === 'boolean' ? (value ? '1' : '0') : value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await api.uploadLogo(file);
      if (res.success) {
        handleChange('store_logo', res.url);
        showStatus('success', 'Logo uploaded');
      }
    } catch (err) {
      showStatus('error', 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCreateBackup = async () => {
    try {
      setLoading(true);
      await api.createBackup();
      fetchBackups();
      showStatus('success', 'Backup created successfully');
    } catch (err) {
      showStatus('error', 'Backup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBackup = async (filename: string) => {
    if (!window.confirm('Delete this backup permanentely?')) return;
    try {
      await api.deleteBackup(filename);
      fetchBackups();
      showStatus('success', 'Backup deleted');
    } catch (err) {
      showStatus('error', 'Delete failed');
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!window.confirm('WARNING: Restoring will overwrite all current data. A safety backup will be created first. Proceed?')) return;
    
    setLoading(true);
    try {
      await api.restoreBackup(file);
      showStatus('success', 'Database restored! Reloading...');
      setTimeout(() => window.location.reload(), 2000);
    } catch (err) {
      showStatus('error', 'Restore failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F8F9FA] flex overflow-hidden font-sans">
      <Sidebar activePath="/settings" />

      {status && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[300] px-5 py-3 rounded-[20px] shadow-xl flex items-center gap-3 animate-slideDown border border-gray-100 bg-white ${
          status.type === 'success' ? 'text-green-600' : 'text-red-600'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-black text-[13px]">{status.message}</span>
        </div>
      )}

      <main className="flex-1 flex flex-col h-full pl-0 pb-16 md:pl-20 md:pb-0 relative overflow-y-auto scrollbar-hide">
        <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto w-full">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-[#553722] mb-1">Configuration</h1>
              <p className="text-xs md:text-sm font-bold text-gray-400 uppercase tracking-widest">Global store & system settings</p>
            </div>
            <button 
              onClick={handleSave}
              disabled={loading}
              className="bg-[#6F4E37] text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-[#553722] transition-all shadow-lg shadow-[#6F4E37]/20 active:scale-95 disabled:opacity-50"
            >
              <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm flex flex-col md:flex-row overflow-hidden min-h-[700px]">
            {/* Tabs sidebar */}
            <div className="w-full md:w-72 bg-gray-50/50 border-b md:border-b-0 md:border-r border-gray-100 p-6">
               <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible scrollbar-hide">
                 {tabs.map(tab => (
                   <button
                     key={tab.id}
                     onClick={() => setActiveTab(tab.id)}
                     className={`flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-sm whitespace-nowrap transition-all ${
                       activeTab === tab.id ? 'bg-white text-[#6F4E37] shadow-md border border-gray-100' : 'text-gray-400 hover:bg-gray-100/80 hover:text-gray-600'
                     }`}
                   >
                     {tab.icon} {tab.id}
                   </button>
                 ))}
               </nav>
               
               <div className="mt-auto hidden md:block pt-10">
                  <div className="p-5 bg-[#6F4E37] rounded-3xl text-white relative overflow-hidden">
                     <p className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">Daily Grind POS</p>
                     <p className="font-black text-sm">Version 2.4.0-GH</p>
                     <p className="text-[9px] mt-4 opacity-40 font-bold uppercase">Localized for Ghana</p>
                     <Globe size={80} className="absolute -right-4 -bottom-4 opacity-10" />
                  </div>
               </div>
            </div>

            {/* Content area */}
            <div className="flex-1 p-6 md:p-10 overflow-y-auto bg-white scrollbar-hide">
              <h2 className="text-2xl font-black text-[#553722] mb-8 flex items-center gap-3">
                {activeTab} Settings
              </h2>
              
              <form className="space-y-10">
                 {activeTab === 'Store Info' && (
                   <div className="space-y-8 animate-fadeIn">
                     <div className="flex flex-col sm:flex-row items-center gap-8 bg-gray-50 p-8 rounded-[32px] border border-gray-100">
                        <div className="relative group">
                           <div className="w-32 h-32 rounded-[40px] bg-white border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden shadow-inner">
                              {settings.store_logo ? (
                                <img src={settings.store_logo} alt="Logo" className="w-full h-full object-contain p-4" />
                              ) : <ImageIcon size={40} className="text-gray-200" />}
                              {uploadingLogo && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><RefreshCw className="animate-spin text-[#6F4E37]" /></div>}
                           </div>
                           <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#6F4E37] text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-[#553722] transition-all">
                              <Upload size={18} />
                           </button>
                           <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                           <h3 className="font-black text-lg text-[#553722]">Store Branding</h3>
                           <p className="text-sm font-bold text-gray-400 leading-relaxed">Upload your coffee shop logo. This will appear on the login screen and printed receipts.</p>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SettingInput label="Store Name" value={settings.store_name} onChange={v => handleChange('store_name', v)} />
                        <SettingInput label="Phone Number" value={settings.store_phone} onChange={v => handleChange('store_phone', v)} />
                        <SettingInput label="Email Address" value={settings.store_email} onChange={v => handleChange('store_email', v)} />
                        <SettingInput label="Website / Social" value={settings.store_website} onChange={v => handleChange('store_website', v)} />
                     </div>
                     <SettingTextarea label="Business Address" value={settings.store_address} onChange={v => handleChange('store_address', v)} rows={2} />
                     
                     <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-4">
                           <Clock size={18} className="text-[#6F4E37]" />
                           <h4 className="text-xs font-black text-[#553722] uppercase tracking-widest">Business Hours</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <SettingInput label="Opening Time" type="time" value={settings.open_time} onChange={v => handleChange('open_time', v)} />
                           <SettingInput label="Closing Time" type="time" value={settings.close_time} onChange={v => handleChange('close_time', v)} />
                        </div>
                     </div>
                   </div>
                 )}

                 {activeTab === 'Taxes' && (
                   <div className="space-y-8 animate-fadeIn">
                     <div className="bg-[#6F4E37] p-8 rounded-[32px] text-white shadow-xl shadow-[#6F4E37]/20 relative overflow-hidden">
                        <div className="relative z-10">
                           <h3 className="text-2xl font-black mb-2">Taxation Rules</h3>
                           <p className="text-white/60 font-medium max-w-md text-sm">Configure how taxes are applied to your products. In Ghana, VAT is typically inclusive in menu prices.</p>
                        </div>
                        <Receipt size={140} className="absolute -right-8 -bottom-8 opacity-10" />
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SettingInput label="Primary Tax Name" value={settings.tax_name} onChange={v => handleChange('tax_name', v)} placeholder="e.g. VAT" />
                        <SettingInput label="Tax Rate (%)" type="number" value={settings.tax_rate} onChange={v => handleChange('tax_rate', v)} />
                     </div>

                     <div className="space-y-4">
                        <SettingToggle 
                          id="tax_inclusive" 
                          label="Prices are Tax Inclusive" 
                          sub="Taxes are already factored into the product price" 
                          checked={settings.tax_inclusive === '1'} 
                          onChange={v => handleChange('tax_inclusive', v)} 
                        />
                        <SettingToggle 
                          id="service_charge_enabled" 
                          label="Enable Service Charge" 
                          sub="Automatically apply a service fee to orders" 
                          checked={settings.service_charge === '1'} 
                          onChange={v => handleChange('service_charge', v)} 
                        />
                     </div>
                   </div>
                 )}

                 {activeTab === 'Receipt' && (
                   <div className="space-y-8 animate-fadeIn">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                           <div className="space-y-4">
                              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Visible Elements</h4>
                              <SettingToggle id="show_logo" label="Store Logo" checked={settings.show_logo === '1'} onChange={v => handleChange('show_logo', v)} />
                              <SettingToggle id="show_address" label="Store Address" checked={settings.show_address === '1'} onChange={v => handleChange('show_address', v)} />
                              <SettingToggle id="show_phone" label="Store Phone" checked={settings.show_phone === '1'} onChange={v => handleChange('show_phone', v)} />
                              <SettingToggle id="show_cashier" label="Cashier Name" checked={settings.show_cashier === '1'} onChange={v => handleChange('show_cashier', v)} />
                              <SettingToggle id="show_points" label="Loyalty Points" checked={settings.show_points === '1'} onChange={v => handleChange('show_points', v)} />
                              <SettingToggle id="show_item_images" label="Item Images (A4 only)" checked={settings.show_item_images === '1'} onChange={v => handleChange('show_item_images', v)} />
                           </div>

                           <div>
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Paper Size</label>
                              <div className="flex gap-2">
                                 {['58mm', '80mm', 'A4'].map(size => (
                                   <button 
                                     key={size}
                                     type="button"
                                     onClick={() => handleChange('receipt_paper_size', size)}
                                     className={`flex-1 py-3 rounded-2xl font-black text-xs border-2 transition-all ${settings.receipt_paper_size === size ? 'border-[#6F4E37] bg-[#6F4E37]/5 text-[#6F4E37]' : 'border-gray-50 bg-gray-50 text-gray-400'}`}
                                   >
                                     {size}
                                   </button>
                                 ))}
                              </div>
                           </div>
                        </div>

                        <div className="space-y-6">
                           <SettingTextarea label="Receipt Header Text" value={settings.receipt_header} onChange={v => handleChange('receipt_header', v)} rows={3} placeholder="Welcome to Daily Grind!" />
                           <SettingTextarea label="Receipt Footer Message" value={settings.receipt_footer} onChange={v => handleChange('receipt_footer', v)} rows={3} placeholder="Thank you for your visit!" />
                           
                           <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100 flex flex-col items-center justify-center text-center">
                              <Receipt size={32} className="text-blue-500 mb-2" />
                              <h5 className="font-black text-blue-900 text-sm">Receipt Preview</h5>
                              <p className="text-[10px] font-bold text-blue-700/60 mb-4 leading-relaxed">Check how your receipt looks before saving</p>
                              <button type="button" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20">Preview PDF</button>
                           </div>
                        </div>
                     </div>
                   </div>
                 )}

                 {activeTab === 'Backup' && isAdmin && (
                   <div className="space-y-8 animate-fadeIn">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-blue-50 border border-blue-100 p-8 rounded-[32px] text-center">
                           <div className="w-16 h-16 rounded-[24px] bg-blue-500 text-white flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-500/20">
                              <Download size={28} />
                           </div>
                           <h3 className="font-black text-[#553722] text-xl mb-2">Manual Backup</h3>
                           <p className="text-xs font-bold text-gray-500 mb-6 leading-relaxed px-4">Download a complete snapshot of your database including products, sales, and customers.</p>
                           <button type="button" onClick={handleCreateBackup} className="w-full py-4 bg-blue-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95">
                              Create New Backup
                           </button>
                        </div>

                        <div className="bg-orange-50 border border-orange-100 p-8 rounded-[32px] text-center">
                           <div className="w-16 h-16 rounded-[24px] bg-orange-500 text-white flex items-center justify-center mx-auto mb-4 shadow-xl shadow-orange-500/20">
                              <Upload size={28} />
                           </div>
                           <h3 className="font-black text-[#553722] text-xl mb-2">Restore Data</h3>
                           <p className="text-xs font-bold text-gray-500 mb-6 leading-relaxed px-4">Upload a previously exported .db file to restore your entire POS system state.</p>
                           <button type="button" onClick={() => restoreInputRef.current?.click()} className="w-full py-4 bg-orange-600 text-white rounded-[20px] font-black text-xs uppercase tracking-widest shadow-lg shadow-orange-500/20 hover:bg-orange-700 transition-all active:scale-95">
                              Upload SQL/DB File
                           </button>
                           <input type="file" ref={restoreInputRef} onChange={handleRestore} className="hidden" accept=".db,.sql" />
                        </div>
                     </div>

                     <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                           <h3 className="font-black text-[#553722]">Previous Backups</h3>
                           <button type="button" onClick={fetchBackups} className="text-[#6F4E37] p-2 hover:bg-white rounded-xl transition-all"><RefreshCw size={18}/></button>
                        </div>
                        <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto scrollbar-hide">
                           {backups.length === 0 ? (
                             <div className="p-10 text-center opacity-30"><Database size={40} className="mx-auto mb-3"/><p className="text-xs font-black uppercase tracking-widest">No backups found</p></div>
                           ) : backups.map(b => (
                             <div key={b.filename} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-all group">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400"><FileText size={20}/></div>
                                   <div>
                                      <p className="font-black text-sm text-[#553722]">{b.filename}</p>
                                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(b.date).toLocaleString()} · {(b.size / 1024).toFixed(1)} KB</p>
                                   </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <a href={`http://127.0.0.1:5001/api/backup/download/${b.filename}`} className="p-2 text-blue-500 hover:bg-blue-50 rounded-xl transition-all"><Download size={18}/></a>
                                   <button type="button" onClick={() => handleDeleteBackup(b.filename)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                                </div>
                             </div>
                           ))}
                        </div>
                     </div>
                   </div>
                 )}

                 {activeTab === 'Advanced' && isAdmin && (
                   <div className="space-y-8 animate-fadeIn">
                     <div className="bg-red-50 border-2 border-dashed border-red-100 p-8 rounded-[32px]">
                        <div className="flex items-center gap-3 mb-4">
                           <AlertCircle size={24} className="text-red-500" />
                           <h3 className="text-xl font-black text-red-900">System Integrity</h3>
                        </div>
                        <p className="text-sm font-bold text-red-700/70 mb-8 leading-relaxed">Danger zone. Modifying these settings without technical guidance can lead to data loss or system instability.</p>
                        
                        <div className="space-y-4">
                           <SettingToggle id="debug_mode" label="Enable Developer Debugging" checked={settings.debug_mode === '1'} onChange={v => handleChange('debug_mode', v)} />
                           <div className="pt-6 border-t border-red-100 flex gap-4">
                              <button type="button" className="flex-1 py-4 bg-white border-2 border-red-100 text-red-600 font-black rounded-[20px] text-xs uppercase tracking-widest hover:bg-red-50 transition-all">Clear App Cache</button>
                              <button type="button" className="flex-1 py-4 bg-red-600 text-white font-black rounded-[20px] text-xs uppercase tracking-widest shadow-xl shadow-red-500/20 hover:bg-red-700 transition-all">Factory Reset</button>
                           </div>
                        </div>
                     </div>
                     <SettingInput label="System Locale" value={settings.locale || 'en-GH'} onChange={v => handleChange('locale', v)} />
                   </div>
                 )}
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const SettingInput = ({ label, type = 'text', value, onChange, placeholder }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block">{label}</label>
    <input 
      type={type} 
      value={value || ''} 
      onChange={e => onChange(e.target.value)} 
      placeholder={placeholder}
      className="w-full bg-gray-50 border-2 border-transparent rounded-[20px] px-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-bold text-[#553722] text-sm" 
    />
  </div>
);

const SettingTextarea = ({ label, value, onChange, rows, placeholder }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 block">{label}</label>
    <textarea 
      value={value || ''} 
      onChange={e => onChange(e.target.value)} 
      rows={rows}
      placeholder={placeholder}
      className="w-full bg-gray-50 border-2 border-transparent rounded-[24px] px-5 py-4 focus:border-[#6F4E37] focus:bg-white outline-none transition-all font-medium text-[#553722] text-sm resize-none" 
    />
  </div>
);

const SettingToggle = ({ id, label, sub, checked, onChange }: any) => (
  <div className="flex items-center justify-between p-5 bg-gray-50/50 rounded-2xl border border-gray-100 hover:bg-white transition-all group">
    <div className="flex-1">
       <label htmlFor={id} className="font-black text-[#553722] text-sm cursor-pointer block">{label}</label>
       {sub && <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{sub}</p>}
    </div>
    <div className="relative inline-block w-12 h-6 transition duration-200 ease-in">
      <input 
        type="checkbox" 
        id={id} 
        checked={checked} 
        onChange={e => onChange(e.target.checked)}
        className="peer absolute block w-6 h-6 rounded-full bg-white border-4 border-gray-200 appearance-none cursor-pointer checked:right-0 checked:border-[#6F4E37] transition-all duration-300" 
      />
      <label htmlFor={id} className="block overflow-hidden h-6 rounded-full bg-gray-200 cursor-pointer peer-checked:bg-[#6F4E37]/20 transition-all"></label>
    </div>
  </div>
);

export default Settings;
