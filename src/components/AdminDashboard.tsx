/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, CompanyProfile, Order } from '../types';
import {
  Users,
  Grid,
  ClipboardList,
  UserPlus,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  Package,
  Search,
  Building,
  Key,
  DollarSign,
  AlertCircle,
  Lock,
  Layers,
  Heart,
  ArrowRight
} from 'lucide-react';
import ClientDashboardModal from './ClientDashboardModal';

interface AdminDashboardProps {
  products: Product[];
  companies: CompanyProfile[];
  orders: Order[];
  onAddCompany: (co: CompanyProfile) => void;
  onUpdateCompany: (co: CompanyProfile) => void;
  onUpdateProducts: (products: Product[]) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onSimulateClient: (companyId: string) => void;
}

export default function AdminDashboard({
  products,
  companies,
  orders,
  onAddCompany,
  onUpdateCompany,
  onUpdateProducts,
  onUpdateOrders,
  onSimulateClient
}: AdminDashboardProps) {
  const [adminTab, setAdminTab] = useState<'clients' | 'orders'>('clients');
  
  // Search & Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Selected Dashboard Company state
  const [selectedDashboardCompany, setSelectedDashboardCompany] = useState<CompanyProfile | null>(null);

  const currentCompany = React.useMemo(() => {
    if (!selectedDashboardCompany) return null;
    return companies.find(c => c.id === selectedDashboardCompany.id) || selectedDashboardCompany;
  }, [companies, selectedDashboardCompany]);

  // ----------------------------------------------------
  // CLIENT MANAGEMENT FORM
  // ----------------------------------------------------
  const [editingClient, setEditingClient] = useState<CompanyProfile | null>(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientForm, setClientForm] = useState<Omit<CompanyProfile, 'id'>>({
    name: '',
    username: '',
    passcode: '',
    deliveryAddress: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    poRequired: false,
    enabledProductIds: []
  });

  const handleOpenNewClient = () => {
    setEditingClient(null);
    setClientForm({
      name: '',
      username: '',
      passcode: '',
      deliveryAddress: '',
      contactPerson: '',
      contactEmail: '',
      contactPhone: '',
      poRequired: false,
      enabledProductIds: products.map(p => p.id) // default all products enabled
    });
    setShowClientForm(true);
  };

  const handleOpenEditClient = (co: CompanyProfile) => {
    setEditingClient(co);
    setClientForm({
      name: co.name,
      logoUrl: co.logoUrl || '',
      username: co.username || '',
      passcode: co.passcode || '',
      deliveryAddress: co.deliveryAddress,
      contactPerson: co.contactPerson,
      contactEmail: co.contactEmail,
      contactPhone: co.contactPhone,
      poRequired: co.poRequired,
      enabledProductIds: co.enabledProductIds || products.map(p => p.id)
    });
    setShowClientForm(true);
  };

  const handleSaveClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name || !clientForm.username || !clientForm.passcode) {
      alert('Please fill in Name, Username, and Passcode.');
      return;
    }

    if (editingClient) {
      onUpdateCompany({
        ...editingClient,
        ...clientForm,
        username: clientForm.username.trim().toLowerCase(),
        enabledProductIds: clientForm.enabledProductIds || editingClient.enabledProductIds
      });
    } else {
      onAddCompany({
        id: `co-${Date.now()}`,
        name: clientForm.name,
        logoUrl: clientForm.logoUrl || '',
        deliveryAddress: clientForm.deliveryAddress || 'Standard Office St, CA 94000',
        contactPerson: clientForm.contactPerson || 'Manager Representative',
        contactEmail: clientForm.contactEmail || 'office@client.com',
        contactPhone: clientForm.contactPhone || '+1 555-000-0000',
        poRequired: clientForm.poRequired,
        username: clientForm.username.trim().toLowerCase(),
        passcode: clientForm.passcode,
        enabledProductIds: clientForm.enabledProductIds || products.map(p => p.id)
      });
    }
    setShowClientForm(false);
    setEditingClient(null);
  };

  // ----------------------------------------------------
  // PRODUCT MANAGEMENT FORM
  // ----------------------------------------------------
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>({
    name: '',
    category: 'Uniforms',
    description: '',
    imageUrl: '',
    basePrice: 10.00,
    originalPrice: 20.00,
    minQuantity: 10,
    unit: 'pcs',
    saleCount: 5,
    saleLimit: 10,
    frequentlyOrdered: false
  });

  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'Uniforms',
      description: '',
      imageUrl: '',
      basePrice: 12.00,
      originalPrice: 25.00,
      minQuantity: 10,
      unit: 'pcs',
      saleCount: 5,
      saleLimit: 10,
      frequentlyOrdered: false
    });
    setShowProductForm(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      description: prod.description,
      imageUrl: prod.imageUrl,
      basePrice: prod.basePrice,
      originalPrice: prod.originalPrice || prod.basePrice * 1.8,
      minQuantity: prod.minQuantity,
      unit: prod.unit,
      saleCount: prod.saleCount || 5,
      saleLimit: prod.saleLimit || 10,
      frequentlyOrdered: !!prod.frequentlyOrdered
    });
    setShowProductForm(true);
  };

  const handleSaveProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.imageUrl) {
      alert('Please fill in Product Name and Image URL / Symbol.');
      return;
    }

    let updatedProducts = [...products];

    if (editingProduct) {
      updatedProducts = products.map(p =>
        p.id === editingProduct.id
          ? { ...editingProduct, ...productForm }
          : p
      );
    } else {
      const newProd: Product = {
        ...productForm,
        id: `prod-${Date.now()}`
      };
      updatedProducts.push(newProd);

      // Automatically enable this new product for all existing companies too
      companies.forEach(co => {
        const ids = co.enabledProductIds ? [...co.enabledProductIds, newProd.id] : [newProd.id];
        onUpdateCompany({ ...co, enabledProductIds: ids });
      });
    }

    onUpdateProducts(updatedProducts);
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to remove this product from the master catalog?')) {
      const updated = products.filter(p => p.id !== productId);
      onUpdateProducts(updated);

      // Clean up company lists
      companies.forEach(co => {
        if (co.enabledProductIds) {
          const filtered = co.enabledProductIds.filter(id => id !== productId);
          onUpdateCompany({ ...co, enabledProductIds: filtered });
        }
      });
    }
  };

  // ----------------------------------------------------
  // ALLOCATION MANAGEMENT
  // ----------------------------------------------------
  const [selectedAllocCompanyId, setSelectedAllocCompanyId] = useState<string>(
    companies[0]?.id || ''
  );

  const selectedAllocCompany = companies.find(c => c.id === selectedAllocCompanyId);

  const handleToggleProductAllocation = (productId: string) => {
    if (!selectedAllocCompany) return;

    let currentList = selectedAllocCompany.enabledProductIds || products.map(p => p.id);
    if (currentList.includes(productId)) {
      currentList = currentList.filter(id => id !== productId);
    } else {
      currentList = [...currentList, productId];
    }

    onUpdateCompany({
      ...selectedAllocCompany,
      enabledProductIds: currentList
    });
  };

  const handleToggleAllAllocation = (enableAll: boolean) => {
    if (!selectedAllocCompany) return;

    onUpdateCompany({
      ...selectedAllocCompany,
      enabledProductIds: enableAll ? products.map(p => p.id) : []
    });
  };

  // ----------------------------------------------------
  // ORDER TRACKING STATUS UPDATER
  // ----------------------------------------------------
  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    const updated = orders.map(ord =>
      ord.id === orderId ? { ...ord, status } : ord
    );
    onUpdateOrders(updated);
  };

  const filteredOrders = orders.filter(
    (ord) =>
      ord.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
      ord.companyName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      ord.status.toLowerCase().includes(orderSearch.toLowerCase())
  );

  const filteredCompanies = companies.filter(
    (co) =>
      co.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      (co.username || '').toLowerCase().includes(clientSearch.toLowerCase())
  );

  const filteredProductsMaster = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-black pb-5">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-black flex items-center gap-2">
            <Lock className="w-6 h-6 text-black shrink-0" />
            Portal Administrator Center
          </h2>
          <p className="text-xs text-gray-500 font-mono">
            Setup client portal configurations, assign localized product catalogs, and dispatch production order streams.
          </p>
        </div>

        {/* Action button based on tab */}
        {adminTab === 'clients' && !showClientForm && (
          <button
            onClick={handleOpenNewClient}
            className="bg-black text-white px-4 py-2.5 rounded-xl text-xs uppercase font-extrabold tracking-wider border border-black hover:bg-white hover:text-black transition-all flex items-center gap-2 cursor-pointer shadow-sm self-start sm:self-auto"
            id="admin-new-client-btn"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Client Account</span>
          </button>
        )}
      </div>

      {/* Admin Subtabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar pt-1">
        {[
          { id: 'clients', label: 'Client Accounts', icon: Users, count: companies.length },
          { id: 'orders', label: 'B2B Orders Dispatch', icon: ClipboardList, count: orders.length }
        ].map((subtab) => {
          const Icon = subtab.icon;
          const isActive = adminTab === subtab.id;
          return (
            <button
              key={subtab.id}
              onClick={() => {
                setAdminTab(subtab.id as any);
                setShowClientForm(false);
                setShowProductForm(false);
              }}
              className={`flex items-center space-x-2 py-3 px-4 font-sans text-xs uppercase tracking-wider font-bold transition-all border-b-2 whitespace-nowrap focus:outline-none cursor-pointer ${
                isActive
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-400 hover:text-black hover:border-gray-200'
              }`}
              id={`admin-tab-btn-${subtab.id}`}
            >
              <Icon className="w-4 h-4" />
              <span>{subtab.label}</span>
              {subtab.count !== null && (
                <span className="bg-gray-100 text-gray-600 font-mono text-[9px] px-1.5 py-0.5 rounded-full font-bold ml-1 border border-gray-200">
                  {subtab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ------------------------------------------------------------------------------------------------------------------------------------------------------ */}
      {/* CLIENTS ACCOUNTS PANEL */}
      {/* ------------------------------------------------------------------------------------------------------------------------------------------------------ */}
      {adminTab === 'clients' && (
        <div className="space-y-6">
          {showClientForm ? (
            <form onSubmit={handleSaveClientSubmit} className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-md space-y-6 max-w-2xl animate-slide-up">
              <h3 className="font-extrabold uppercase text-base text-black pb-3 border-b border-gray-100">
                {editingClient ? `Edit ${editingClient.name} Portal Profile` : 'Setup New B2B Client Profile'}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={clientForm.name}
                    onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                    placeholder="e.g. Paramount Pictures Inc"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-semibold text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Company Logo (Unsplash Link or Empty)</label>
                  <input
                    type="url"
                    value={clientForm.logoUrl}
                    onChange={(e) => setClientForm({ ...clientForm, logoUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none text-black font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Portal Login Username * (lowercase)</label>
                  <input
                    type="text"
                    required
                    value={clientForm.username}
                    onChange={(e) => setClientForm({ ...clientForm, username: e.target.value })}
                    placeholder="e.g. paramount"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-bold text-black font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Portal Passcode *</label>
                  <input
                    type="text"
                    required
                    value={clientForm.passcode}
                    onChange={(e) => setClientForm({ ...clientForm, passcode: e.target.value })}
                    placeholder="e.g. para991"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-bold text-black font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Buyer Contact Person</label>
                  <input
                    type="text"
                    value={clientForm.contactPerson}
                    onChange={(e) => setClientForm({ ...clientForm, contactPerson: e.target.value })}
                    placeholder="e.g. Michael Bay"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-semibold text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Buyer Corporate Email</label>
                  <input
                    type="email"
                    value={clientForm.contactEmail}
                    onChange={(e) => setClientForm({ ...clientForm, contactEmail: e.target.value })}
                    placeholder="bay@paramount.com"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-semibold text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Buyer Office Phone</label>
                  <input
                    type="text"
                    value={clientForm.contactPhone}
                    onChange={(e) => setClientForm({ ...clientForm, contactPhone: e.target.value })}
                    placeholder="+1 (555) 300-1122"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-gray-700">Standard Delivery Address</label>
                  <textarea
                    rows={2}
                    value={clientForm.deliveryAddress}
                    onChange={(e) => setClientForm({ ...clientForm, deliveryAddress: e.target.value })}
                    placeholder="Building 4, Hollywood Blvd, Los Angeles, CA 90028"
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-black rounded-xl p-3 text-xs focus:outline-none font-semibold text-black resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <input
                  type="checkbox"
                  id="form-po-req"
                  checked={clientForm.poRequired}
                  onChange={(e) => setClientForm({ ...clientForm, poRequired: e.target.checked })}
                  className="w-4 h-4 cursor-pointer accent-black"
                />
                <label htmlFor="form-po-req" className="text-xs text-gray-800 font-mono font-bold select-none cursor-pointer">
                  Require B2B Billing Purchase Order (PO) Number to checkout
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setShowClientForm(false)}
                  className="px-5 py-2.5 bg-white border border-gray-200 text-gray-500 rounded-xl text-xs uppercase font-bold tracking-wider hover:text-black hover:border-black transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-black border border-black text-white rounded-xl text-xs uppercase font-extrabold tracking-wider hover:bg-white hover:text-black transition-all cursor-pointer shadow-md"
                >
                  Save Profile
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Filter */}
              <div className="relative flex items-center max-w-sm">
                <Search className="absolute left-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search client accounts..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-2 text-xs text-black focus:border-black focus:outline-none"
                  id="admin-client-search"
                />
              </div>

              {/* Profiles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCompanies.map((co) => (
                  <div
                    key={co.id}
                    onClick={() => setSelectedDashboardCompany(co)}
                    className="bg-white border border-gray-200 rounded-3xl p-5 hover:border-black hover:shadow-md transition-all flex flex-col justify-between space-y-4 cursor-pointer hover:scale-[1.01] shadow-xs hover:shadow-sm group relative"
                    id={`client-card-${co.id}`}
                  >
                    <div className="space-y-3">
                      {/* Logo and credentials header */}
                      <div className="flex items-start justify-between">
                        {co.logoUrl ? (
                          <img
                            src={co.logoUrl}
                            alt={co.name}
                            className="w-12 h-12 rounded-2xl object-cover border border-gray-100"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-gray-400 uppercase font-mono text-lg">
                            {co.name.substring(0, 2)}
                          </div>
                        )}
                        <span className="text-[9px] bg-gray-50 text-gray-600 px-2 py-1 rounded-md font-mono font-bold border border-gray-100 flex items-center gap-1">
                          <Key className="w-3 h-3 text-gray-400" />
                          {co.username} : {co.passcode}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-extrabold text-sm uppercase text-black leading-tight tracking-tight group-hover:underline">
                            {co.name}
                          </h4>
                          <span className="text-[10px] text-gray-400 group-hover:text-black font-mono font-bold transition-colors flex items-center gap-1 shrink-0 ml-2">
                            Open <ArrowRight className="w-3 h-3 text-gray-400 group-hover:text-black transition-colors" />
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-gray-400 block font-bold uppercase">
                          Contact: {co.contactPerson}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-gray-600 bg-gray-50/50 p-2.5 rounded-xl border border-gray-100 space-y-1">
                        <p><span className="text-gray-400">Email:</span> {co.contactEmail}</p>
                        <p><span className="text-gray-400">Phone:</span> {co.contactPhone}</p>
                        <p className="line-clamp-1"><span className="text-gray-400">Deliver to:</span> {co.deliveryAddress}</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                      <div className="flex flex-col">
                        <span className="text-[8px] uppercase tracking-wider text-gray-400 font-mono leading-none">
                          PO Obligation
                        </span>
                        <span className="text-[10px] font-bold text-black font-mono mt-0.5">
                          {co.poRequired ? '⚠️ Mandatory PO' : 'Optional PO'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDashboardCompany(co);
                          }}
                          className="px-2.5 py-1.5 bg-black border border-black hover:bg-white text-white hover:text-black rounded-lg transition-all text-[10px] font-mono font-bold uppercase cursor-pointer flex items-center gap-1 shadow-xs hover:shadow-sm"
                          title="Open Client Dashboard"
                          id={`open-client-dash-btn-${co.id}`}
                        >
                          <Building className="w-3 h-3" />
                          <span>Dashboard</span>
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditClient(co);
                          }}
                          className="p-2 border border-gray-200 hover:border-black text-gray-600 hover:text-black rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                          title="Edit Profile"
                          id={`edit-client-btn-${co.id}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------------------------------------------------------------------------------------------ */}
      {/* MASTER ORDERS DISPATCH */}
      {/* ------------------------------------------------------------------------------------------------------------------------------------------------------ */}
      {adminTab === 'orders' && (
        <div className="space-y-4">
          
          {/* Order stream search */}
          <div className="relative flex items-center max-w-sm">
            <Search className="absolute left-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search master order stream..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-2 text-xs text-black focus:border-black focus:outline-none"
              id="admin-order-search"
            />
          </div>

          {/* Master stream list */}
          <div className="bg-white border border-gray-200 rounded-[28px] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-black text-white font-mono uppercase tracking-wider text-[9px] border-b border-black">
                    <th className="p-4">Order Ref</th>
                    <th className="p-4">Corporate Client</th>
                    <th className="p-4">Buyer Rep</th>
                    <th className="p-4">Created Date</th>
                    <th className="p-4 text-right">Invoice Total</th>
                    <th className="p-4">Current Status</th>
                    <th className="p-4 text-center">Dispatch Status Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-gray-400 font-mono text-xs">
                        No orders recorded matching search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-neutral-50 transition-colors" id={`admin-ord-row-${ord.id}`}>
                        {/* Reference */}
                        <td className="p-4 font-bold text-black font-mono">
                          {ord.orderNumber}
                        </td>

                        {/* Client */}
                        <td className="p-4 font-bold text-black uppercase">
                          {ord.companyName}
                        </td>

                        {/* Representative details */}
                        <td className="p-4 font-mono">
                          <span className="font-semibold block">{ord.contactPerson}</span>
                          <span className="text-[10px] text-gray-400 block">{ord.contactEmail}</span>
                        </td>

                        {/* Date */}
                        <td className="p-4 font-mono text-gray-500">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </td>

                        {/* Amount */}
                        <td className="p-4 text-right font-extrabold text-black font-mono">
                          ${ord.totalAmount.toFixed(2)}
                        </td>

                        {/* Status tag */}
                        <td className="p-4">
                          <span className={`inline-block px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-md border ${
                            ord.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                            ord.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            ord.status === 'In Production' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            ord.status === 'Approved' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            'bg-gray-50 text-gray-600 border-gray-200'
                          }`}>
                            {ord.status}
                          </span>
                        </td>

                        {/* Action buttons */}
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {[
                              { label: 'Pend', val: 'Pending', color: 'bg-white hover:bg-neutral-100 text-gray-500' },
                              { label: 'Appr', val: 'Approved', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700' },
                              { label: 'Prod', val: 'In Production', color: 'bg-amber-50 hover:bg-amber-100 text-amber-700' },
                              { label: 'Ship', val: 'Shipped', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
                              { label: 'Done', val: 'Completed', color: 'bg-green-50 hover:bg-green-100 text-green-700' }
                            ].map((st) => (
                              <button
                                key={st.val}
                                onClick={() => handleUpdateOrderStatus(ord.id, st.val as any)}
                                className={`px-2 py-1 rounded border font-mono text-[9px] font-bold cursor-pointer transition-colors ${st.color} ${
                                  ord.status === st.val ? 'ring-1 ring-black border-black font-extrabold shadow-sm' : 'border-gray-200'
                                }`}
                                id={`status-act-${ord.id}-${st.val.toLowerCase()}`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Client Dashboard Drill-down Modal */}
      {currentCompany && (
        <ClientDashboardModal
          company={currentCompany}
          orders={orders}
          products={currentCompany.customProducts || []}
          onClose={() => setSelectedDashboardCompany(null)}
          onUpdateCompany={onUpdateCompany}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSimulateClient={onSimulateClient}
        />
      )}

    </div>
  );
}
