/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, CartItem } from '../types';
import { Check, Plus, AlertCircle, Sparkles, SlidersHorizontal, Heart } from 'lucide-react';
import ProductDetailsPage from './ProductDetailsPage';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}

export default function ProductCatalog({ products, onAddToCart }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [configuringId, setConfiguringId] = useState<string | null>(null);
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<Product | null>(null);

  // Favorites state persisted in localStorage
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    const cached = localStorage.getItem('rp_product_favorites');
    return cached ? JSON.parse(cached) : {};
  });

  useEffect(() => {
    localStorage.setItem('rp_product_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  // Configuration States (keyed by product ID for simple state handling)
  const [qtys, setQtys] = useState<Record<string, number>>({});
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [colors, setColors] = useState<Record<string, string>>({});
  const [customDetails, setCustomDetails] = useState<Record<string, Record<string, string>>>({});
  const [addedNotification, setAddedNotification] = useState<string | null>(null);

  const categories = ['All', 'Uniforms', 'IDs & Accessories', 'Print Materials', 'Promo Items'];

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const handleStartConfigure = (product: Product) => {
    setConfiguringId(product.id);
    // Initialize default values if not already set
    if (!qtys[product.id]) {
      setQtys(prev => ({ ...prev, [product.id]: product.minQuantity }));
    }
    if (product.sizeOptions && !sizes[product.id]) {
      setSizes(prev => ({ ...prev, [product.id]: product.sizeOptions![0] }));
    }
    if (product.colorOptions && !colors[product.id]) {
      setColors(prev => ({ ...prev, [product.id]: product.colorOptions![0] }));
    }
    if (product.customFields) {
      const defaults: Record<string, string> = {};
      product.customFields.forEach(field => {
        if (field.type === 'select' && field.options) {
          defaults[field.label] = field.options[0];
        } else {
          defaults[field.label] = '';
        }
      });
      setCustomDetails(prev => ({ ...prev, [product.id]: defaults }));
    }
  };

  const handleCustomFieldChange = (productId: string, label: string, value: string) => {
    setCustomDetails(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        [label]: value
      }
    }));
  };

  const handleAdd = (product: Product) => {
    const qty = qtys[product.id] || product.minQuantity;
    if (qty < product.minQuantity) {
      alert(`Minimum order quantity for this item is ${product.minQuantity} ${product.unit}.`);
      return;
    }

    onAddToCart({
      product,
      quantity: qty,
      selectedSize: product.sizeOptions ? (sizes[product.id] || product.sizeOptions[0]) : undefined,
      selectedColor: product.colorOptions ? (colors[product.id] || product.colorOptions[0]) : undefined,
      customDetails: customDetails[product.id] || {}
    });

    // Reset configuring and show toast
    setConfiguringId(null);
    setAddedNotification(product.name);
    setTimeout(() => {
      setAddedNotification(null);
    }, 2500);
  };

  return (
    <div className="space-y-8">
      {/* Category Header Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-black pb-4">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-tight text-black">Product Catalog</h2>
          <p className="text-xs text-gray-500 font-mono">Select repeatable corporate products &amp; custom uniforms</p>
        </div>
        
        {/* Horizontal Category Scroll */}
        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-1">
          <SlidersHorizontal className="w-4 h-4 text-black mr-2 shrink-0 hidden md:inline" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-sans uppercase font-bold tracking-wider border transition-all whitespace-nowrap focus:outline-none cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-gray-500 border-gray-200 hover:text-black hover:border-black'
              }`}
              id={`cat-filter-${cat.replace(/\s+/g, '-').toLowerCase()}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Adding Notification Banner */}
      {addedNotification && (
        <div className="fixed bottom-6 right-6 bg-black text-white px-5 py-3.5 border border-white font-sans text-xs uppercase font-bold tracking-widest shadow-xl flex items-center space-x-3 z-50 animate-fade-in animate-bounce">
          <Check className="w-4 h-4 text-white shrink-0" />
          <span>Added "{addedNotification}" to order!</span>
        </div>
      )}

      {/* Grid of Products */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map((product) => {
          const isConfiguring = configuringId === product.id;
          const currentQty = qtys[product.id] || product.minQuantity;
          const isUnderMOQ = currentQty < product.minQuantity;

          return (
            <div
              key={product.id}
              className={`rounded-3xl overflow-hidden bg-white flex flex-col transition-all duration-300 relative border border-gray-100 group shadow-sm hover:shadow-lg ${
                isConfiguring ? 'ring-2 ring-black' : ''
              }`}
              id={`product-card-${product.id}`}
            >
              {/* Product Image Section with Solid Grey Background and Heart Accent */}
              <div
                onClick={() => setSelectedProductForDetails(product)}
                className="bg-[#edf0f3] aspect-square rounded-[22px] m-3.5 relative flex items-center justify-center overflow-hidden transition-all group-hover:bg-[#e4e7ea] cursor-pointer"
              >
                {product.imageUrl.startsWith('http') ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-5xl select-none">{product.imageUrl}</div>
                )}

                {/* Popular Badge */}
                {product.frequentlyOrdered && (
                  <span className="absolute top-3 left-3 bg-black text-white text-[9px] font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-full uppercase z-10">
                    B2B Best-Seller
                  </span>
                )}

                {/* Circular Heart Button */}
                <button
                  onClick={(e) => toggleFavorite(product.id, e)}
                  className="absolute top-3 right-3 bg-white hover:bg-neutral-50 rounded-full p-2 shadow-md hover:scale-110 active:scale-95 transition-transform cursor-pointer z-10 flex items-center justify-center border border-gray-100"
                  aria-label="Toggle Favorite"
                  id={`fav-btn-${product.id}`}
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      favorites[product.id]
                        ? 'fill-red-500 text-red-500'
                        : 'text-gray-400 group-hover:text-gray-600'
                    }`}
                  />
                </button>
              </div>

              {/* Product Info Section */}
              <div className="px-5 pb-5 pt-1.5 flex-1 flex flex-col justify-between space-y-4">
                <div onClick={() => setSelectedProductForDetails(product)} className="space-y-2 cursor-pointer">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-gray-400 font-bold">
                      {product.category}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      MOQ: <strong className="text-black">{product.minQuantity} {product.unit}</strong>
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-gray-800 line-clamp-2 min-h-[40px] leading-snug tracking-tight group-hover:text-black transition-colors">
                    {product.name}
                  </h3>

                  {/* B2B Negotiated Price vs Original Retail Price */}
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-black tracking-tight">
                      ${product.basePrice.toFixed(2)}
                    </span>
                    <span className="text-xs text-red-500/80 line-through font-mono font-bold">
                      ${(product.originalPrice || product.basePrice * 1.8).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono ml-auto">
                      /{product.unit}
                    </span>
                  </div>
                </div>

                {/* Stock allocation limit progress bar matching reference image style */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
                  <div className="flex-1 bg-gray-200 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#18181b] h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${((product.saleCount || 5) / (product.saleLimit || 10)) * 100}%`
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-gray-500 font-mono whitespace-nowrap">
                    {product.saleCount || 5}/{product.saleLimit || 10} Sale
                  </span>
                </div>

                {/* Configuration Panel or Buy Trigger Button */}
                {isConfiguring ? (
                  <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 space-y-4 animate-slide-up">
                    <div className="space-y-3.5">
                      {/* Size Selector */}
                      {product.sizeOptions && (
                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-black font-bold font-mono mb-1">
                            Select Size:
                          </label>
                          <div className="flex flex-wrap gap-1">
                            {product.sizeOptions.map((sz) => (
                              <button
                                key={sz}
                                onClick={() => setSizes(prev => ({ ...prev, [product.id]: sz }))}
                                className={`px-2 py-1 text-[10px] font-mono font-bold border rounded-md transition-all ${
                                  sizes[product.id] === sz
                                    ? 'bg-black text-white border-black'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-black'
                                }`}
                                id={`size-opt-${product.id}-${sz}`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Color Selector */}
                      {product.colorOptions && (
                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-black font-bold font-mono mb-1">
                            Color Accent:
                          </label>
                          <select
                            value={colors[product.id] || product.colorOptions[0]}
                            onChange={(e) => setColors(prev => ({ ...prev, [product.id]: e.target.value }))}
                            className="w-full bg-white border border-gray-200 text-xs px-2.5 py-1.5 rounded-md font-sans text-black focus:border-black focus:outline-none"
                            id={`color-select-${product.id}`}
                          >
                            {product.colorOptions.map((col) => (
                              <option key={col} value={col}>
                                {col}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Custom Fields Inputs */}
                      {product.customFields?.map((field) => (
                        <div key={field.name}>
                          <label className="block text-[9px] uppercase tracking-wider text-black font-bold font-mono mb-0.5">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          {field.type === 'select' ? (
                            <select
                              value={customDetails[product.id]?.[field.label] || ''}
                              onChange={(e) => handleCustomFieldChange(product.id, field.label, e.target.value)}
                              className="w-full bg-white border border-gray-200 text-xs px-2.5 py-1.5 rounded-md text-black focus:border-black focus:outline-none"
                              id={`custom-select-${product.id}-${field.name}`}
                            >
                              {field.options?.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : field.type === 'textarea' ? (
                            <textarea
                              value={customDetails[product.id]?.[field.label] || ''}
                              onChange={(e) => handleCustomFieldChange(product.id, field.label, e.target.value)}
                              placeholder={field.placeholder}
                              rows={3}
                              className="w-full bg-white border border-gray-200 text-xs p-2 rounded-md text-black focus:border-black focus:outline-none font-mono resize-none leading-normal"
                              id={`custom-textarea-${product.id}-${field.name}`}
                            />
                          ) : (
                            <input
                              type="text"
                              value={customDetails[product.id]?.[field.label] || ''}
                              onChange={(e) => handleCustomFieldChange(product.id, field.label, e.target.value)}
                              placeholder={field.placeholder}
                              className="w-full bg-white border border-gray-200 text-xs px-2.5 py-1.5 rounded-md text-black focus:border-black focus:outline-none"
                              id={`custom-input-${product.id}-${field.name}`}
                            />
                          )}
                        </div>
                      ))}

                      {/* Quantity Selector with MOQ validation */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-[9px] uppercase tracking-wider text-black font-bold font-mono">
                            Quantity ({product.unit}):
                          </label>
                          {isUnderMOQ && (
                            <span className="text-[9px] text-red-500 font-mono flex items-center gap-1 font-bold">
                              <AlertCircle className="w-3 h-3 shrink-0" />
                              Under MOQ
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => setQtys(prev => {
                              const val = Math.max(product.minQuantity, currentQty - 1);
                              return { ...prev, [product.id]: val };
                            })}
                            disabled={currentQty <= product.minQuantity}
                            className="bg-white border border-gray-200 rounded-md text-black px-2.5 py-1 text-xs font-bold font-mono hover:bg-black hover:text-white disabled:opacity-30 cursor-pointer"
                            id={`qty-minus-${product.id}`}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            value={currentQty}
                            min={product.minQuantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setQtys(prev => ({ ...prev, [product.id]: val }));
                            }}
                            className={`w-14 bg-white border rounded-md p-1 text-center font-mono font-bold text-xs focus:outline-none ${
                              isUnderMOQ ? 'border-red-500 text-red-500' : 'border-gray-200 focus:border-black'
                            }`}
                            id={`qty-input-${product.id}`}
                          />
                          <button
                            onClick={() => setQtys(prev => ({ ...prev, [product.id]: currentQty + 1 }))}
                            className="bg-white border border-gray-200 rounded-md text-black px-2.5 py-1 text-xs font-bold font-mono hover:bg-black hover:text-white cursor-pointer"
                            id={`qty-plus-${product.id}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => setConfiguringId(null)}
                        className="flex-1 bg-white border border-gray-200 text-gray-500 rounded-lg py-2 text-xs uppercase font-bold tracking-wider hover:text-black hover:border-black transition-colors cursor-pointer text-center"
                        id={`cancel-config-${product.id}`}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleAdd(product)}
                        disabled={isUnderMOQ}
                        className="flex-1 bg-black text-white border border-black rounded-lg py-2 text-xs uppercase font-bold tracking-wider hover:bg-white hover:text-black transition-all cursor-pointer text-center disabled:opacity-40"
                        id={`add-config-to-cart-${product.id}`}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleStartConfigure(product)}
                    className="w-full bg-white border border-black text-black rounded-xl py-2.5 px-4 text-xs uppercase font-extrabold tracking-wider hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    id={`configure-btn-${product.id}`}
                  >
                    <span>Configure Order</span>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {selectedProductForDetails && (
        <ProductDetailsPage
          product={selectedProductForDetails}
          onClose={() => setSelectedProductForDetails(null)}
          onEdit={(product) => {
            setSelectedProductForDetails(null);
            handleStartConfigure(product);
          }}
          editLabel="Configure Order"
        />
      )}
    </div>
  );
}
