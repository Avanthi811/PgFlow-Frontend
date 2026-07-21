import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../auth/AuthContext';
import { 
  LayoutDashboard, 
  Receipt, 
  AlertCircle, 
  Bot, 
  Send, 
  X, 
  CheckCircle, 
  Clock, 
  LogOut, 
  QrCode, 
  Upload, 
  Phone, 
  Building2, 
  FileText, 
  Plus, 
  CheckCircle2, 
  MessageSquare,
  User as UserIcon
} from 'lucide-react';
import { api } from '../api';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [pgs, setPgs] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals & Slideovers
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [newComplaint, setNewComplaint] = useState({ title: '', description: '' });

  // AI Assistant Chat States
  const [aiInput, setAiInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', content: `Hello ${user?.name || 'Tenant'}! I am your PGFlow Tenant Assistant. Ask me about your room details, rent status, or active complaints.` }
  ]);
  const [aiTyping, setAiTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Toast state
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
      setPgs(pgsData);
      setRooms(roomsData);
      setTenants(tenantsData);
      setPayments(paymentsData);
      setComplaints(complaintsData);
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
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, aiTyping]);

  // Find tenant record matching user email or name
  const currentTenant = tenants.find(t => 
    (t.email && t.email.toLowerCase() === user?.email?.toLowerCase()) || 
    (t.name && t.name.toLowerCase() === user?.name?.toLowerCase())
  ) || tenants[0] || {
    id: 't_1',
    name: user?.name || 'Tenant',
    phone: '9876543210',
    pgId: pgs[0]?.id || pgs[0]?._id || 'pg_1',
    roomId: rooms[0]?.id || rooms[0]?._id || 'room_101',
    rentAmount: 8000,
    deposit: 16000,
    dueDate: '5'
  };

  const pgMap = new Map(pgs.map(p => [(p.id || p._id).toString(), p.name]));
  const roomMap = new Map(rooms.map(r => [(r.id || r._id).toString(), r]));

  const room = roomMap.get((currentTenant.roomId || '').toString());
  const roomNumber = room ? room.roomNumber : '101';
  const pgName = pgMap.get((currentTenant.pgId || '').toString()) || 'Green Nest PG';

  const tenantIdStr = (currentTenant.id || currentTenant._id || '').toString();
  const myPayments = payments.filter(p => p.tenantId.toString() === tenantIdStr);
  const myComplaints = complaints.filter(c => c.tenantId.toString() === tenantIdStr);

  const julyPayment = myPayments.find(p => p.month === 'July 2026') || { status: 'Pending', amount: currentTenant.rentAmount || 8000, id: '' };

  const handleScreenshotUpload = async (paymentId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file!', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setLoading(true);
        const base64Str = reader.result;
        await api.uploadScreenshot(paymentId, base64Str);
        await fetchAllData();
        setShowQrModal(false);
        showToast('Payment receipt uploaded! Awaiting owner review.');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddComplaint = async (e) => {
    e.preventDefault();
    try {
      await api.addComplaint({
        tenantId: currentTenant.id || currentTenant._id,
        title: newComplaint.title,
        description: newComplaint.description
      });
      setShowComplaintModal(false);
      setNewComplaint({ title: '', description: '' });
      await fetchAllData();
      showToast('Complaint logged successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSendAiMessage = async (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = aiInput.trim();
    setAiInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setAiTyping(true);

    try {
      const res = await api.askAI(userMsg, currentTenant.id || currentTenant._id);
      setChatHistory(prev => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I hit a hiccup answering that.' }]);
    } finally {
      setAiTyping(false);
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-950 text-slate-100">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
        <div className="flex flex-col overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
            <div className="h-10 w-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-xl font-bold text-white">⚡</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wider glow-text">PGFlow</h1>
              <span className="text-xs font-semibold text-slate-500">TENANT HUB</span>
            </div>
          </div>

          {/* Profile Brief */}
          <div className="px-6 py-5 border-b border-slate-800/60 bg-slate-950/20 flex flex-col gap-1">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Logged In User</span>
            <span className="text-sm font-extrabold text-white truncate">{user?.name || currentTenant.name}</span>
            <span className="text-[10px] text-brand-400 font-semibold">{pgName} | Room {roomNumber}</span>
          </div>

          {/* Tenant Navigation */}
          <nav className="px-3 pt-6 space-y-1">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </button>

            <button 
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'history' 
                  ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Receipt size={18} />
              <span>Bills & Payments</span>
            </button>

            <button 
              onClick={() => setActiveTab('complaints')}
              className={`w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === 'complaints' 
                  ? 'bg-brand-600/10 text-brand-400 border-l-4 border-brand-500 pl-3' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <AlertCircle size={18} />
              <span>My Complaints</span>
              {myComplaints.filter(c => c.status !== 'Resolved').length > 0 && (
                <span className="ml-auto bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {myComplaints.filter(c => c.status !== 'Resolved').length}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Logout Action */}
        <div className="p-4 border-t border-slate-800/80">
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-850 text-slate-200 font-bold py-2.5 px-3 rounded-xl text-xs transition-colors cursor-pointer border border-slate-700/60"
          >
            <LogOut size={13} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* CONTENT VIEWPORT */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950/40 overflow-hidden">
        
        <header className="h-16 border-b border-slate-800/80 flex items-center justify-between px-8 bg-slate-900/20 backdrop-blur">
          <h2 className="text-lg font-bold text-white tracking-wide">
            {activeTab === 'dashboard' && 'Dashboard Home'}
            {activeTab === 'history' && 'My Invoices & Ledgers'}
            {activeTab === 'complaints' && 'Maintenance Ticket Desk'}
          </h2>
          <div className="text-sm font-semibold text-indigo-400">
            {pgName} | Room #{roomNumber}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="animate-slide-in space-y-8">
            
            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="lg:col-span-2 space-y-8">
                  {/* Welcome Banner */}
                  <div className="glass-panel p-6 border-brand-500/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 h-32 w-32 bg-brand-500/5 rounded-full blur-2xl"></div>
                    <h3 className="text-xl font-bold text-white">Welcome back, {user?.name || currentTenant.name}!</h3>
                    <p className="text-xs text-slate-400 mt-1">Review your room details, pending invoices, or log maintenance tickets below.</p>
                    
                    <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800/60">
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">Monthly Rent</span>
                        <span className="text-lg font-extrabold text-white font-mono">₹{currentTenant.rentAmount}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">Caution Deposit</span>
                        <span className="text-lg font-extrabold text-emerald-400 font-mono">₹{currentTenant.deposit}</span>
                      </div>
                    </div>
                  </div>

                  {/* July Rent Status Banner */}
                  <div className="glass-panel p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-sm font-bold text-white">Current Month Rent (July 2026)</h4>
                        <p className="text-xs text-slate-400">Due Date: 5th of every month</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        julyPayment.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        julyPayment.status === 'Under Review' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                        'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {julyPayment.status}
                      </span>
                    </div>

                    {julyPayment.status !== 'Paid' && (
                      <button 
                        onClick={() => { setQrData(julyPayment); setShowQrModal(true); }}
                        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <QrCode size={16} />
                        <span>Pay via UPI / Upload Receipt</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* AI Assistant Right Column */}
                <div className="glass-panel p-6 flex flex-col h-[500px]">
                  <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
                    <div className="h-8 w-8 bg-brand-600/20 text-brand-400 rounded-lg flex items-center justify-center">
                      <Bot size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Gemini AI Assistant</h4>
                      <span className="text-[10px] text-slate-400">Ask anything about your PG stay</span>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto py-4 space-y-3 custom-scrollbar">
                    {chatHistory.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs ${
                          msg.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-800/80 text-slate-200 border border-slate-700/50'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {aiTyping && (
                      <div className="flex justify-start">
                        <div className="bg-slate-800/80 text-slate-400 rounded-2xl px-4 py-2.5 text-xs animate-pulse">
                          AI is thinking...
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendAiMessage} className="pt-3 border-t border-slate-800 flex gap-2">
                    <input 
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="Ask about rent, WiFi, food..."
                      className="glass-input text-xs flex-1"
                    />
                    <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white p-2.5 rounded-xl cursor-pointer">
                      <Send size={14} />
                    </button>
                  </form>
                </div>

              </div>
            )}

            {/* BILLS & PAYMENTS TAB */}
            {activeTab === 'history' && (
              <div className="glass-panel p-6">
                <h3 className="text-base font-bold text-white mb-4">Payment History & Invoices</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="p-3">Month</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Payment Date</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {myPayments.map(p => (
                        <tr key={p.id || p._id}>
                          <td className="p-3 font-semibold text-white">{p.month}</td>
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
                          <td className="p-3 text-slate-400">{p.paymentDate || 'N/A'}</td>
                          <td className="p-3">
                            {p.status !== 'Paid' && (
                              <button 
                                onClick={() => { setQrData(p); setShowQrModal(true); }}
                                className="bg-brand-600 hover:bg-brand-700 text-white px-3 py-1 rounded-lg text-[10px] font-semibold cursor-pointer"
                              >
                                Upload Receipt
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COMPLAINTS TAB */}
            {activeTab === 'complaints' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">My Maintenance Complaints</h3>
                  <button 
                    onClick={() => setShowComplaintModal(true)}
                    className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Log New Ticket</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myComplaints.map(c => (
                    <div key={c.id || c._id} className="glass-panel p-5 space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-white">{c.title}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400' :
                          c.status === 'In Progress' ? 'bg-indigo-500/20 text-indigo-400' :
                          'bg-amber-500/20 text-amber-400'
                        }`}>
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{c.description}</p>
                      <span className="text-[10px] text-slate-500 block">Logged on: {c.createdAt}</span>
                    </div>
                  ))}
                  {myComplaints.length === 0 && (
                    <div className="col-span-2 text-center py-12 text-slate-500 text-xs">
                      No complaints logged yet.
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* QR / RECEIPT UPLOAD MODAL */}
      {showQrModal && qrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 max-w-sm w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Pay Rent for {qrData.month}</h3>
              <button onClick={() => setShowQrModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-xs text-slate-400">Scan QR Code or transfer ₹{qrData.amount} via UPI</p>
              <div className="w-48 h-48 bg-white p-3 rounded-2xl mx-auto flex items-center justify-center">
                <QrCode size={160} className="text-slate-900" />
              </div>
              <span className="text-[10px] text-brand-400 font-mono block">UPI ID: pgflow@upi</span>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <label className="block text-xs font-semibold text-slate-300 mb-2">Upload Payment Screenshot / Receipt</label>
              <input 
                type="file"
                accept="image/*"
                onChange={(e) => handleScreenshotUpload(qrData.id || qrData._id, e)}
                className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-600 file:text-white hover:file:bg-brand-700 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* NEW COMPLAINT MODAL */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel p-6 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Log Maintenance Ticket</h3>
              <button onClick={() => setShowComplaintModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddComplaint} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Title</label>
                <input 
                  type="text"
                  value={newComplaint.title}
                  onChange={(e) => setNewComplaint(prev => ({ ...prev, title: e.target.value }))}
                  required
                  placeholder="e.g. WiFi Not Working / Water Tap Leakage"
                  className="glass-input text-xs w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description</label>
                <textarea 
                  value={newComplaint.description}
                  onChange={(e) => setNewComplaint(prev => ({ ...prev, description: e.target.value }))}
                  required
                  rows={4}
                  placeholder="Provide details..."
                  className="glass-input text-xs w-full"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowComplaintModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2 animate-slide-in ${
          toast.type === 'error' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
        }`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          <span className="text-xs font-bold">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
