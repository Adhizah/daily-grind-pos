import React, { useState } from 'react';
import { X, Printer, CheckCircle2, Coffee, Share2 } from 'lucide-react';
import { CartItem, User, Customer } from '../types';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  subtotal: number;
  tax: number;
  discount?: number;
  total: number;
  user: User | null;
  customer?: Customer | null;
  saleId?: number;
  paymentMethod: string;
  paymentDetails?: any;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  cart,
  subtotal,
  tax,
  discount = 0,
  total,
  user,
  customer,
  saleId,
  paymentMethod,
  paymentDetails
}) => {
  const [shareStatus, setShareStatus] = useState('');

  if (!isOpen) return null;

  const handleShareReceipt = async () => {
    const receiptText = `
Daily Grind Coffee - Receipt
Order #DG-${saleId || '0000'}
------------------------
${cart.map(item => `${item.name} (${item.size}) x${item.quantity} - GH₵ ${(item.price * item.quantity).toFixed(2)}`).join('\n')}
------------------------
Subtotal: GH₵ ${subtotal.toFixed(2)}
Tax (10%): GH₵ ${tax.toFixed(2)}${discount > 0 ? `\nDiscount: -GH₵ ${discount.toFixed(2)}` : ''}
Total: GH₵ ${total.toFixed(2)}
Payment Method: ${paymentMethod}${paymentDetails?.transaction_id ? `\nTransaction ID: ${paymentDetails.transaction_id}` : ''}${paymentDetails?.card_last_4 ? `\nCard: **** **** **** ${paymentDetails.card_last_4}` : ''}
Cashier: ${user?.username}${customer ? `\nCustomer: ${customer.name}` : ''}
------------------------
Thank you for your visit!
    `.trim();

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Daily Grind Receipt',
          text: receiptText,
        });
      } catch (err) {
        console.error('Error sharing', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(receiptText);
        setShareStatus('Copied to clipboard!');
        setTimeout(() => setShareStatus(''), 2000);
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn print:absolute print:inset-0 print:z-[9999] print:bg-white print:block print:p-0">
      <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl animate-scaleIn flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:w-full print:h-auto print:max-w-none print:rounded-none print:border-none print:bg-white">
        {/* Header (Sticky) */}
        <div className="bg-[#6F4E37] p-6 text-white text-center relative flex-shrink-0 print:bg-transparent print:text-black">
          <div className="absolute top-4 right-4 flex gap-2 print:hidden">
            <button 
              onClick={handleShareReceipt}
              title="Share Receipt"
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <Share2 size={20} />
            </button>
            <button 
              onClick={onClose}
              title="Close"
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          {shareStatus && (
            <div className="absolute top-16 right-4 bg-black/50 text-white text-xs py-1 px-2 rounded-md animate-fadeIn">
              {shareStatus}
            </div>
          )}
          
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-white/20 mt-4">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-xl font-black">Payment Success!</h2>
          <p className="text-white/60 font-bold uppercase tracking-widest text-xs mt-1">Order #DG-{saleId || '0000'}</p>
        </div>

        {/* Scrollable Receipt Content */}
        <div className="p-8 overflow-y-auto flex-1 scrollbar-hide print:overflow-visible print:p-0 print:block print:h-auto print:flex-none">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
               <Coffee size={32} className="text-[#6F4E37]" />
            </div>
            <h3 className="text-xl font-black text-[#553722]">Daily Grind Coffee</h3>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Accra Mall, Ghana</p>
          </div>

          {customer && (
            <div className="mb-6 p-3 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Customer</p>
              <p className="font-black text-[#553722] text-sm">{customer.name}</p>
            </div>
          )}

          {/* Items List */}
          <div className="space-y-4 mb-6">
            {cart.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-sm">
                <div className="flex-1 pr-4">
                  <p className="font-black text-[#553722]">{item.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    {item.size} · {item.quantity}x GH₵ {item.price.toFixed(2)}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold">Sugar: {item.sugar} · Ice: {item.ice}</p>
                </div>
                <p className="font-black text-[#6F4E37]">GH₵ {(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          {/* Totals Section */}
          <div className="border-t-2 border-dashed border-gray-100 pt-6 space-y-3 mb-6">
             <div className="flex justify-between text-sm">
               <span className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Subtotal</span>
               <span className="font-black text-[#553722]">GH₵ {subtotal.toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-sm">
               <span className="font-bold text-gray-400 uppercase tracking-widest text-[10px]">Tax (10%)</span>
               <span className="font-black text-[#553722]">GH₵ {tax.toFixed(2)}</span>
             </div>
             {discount > 0 && (
               <div className="flex justify-between text-sm text-green-600">
                 <span className="font-bold uppercase tracking-widest text-[10px]">Discount</span>
                 <span className="font-black">-GH₵ {discount.toFixed(2)}</span>
               </div>
             )}
             <div className="flex justify-between items-end pt-2 border-t border-gray-50 mt-2">
               <span className="font-black text-gray-400 text-lg uppercase tracking-tighter leading-none">Total</span>
               <span className="text-3xl font-black text-[#6F4E37] tracking-tighter leading-none">GH₵ {total.toFixed(2)}</span>
             </div>
          </div>

          <div className="bg-gray-50 rounded-3xl p-5 space-y-3 mb-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Payment Method</p>
                <p className="font-black text-[#553722]">{paymentMethod}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Cashier</p>
                <p className="font-black text-[#553722]">{user?.username}</p>
              </div>
            </div>
            
            {(paymentDetails?.transaction_id || paymentDetails?.card_last_4 || paymentDetails?.phone) && (
              <div className="pt-3 border-t border-gray-100">
                {paymentDetails.phone && (
                  <div className="flex justify-between">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Phone</span>
                    <span className="text-[11px] font-black text-[#553722]">{paymentDetails.phone}</span>
                  </div>
                )}
                {paymentDetails.transaction_id && (
                  <div className="flex justify-between">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Transaction ID</span>
                    <span className="text-[11px] font-black text-[#553722]">{paymentDetails.transaction_id}</span>
                  </div>
                )}
                {paymentDetails.card_last_4 && (
                  <div className="flex justify-between">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Card Number</span>
                    <span className="text-[11px] font-black text-[#553722]">**** **** **** {paymentDetails.card_last_4}</span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="text-center mt-6">
             <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Thank you for your visit!</p>
             <p className="text-[10px] text-gray-300 mt-1">Please come again</p>
          </div>
        </div>
        
        {/* Footer (Sticky Print Button) */}
        <div className="p-6 bg-white border-t border-gray-50 flex-shrink-0 print:hidden">
          <button 
            onClick={() => window.print()}
            className="w-full py-4 rounded-[20px] bg-[#6F4E37] text-white font-black text-sm flex items-center justify-center gap-3 hover:bg-[#553722] shadow-xl shadow-[#6F4E37]/20 transition-all active:scale-95"
          >
            <Printer size={18} />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
