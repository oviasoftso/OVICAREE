import React from 'react';
import { Sparkles } from 'lucide-react';

interface CheckoutSummaryProps {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  cashReceived: number | string;
  balanceDue: number;
  onCheckout: () => void;
  disabled: boolean;
}

export function CheckoutSummary({
  subtotal,
  discount,
  tax,
  total,
  paymentMethod,
  cashReceived,
  balanceDue,
  onCheckout,
  disabled
}: CheckoutSummaryProps) {
  return (
    <div className="p-6 bg-slate-50/80 rounded-3xl border border-slate-100 shadow-inner">
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Subtotal</span>
          <span className="font-mono text-slate-700">${subtotal.toFixed(2)}</span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between text-xs font-bold text-rose-500">
            <span>Promotional Discount</span>
            <span className="font-mono">-${discount.toFixed(2)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Tax (VAT)</span>
          <span className="font-mono text-slate-700">${tax.toFixed(2)}</span>
        </div>

        {paymentMethod === 'Cash' && typeof cashReceived === 'number' && cashReceived > 0 && (
          <div className="flex items-center justify-between text-[11px] font-bold text-teal-600 bg-teal-50 px-3 py-2 rounded-xl border border-teal-100">
            <span>Change to Return</span>
            <span className="font-mono text-sm">${balanceDue.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-8 pb-2 border-b border-slate-200">
        <span className="text-sm font-black text-slate-900 uppercase tracking-tight">Total Amount</span>
        <span className="text-3xl font-black text-teal-900 font-mono tracking-tighter">
          ${total.toFixed(2)}
        </span>
      </div>

      <button
        onClick={onCheckout}
        disabled={disabled}
        className="w-full py-4 bg-teal-900 hover:bg-teal-950 text-white font-black rounded-2xl shadow-xl shadow-teal-900/20 hover:shadow-2xl hover:shadow-teal-900/30 disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-widest leading-none group"
      >
        <Sparkles size={18} className="group-hover:animate-spin" />
        Complete Transaction
      </button>
    </div>
  );
}
