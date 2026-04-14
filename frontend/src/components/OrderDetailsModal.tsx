import React, { useState } from 'react';
import { X, Printer, Undo2, Calendar, User, ShoppingBag, CreditCard, Star, Info, Smartphone, Banknote, AlertCircle } from 'lucide-react';
import { Sale, OrderItem, Customer, User as UserType } from '../types';
import RefundModal from './RefundModal';
import { api } from '../services/api';

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: Sale | null;
  items: OrderItem[];
  customer?: Customer | null;
  isAdmin?: boolean;
  user: UserType | null;
  onUpdate: () => void;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ 
  isOpen, onClose, sale, items, customer, isAdmin, user, onUpdate 
}) => {
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !sale) return null;

  const paymentDetails = sale.payment_details ? JSON.parse(sale.payment_details) : null;

  const getPaymentIcon = (method: string) => {
    if (method.includes('MoMo') || method.includes('Money')) return <Smartphone size={18} />;
    if (method === 'Cash') return <Banknote size={18} />;
    return <CreditCard size={18} />;
  };

  const handleCancelOrder = async () => {
    const reason = window.prompt('Please enter a reason for cancellation:');
    if (reason === null) return; // User cancelled prompt

    if (!window.confirm('Are you sure you want to cancel this order? All items will be restocked.')) return;

    setLoading(true);
    try {
      await api.cancelOrder(sale.sale_id);
      onUpdate();
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <RefundModal 
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        onSuccess={() => { onUpdate(); onClose(); }}
        sale={sale}
        items={items}
        user={user}
      />

      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 print:absolute print:inset-0 print:bg-white print:z-[9999] print:block print:p-0">
        <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl animate-scaleIn border border-gray-100 flex flex-col max-h-[90vh] print:max-w-none print:w-full print:h-auto print:max-h-none print:rounded-none print:border-none print:shadow-none print:bg-white">
          
          {/* Header */}
          <div className="p-8 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
            <div>
              <div className="flex items-center gap-3 mb-1">
                 <h2 className="text-2xl font-black text-[#553722]">Order #DG-{sale.sale_id}</h2>
                 <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                   sale.status === 'Completed' ? 'bg-green-100 text-green-600' : 
                   sale.status === 'Refunded' || sale.status === 'Partially Refunded' ? 'bg-orange-100 text-orange-600' : 
                   'bg-red-100 text-red-600'
                 }`}>
                   {sale.status}
                 </span>
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={14} /> {new Date(sale.date).toLocaleString()}
              </p>
            </div>
            <button onClick={onClose} className="p-2.5 bg-white text-gray-400 rounded-full hover:bg-gray-100 shadow-sm border border-gray-100 active:scale-90 transition-all">
              <X size={20} />
            </button>
          </div>

          <div className="p-8 overflow-y-auto flex-1 scrollbar-hide">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Staff & Customer Info */}
              <div className="space-y-4">
                 <div className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-gray-100 shadow-sm">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Cashier</p>
                      <p className="text-sm font-black text-[#553722]">{sale.cashier_name}</p>
                    </div>
                 </div>

                 <div className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-gray-100 shadow-sm">
                    <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
                      <Star size={20} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Customer</p>
                      <p className="text-sm font-black text-[#553722]">{sale.customer_name || 'Walk-in Customer'}</p>
                    </div>
                 </div>
              </div>

              {/* Payment Details Card */}
              <div className="p-6 bg-[#6F4E37] text-white rounded-[32px] shadow-xl shadow-[#6F4E37]/20 relative overflow-hidden">
                 <div className="relative z-10">
                    <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-4">Payment Method</p>
                    <div className="flex items-center gap-3 mb-6">
                       <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                          {getPaymentIcon(sale.payment_method)}
                       </div>
                       <span className="text-lg font-black">{sale.payment_method}</span>
                    </div>
                    
                    {paymentDetails && (
                      <div className="space-y-2 pt-4 border-t border-white/10">
                         {paymentDetails.transaction_id && (
                           <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-white/60 uppercase">Transaction ID</span>
                              <span>{paymentDetails.transaction_id}</span>
                           </div>
                         )}
                         {paymentDetails.phone && (
                           <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-white/60 uppercase">Phone</span>
                              <span>{paymentDetails.phone}</span>
                           </div>
                         )}
                         {paymentDetails.card_last_4 && (
                           <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-white/60 uppercase">Card</span>
                              <span>**** **** **** {paymentDetails.card_last_4}</span>
                           </div>
                         )}
                      </div>
                    )}
                 </div>
                 <div className="absolute -right-4 -bottom-4 opacity-10">
                    <CreditCard size={120} />
                 </div>
              </div>
            </div>

            {/* Items List */}
            <div className="mb-8">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Ordered Items</h3>
              <div className="bg-gray-50 rounded-3xl p-2 border border-gray-100">
                <table className="w-full text-left">
                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 overflow-hidden flex-shrink-0">
                               <img src={item.image || '/images/espresso.jpg'} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-black text-sm text-[#553722]">{item.name}</p>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.sizes || 'M'} · {item.quantity}x</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <p className="font-black text-sm text-[#6F4E37]">GH₵ {(item.price_at_sale * item.quantity).toFixed(2)}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals Summary */}
            <div className="bg-white p-6 rounded-[32px] border border-gray-100 space-y-3">
               <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <span>Subtotal</span>
                  <span className="text-[#553722]">GH₵ {sale.subtotal?.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <span>Tax (10%)</span>
                  <span className="text-[#553722]">GH₵ {sale.tax?.toFixed(2)}</span>
               </div>
               {sale.discount > 0 && (
                 <div className="flex justify-between text-xs font-bold text-green-600 uppercase tracking-widest">
                    <span>Discount</span>
                    <span>-GH₵ {sale.discount.toFixed(2)}</span>
                 </div>
               )}
               <div className="pt-3 border-t-2 border-dashed border-gray-100 flex justify-between items-end">
                  <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Total Amount</span>
                  <span className="text-3xl font-black text-[#553722] tracking-tighter leading-none">GH₵ {sale.total_amount.toFixed(2)}</span>
               </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="p-8 border-t border-gray-100 flex gap-4 bg-gray-50/50 print:hidden">
            <button 
              onClick={() => window.print()}
              disabled={loading}
              className="flex-1 py-4 bg-white border border-gray-200 text-gray-600 font-black rounded-2xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-100 transition-all shadow-sm"
            >
              <Printer size={16} /> Print Receipt
            </button>
            
            {isAdmin && (sale.status === 'Completed' || sale.status === 'Partially Refunded') && (
              <button 
                onClick={() => setIsRefundModalOpen(true)}
                disabled={loading}
                className="flex-1 py-4 bg-orange-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20"
              >
                <Undo2 size={16} /> Process Refund
              </button>
            )}

            {isAdmin && sale.status === 'Completed' && (
              <button 
                onClick={handleCancelOrder}
                disabled={loading}
                className="px-6 py-4 bg-red-50 text-red-500 font-black rounded-2xl text-xs uppercase tracking-widest hover:bg-red-100 transition-all flex items-center gap-2"
              >
                <AlertCircle size={16} /> {loading ? '...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetailsModal;
