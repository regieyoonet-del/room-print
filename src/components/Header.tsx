/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CompanyProfile } from '../types';
import {
  Printer,
  ShoppingCart,
  Settings,
  Repeat,
  History,
  LayoutGrid,
  Building2,
  LogOut,
  ShieldAlert,
  Sliders
} from 'lucide-react';

interface HeaderProps {
  companies: CompanyProfile[];
  selectedCompany: CompanyProfile;
  onCompanyChange: (company: CompanyProfile) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onCartToggle: () => void;
  userRole: 'admin' | 'client';
  onLogout: () => void;
}

export default function Header({
  companies,
  selectedCompany,
  onCompanyChange,
  activeTab,
  setActiveTab,
  cartCount,
  onCartToggle,
  userRole,
  onLogout
}: HeaderProps) {
  return (
    <header className="bg-white border-b-2 border-black sticky top-0 z-40">
      {/* Top Banner: Minimal Black Accent Bar */}
      <div className="bg-black text-white text-[10px] uppercase font-mono tracking-widest py-1 px-4 flex justify-between items-center sm:px-8">
        <span>Room Print — Corporate Printing &amp; Uniforms Hub</span>
        <div className="flex items-center gap-4">
          <span className="hidden md:inline">EST. 2020 / SECURE B2B LAYER V2.6</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 hover:text-gray-300 transition-colors font-mono font-bold uppercase text-[10px] cursor-pointer"
            id="header-logout-btn"
          >
            <LogOut className="w-3 h-3" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Branding Bar */}
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-5 sm:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand Typography */}
        <div className="flex items-center space-x-3 select-none">
          <div className="bg-black text-white p-2 border border-black flex items-center justify-center font-bold font-mono text-xl tracking-tight leading-none rounded-xl">
            RP
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tighter uppercase text-black leading-none">
              Room Print
            </h1>
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">
              B2B Ordering Hub
            </span>
          </div>
        </div>

        {/* Company Selector & Cart Action */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {userRole === 'admin' ? (
            /* Admin gets a clean static admin portal badge */
            <div className="flex items-center space-x-2 bg-neutral-900 border border-neutral-900 px-3 py-1.5 w-full md:w-56 rounded-xl">
              <Sliders className="w-4 h-4 text-white shrink-0" />
              <div className="flex-1 min-w-0">
                <label className="block text-[8px] uppercase tracking-wider text-neutral-400 font-mono leading-none font-bold">
                  System Admin
                </label>
                <span className="block text-[10px] font-black text-white truncate mt-0.5 uppercase tracking-wide">
                  Authorized Panel
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* Client is locked to their own company profile strictly */}
              <div className="flex items-center space-x-2.5 bg-gray-50 border border-gray-200 px-3.5 py-2 w-full md:w-64">
                <Building2 className="w-4.5 h-4.5 text-black shrink-0" />
                <div className="flex-1 min-w-0">
                  <label className="block text-[7.5px] uppercase tracking-wider text-gray-400 font-mono leading-none font-bold">
                    Secure Client Portal
                  </label>
                  <span className="block text-xs font-black text-black truncate mt-0.5 uppercase">
                    {selectedCompany.name}
                  </span>
                </div>
              </div>

              <button
                onClick={onCartToggle}
                className="relative border border-black bg-white p-2.5 text-black hover:bg-black hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0 rounded-xl"
                aria-label="Toggle Shopping Cart"
                id="cart-toggle-btn"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[9px] font-mono border border-white font-extrabold w-5 h-5 flex items-center justify-center rounded-full shadow-md">
                    {cartCount}
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-t border-gray-100 max-w-7xl mx-auto px-4 sm:px-8">
        <nav className="flex overflow-x-auto space-x-1 no-scrollbar pt-1">
          {/* Admin Tab is injected first for admin users */}
          {userRole === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-2 py-3 px-4 font-sans text-xs uppercase tracking-wider font-extrabold transition-all border-b-2 whitespace-nowrap focus:outline-none cursor-pointer ${
                activeTab === 'admin'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-400 hover:text-black hover:border-gray-200'
              }`}
              id="tab-btn-admin"
            >
              <Sliders className="w-3.5 h-3.5 text-black" />
              <span>Admin Center</span>
            </button>
          )}

          {[
            ...(userRole !== 'admin' ? [
              { id: 'catalog', label: 'Order Catalog', icon: LayoutGrid },
              { id: 'reorder', label: 'Quick Reorder', icon: Repeat },
              { id: 'history', label: 'Order History', icon: History }
            ] : []),
            ...(userRole === 'admin' ? [{ id: 'sync', label: 'Google Sheets Sync', icon: Settings }] : [])
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-4 font-sans text-xs uppercase tracking-wider font-bold transition-all border-b-2 whitespace-nowrap focus:outline-none cursor-pointer ${
                  isActive
                    ? 'border-black text-black'
                    : 'border-transparent text-gray-400 hover:text-black hover:border-gray-200'
                }`}
                id={`tab-btn-${tab.id}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
