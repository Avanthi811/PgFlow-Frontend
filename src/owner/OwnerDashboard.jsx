import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../auth/AuthContext';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Receipt, 
  AlertCircle, 
  BarChart3, 
  Plus, 
  Trash2, 
  X, 
  LogOut
} from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { api } from '../api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const getIdStr = (item) => {
  if (!item) return '';
  if (typeof item === 'string') return item;
  if (item.id) return item.id.toString();
  if (item._id) return item._id.toString();
  return item.toString();
};

export default function OwnerDashboard() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [pgs, setPgs] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedPgFilter, setSelectedPgFilter] = useState('all');

  // Modals
  const [showPgModal, setShowPgModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showTenantModal, setShowTenantModal] = useState(false);

  // Form Data
  const [newPg, setNewPg] = useState({ name: '', address: '' });
  const [newRoom, setNewRoom] = useState({ pgId: '', roomNumber: '', capacity: '', rent: '' });
  const [newTenant, setNewTenant] = useState({
    name: '', phone: '', email: '', password: '', aadhaar: '', joiningDate: new Date().toISOString().split('T')[0],
    pgId: '', roomId: '', rentAmount: '', deposit: '', dueDate: '5'
  });

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [pgsData, roomsData, tenantsData, paymentsData, complaintsData] = await Promise.all([
        api.getPGs(),
        api.getRooms(),
        api.getTenants(),
        api.getPayments(),
        api.getComplaints()
      ]);
      setPgs(pgsData || []);
      setRooms(roomsData || []);
      setTenants(tenantsData || []);
      setPayments(paymentsData || []);
      setComplaints(complaintsData || []);

      if (pgsData && pgsData.length > 0) {
        const firstPgId = getIdStr(pgsData[0]);
        setNewRoom(prev => ({ ...prev, pgId: firstPgId }));
        setNewTenant(prev => ({ ...prev, pgId: firstPgId }));
      }
    } catch (err) {
      console.error(err);
      showToast('Connection to backend failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (newTenant.pgId) {
      const filtered = rooms.filter(r => getIdStr(r.pgId) === getIdStr(newTenant.pgId) && r.occupied < r.capacity);
      if (filtered.length > 0) {
        setNewTenant(prev => ({ 
          ...prev, 
          roomId: getIdStr(filtered[0]),
          rentAmount: filtered[0].rent 
        }));
      } else {
        setNewTenant(prev => ({ ...prev, roomId: '', rentAmount: '' }));
      }
    }
  }, [newTenant.pgId, rooms]);

  const handleAddPg = async (e) => {
    e.preventDefault();
    try {
      await api.addPG(newPg);
      setShowPgModal(false);
      setNewPg({ name: '', address: '' });
      await fetchAllData();
      showToast('PG added successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      await api.addRoom({
        ...newRoom,
        capacity: Number(newRoom.capacity),
        rent: Number(newRoom.rent)
      });
      setShowRoomModal(false);
      setNewRoom(prev => ({ ...prev, roomNumber: '', capacity: '', rent: '' }));
      await fetchAllData();
      showToast('Room added successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddTenant = async (e) => {
    e.preventDefault();
    if (!newTenant.roomId) {
      showToast('Select an available room first!', 'error');
      return;
    }
    try {
      await api.addTenant({
        ...newTenant,
        rentAmount: Number(newTenant.rentAmount),
        deposit: Number(newTenant.deposit || 0)
      });
      setShowTenantModal(false);
      setNewTenant({
        name: '', phone: '', email: '', password: '', aadhaar: '', joiningDate: new Date().toISOString().split('T')[0],
        pgId: pgs[0] ? getIdStr(pgs[0]) : '', roomId: '', rentAmount: '', deposit: '', dueDate: '5'
      });
      await fetchAllData();
      showToast('Tenant registered successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTenant = async (id) => {
    if (window.confirm('Delete tenant? This clears all payment records.')) {
      try {
        await api.deleteTenant(id);
        await fetchAllData();
        showToast('Tenant deleted successfully');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  };

  const pgMap = new Map(pgs.map(p => [getIdStr(p), p.name]));
  const roomMap = new Map(rooms.map(r => [getIdStr(r), r]));
  const tenantMap = new Map(tenants.map(t => [getIdStr(t), t]));

  const getFilteredData = () => {
    const filteredR = rooms.filter(r => selectedPgFilter === 'all' || getIdStr(r.pgId) === selectedPgFilter);
    const filteredT = tenants.filter(t => selectedPgFilter === 'all' || getIdStr(t.pgId) === selectedPgFilter);
    const filteredP = payments.filter(p => {
      const tenant = tenantMap.get(getIdStr(p.tenantId));
      return tenant && (selectedPgFilter === 'all' || getIdStr(tenant.pgId) === selectedPgFilter);
    });
    const filteredC = complaints.filter(c => {
      const tenant = tenantMap.get(getIdStr(c.tenantId));
      return tenant && (selectedPgFilter === 'all' || getIdStr(tenant.pgId) === selectedPgFilter);
    });
    return { rooms: filteredR, tenants: filteredT, payments: filteredP, complaints: filteredC };
  };

  const filteredData = getFilteredData();

  const totalBeds = filteredData.rooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
  const occupiedBeds = filteredData.rooms.reduce((sum, r) => sum + (r.occupied || 0), 0);
  const julyPayments = filteredData.payments.filter(p => p.month === 'July 2026');
  const totalJulyRevenue = julyPayments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalJulyPending = julyPayments.filter(p => p.status !== 'Paid' && p.status !== 'Under Review').reduce((sum, p) => sum + (p.amount || 0), 0);

  // Charts data
  const getRevenueByPGChartData = () => {
    const dataMap = {};
    pgs.forEach(pg => { dataMap[pg.name] = 0; });
    payments.filter(p => p.month === 'July 2026' && p.status === 'Paid').forEach(p => {
      const tenant = tenantMap.get(getIdStr(p.tenantId));
      if (tenant) {
        const pgName = pgMap.get(getIdStr(tenant.pgId));
        if (pgName && dataMap[pgName] !== undefined) {
          dataMap[pgName] += (p.amount || 0);
        }
      }
    });

    return {
      labels: Object.keys(dataMap),
      datasets: [
        {
          label: 'Revenue (₹)',
          data: Object.values(dataMap),
          backgroundColor: 'rgba(139, 92, 246, 0.6)',
          borderColor: '#8b5cf6',
          borderWidth: 2,
          borderRadius: 8,
        }
      ]
    };
  };

  const getOccupancyByPGChartData = () => {
    const labels = [];
    const rates = [];

    pgs.forEach(pg => {
      const pgIdStr = getIdStr(pg);
      const pgRooms = rooms.filter(r => getIdStr(r.pgId) === pgIdStr);
      const total = pgRooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
      const occupied = pgRooms.reduce((sum, r) => sum + (r.occupied || 0), 0);
      const rate = total > 0 ? Math.round((occupied / total) * 100) : 0;
      
      labels.push(pg.name);
      rates.push(rate);
    });

    return {
      labels,
      datasets: [
        {
          label: 'Occupancy Rate (%)',
          data: rates,
          backgroundColor: 'rgba(16, 185, 129, 0.6)',
          borderColor: '#10b981',
          borderWidth: 2,
          borderRadius: 8,
        }
      ]
    };
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-950 text-slate-100">
      
      {/* OWNER SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div className="flex flex-col overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
            <div className="h-10 w-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-xl font-bold text-white">⚡</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wider glow-text">PGFlow</h1>
              <span className="text-xs font-semibold text-slate-500">OWNER PORTAL</span>
            </div>
          </div>

          {/* User Profile Info */}
          <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-950/20 flex flex-col gap-0.5">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Logged In Owner</span>
            <span className="text-sm font-extrabold text-white truncate">{user?.name || 'PG Owner'}</span>
            <span className="text-[10px] text-brand-400 font-semibold">{user?.email || 'owner@pgflow.com'}</span>
          </div>

          {/* Navigation */}
          <nav className="px-3 pt-6 space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'dashboard' ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </button>

            <button 
              onClick={() => setActiveTab('pgs')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'pgs' ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Building2 size={18} />
              <span>PG Properties</span>
            </button>

            <button 
              onClick={() => setActiveTab('tenants')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'tenants' ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Users size={18} />
              <span>Tenants</span>
            </button>

            <button 
              onClick={() => setActiveTab('payments')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'payments' ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Receipt size={18} />
              <span>Rent Clearances</span>
            </button>

            <button 
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'analytics' ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <BarChart3 size={18} />
              <span>Analytics</span>
            </button>
          </nav>
        </div>

        {/* Logout */}
        <div className="p-4 border-t border-slate-800/80">
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 px-3 rounded-xl text-xs transition-colors cursor-pointer border border-slate-700/60"
          >
            <LogOut size={13} />
            <span>Log Out Portal</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950/40 overflow-hidden">
        
        <header className="h-16 border-b border-slate-800/80 flex items-center justify-between px-8 bg-slate-900/20 backdrop-blur">
          <h2 className="text-lg font-bold text-white tracking-wide">
            {activeTab === 'dashboard' && 'Owner Business Overview'}
            {activeTab === 'pgs' && 'Properties Management'}
            {activeTab === 'tenants' && 'Tenant Registry'}
            {activeTab === 'payments' && 'Rent Clearances'}
            {activeTab === 'analytics' && 'Financial Analytics'}
          </h2>

          <div className="flex items-center gap-4">
            <select 
              value={selectedPgFilter} 
              onChange={(e) => setSelectedPgFilter(e.target.value)}
              className="glass-input text-xs font-semibold py-1.5 px-3 rounded-xl"
            >
              <option value="all">All PGs (Filter)</option>
              {pgs.map(p => (
                <option key={getIdStr(p)} value={getIdStr(p)}>{p.name}</option>
              ))}
            </select>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="animate-slide-in space-y-8">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="glass-panel p-6">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total PGs</span>
                    <h3 className="text-2xl font-black text-white mt-2">{pgs.length}</h3>
                  </div>
                  <div className="glass-panel p-6">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Occupancy</span>
                    <h3 className="text-2xl font-black text-emerald-400 mt-2">{occupiedBeds} / {totalBeds} Beds</h3>
                  </div>
                  <div className="glass-panel p-6">
                    <span className="text-[10px] font-bold uppercase text-slate-400">July Revenue Received</span>
                    <h3 className="text-2xl font-black text-indigo-400 font-mono mt-2">₹{totalJulyRevenue}</h3>
                  </div>
                  <div className="glass-panel p-6">
                    <span className="text-[10px] font-bold uppercase text-slate-400">July Pending Rent</span>
                    <h3 className="text-2xl font-black text-amber-400 font-mono mt-2">₹{totalJulyPending}</h3>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex gap-4">
                  <button onClick={() => setShowPgModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer">
                    <Plus size={15} />
                    <span>Add New PG</span>
                  </button>
                  <button onClick={() => setShowRoomModal(true)} className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer border border-slate-700">
                    <Plus size={15} />
                    <span>Add New Room</span>
                  </button>
                  <button onClick={() => setShowTenantModal(true)} className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer border border-slate-700">
                    <Plus size={15} />
                    <span>Register Tenant</span>
                  </button>
                </div>
              </div>
            )}

            {/* TENANTS TAB */}
            {activeTab === 'tenants' && (
              <div className="glass-panel p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">Registered Tenants</h3>
                  <button onClick={() => setShowTenantModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                    <Plus size={14} />
                    <span>Register Tenant</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="p-3">Tenant Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">PG / Room</th>
                        <th className="p-3">Rent</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filteredData.tenants.map(t => {
                        const room = roomMap.get(getIdStr(t.roomId));
                        const rNum = room ? room.roomNumber : 'N/A';
                        const pgN = pgMap.get(getIdStr(t.pgId)) || 'PG';
                        return (
                          <tr key={getIdStr(t)}>
                            <td className="p-3 font-semibold text-white">{t.name}</td>
                            <td className="p-3 text-slate-400">{t.email || `${t.name.toLowerCase().replace(/\s+/g, '')}@pgflow.com`}</td>
                            <td className="p-3">{t.phone}</td>
                            <td className="p-3">{pgN} - Room #{rNum}</td>
                            <td className="p-3 font-mono">₹{t.rentAmount}</td>
                            <td className="p-3">
                              <button onClick={() => handleDeleteTenant(getIdStr(t))} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-panel p-6">
                  <h4 className="text-sm font-bold text-white mb-4">Revenue by Property (July 2026)</h4>
                  <Bar data={getRevenueByPGChartData()} />
                </div>
                <div className="glass-panel p-6">
                  <h4 className="text-sm font-bold text-white mb-4">Occupancy Rate (%)</h4>
                  <Bar data={getOccupancyByPGChartData()} />
                </div>
              </div>
            )}

            {/* PAYMENTS TAB */}
            {activeTab === 'payments' && (
              <div className="glass-panel p-6 space-y-4">
                <h3 className="text-base font-bold text-white">Rent Clearances</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="p-3">Tenant Name</th>
                        <th className="p-3">Month</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Payment Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filteredData.payments.map(p => {
                        const tenant = tenantMap.get(getIdStr(p.tenantId));
                        return (
                          <tr key={getIdStr(p)}>
                            <td className="p-3 font-semibold text-white">{tenant ? tenant.name : 'Tenant'}</td>
                            <td className="p-3">{p.month}</td>
                            <td className="p-3 font-mono">₹{p.amount}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                p.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400' :
                                p.status === 'Under Review' ? 'bg-indigo-500/20 text-indigo-400' :
                                'bg-amber-500/20 text-amber-400'
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">{p.paymentDate || 'Pending'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PGS TAB */}
            {activeTab === 'pgs' && (
              <div className="glass-panel p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">PG Properties</h3>
                  <button onClick={() => setShowPgModal(true)} className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                    <Plus size={14} />
                    <span>Add PG</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {pgs.map(p => (
                    <div key={getIdStr(p)} className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                      <h4 className="text-sm font-bold text-white">{p.name}</h4>
                      <p className="text-xs text-slate-400">{p.address}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* ADD PG MODAL */}
      {showPgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Add New PG Property</h3>
              <button onClick={() => setShowPgModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddPg} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">PG Name</label>
                <input 
                  type="text"
                  value={newPg.name}
                  onChange={(e) => setNewPg(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="e.g. Royal Heights PG"
                  className="glass-input text-xs w-full"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Address</label>
                <input 
                  type="text"
                  value={newPg.address}
                  onChange={(e) => setNewPg(prev => ({ ...prev, address: e.target.value }))}
                  required
                  placeholder="e.g. HSR Layout, Bengaluru"
                  className="glass-input text-xs w-full"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowPgModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold cursor-pointer">
                  Add PG
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TENANT MODAL */}
      {showTenantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Register New Tenant</h3>
              <button onClick={() => setShowTenantModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddTenant} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Tenant Full Name</label>
                <input 
                  type="text"
                  value={newTenant.name}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="e.g. Rahul Sharma"
                  className="glass-input text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                <input 
                  type="text"
                  value={newTenant.phone}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, phone: e.target.value }))}
                  required
                  placeholder="10 digit mobile number"
                  className="glass-input text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Email Address (Login Credentials)</label>
                <input 
                  type="email"
                  value={newTenant.email}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g. rahul@pgflow.com"
                  className="glass-input text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Password (Initial Password)</label>
                <input 
                  type="password"
                  value={newTenant.password}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  className="glass-input text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">PG Property</label>
                <select 
                  value={newTenant.pgId}
                  onChange={(e) => setNewTenant(prev => ({ ...prev, pgId: e.target.value }))}
                  className="glass-input text-xs w-full"
                >
                  {pgs.map(p => (
                    <option key={getIdStr(p)} value={getIdStr(p)}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTenantModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold cursor-pointer">
                  Register Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
