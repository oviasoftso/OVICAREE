import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Product, InventoryItem } from '../../types';

interface CartItemProps {
  item: {
    id: string;
    product: Product;
    inventory: InventoryItem;
    quantity: number;
  };
  updateQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
}

export function CartItem({ item, updateQuantity, remove }: CartItemProps & { key?: string }) {
  return (
    <article className="p-4 border border-slate-100 rounded-2xl hover:border-teal-200 flex items-center justify-between transition-all bg-white shadow-sm hover:shadow-md">
      <div className="flex items-center gap-4">
        <div className="font-extrabold text-[10px] px-2 py-1.5 rounded-lg bg-slate-50 font-mono text-teal-800 border border-slate-100 shadow-inner">
          {item.inventory.batch_number}
        </div>
        <div>
          <h5 className="font-bold text-slate-800 text-sm flex items-center gap-2 leading-tight">
            {item.product.name}
            {item.product.requires_prescription && (
              <span className="text-[9px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full border border-violet-100">Rx</span>
            )}
          </h5>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2 font-medium">
            <span>{item.product.dosage_form} &middot; {item.product.strength}</span>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <span className="text-amber-600 font-bold">Exp: {item.inventory.expiry_date}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl select-none">
          <button
            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
            className="w-7 h-7 rounded-lg bg-white shadow-sm text-slate-700 hover:text-teal-600 transition flex items-center justify-center"
          >
            <Minus size={12} strokeWidth={3} />
          </button>
          <span className="font-bold text-slate-800 text-sm w-6 text-center font-mono">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
            className="w-7 h-7 rounded-lg bg-white shadow-sm text-slate-700 hover:text-teal-600 transition flex items-center justify-center"
          >
            <Plus size={12} strokeWidth={3} />
          </button>
        </div>

        <div className="text-right min-w-[80px]">
          <div className="font-bold text-sm font-mono text-slate-900 leading-none">
            ${(item.product.selling_price * item.quantity).toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">
            ${item.product.selling_price.toFixed(2)} ea
          </span>
        </div>

        <button
          onClick={() => remove(item.product.id)}
          className="text-slate-300 hover:text-rose-500 p-2 rounded-xl hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
