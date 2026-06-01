import React from 'react';
import { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  totalQty: number;
  onClick: () => void;
}

export function ProductCard({ product, totalQty, onClick }: ProductCardProps & { key?: string }) {
  const isLowStock = totalQty > 0 && totalQty <= product.reorder_level;
  const isOutOfStock = totalQty === 0;

  return (
    <article
      onClick={onClick}
      className={`p-4 bg-white border rounded-3xl transition-all flex flex-col justify-between group h-full shadow-sm hover:shadow-xl hover:-translate-y-1 ${
        isOutOfStock
          ? 'opacity-60 border-slate-100 cursor-not-allowed'
          : 'border-slate-100 hover:border-teal-500 cursor-pointer'
      } ${isLowStock ? 'bg-amber-50/30 border-amber-100' : ''}`}
    >
      <div>
        <div className="flex justify-between items-start mb-3">
          <span className="text-[10px] font-bold text-slate-300 font-mono tracking-tight group-hover:text-teal-600 transition-colors">
            {product.sku}
          </span>
          {product.requires_prescription && (
            <span className="text-[9px] font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full uppercase tracking-wider border border-violet-200 shadow-sm">
              Rx Only
            </span>
          )}
        </div>

        <h4 className="font-bold text-slate-800 text-sm group-hover:text-teal-900 leading-snug transition-colors">
          {product.name}
        </h4>
        <p className="text-[11px] text-slate-400 font-medium italic mt-1 truncate">
          {product.generic_name}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
        <div className="font-black text-base text-slate-900 font-mono">
          ${product.selling_price.toFixed(2)}
        </div>

        {isOutOfStock ? (
          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100 uppercase">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-200 font-mono shadow-inner">
            Low: {totalQty}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 font-mono shadow-inner">
            {totalQty} Units
          </span>
        )}
      </div>
    </article>
  );
}
