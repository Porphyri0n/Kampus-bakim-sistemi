
import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { 
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, 
  query, orderBy, setDoc, getDoc 
} from 'firebase/firestore';
import { signOut, onAuthStateChanged } from 'firebase/auth';

import { AppData, Ticket, ViewState, Staff, User, TicketStatus, CurrentUser, Location, Category } from './types';
import { Dashboard } from './components/Dashboard';
import { Reports } from './components/Reports';
import { PersonnelManagement, UserManagement, LocationManagement, CategoryManagement } from './components/Management';
import { Login } from './components/Login';
import { StudentPortal } from './components/StudentPortal';
import { TechnicianPortal } from './components/TechnicianPortal';
import { Modal, Button, Input, Select } from './components/UI';
import { 
  LayoutDashboard, PieChart, Users, HardHat, Map, Tags, Settings, 
  Menu, X, LogOut, CheckCircle, Clock, AlertCircle, MapPin
} from 'lucide-react';

// --- Sidebar Component ---
const SidebarItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  isActive: boolean; 
  onClick: () => void; 
}> = ({ icon, label, isActive, onClick }) => (
  <li 
    onClick={onClick} 
    className={`flex items-center px-6 py-3 cursor-pointer transition-all duration-200 border-l-4 ${
      isActive 
        ? 'bg-gray-800 border-blue-500 text-white' 
        : 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-white'
    }`}
  >
    <span className="mr-3">{icon}</span>
    <span className="font-medium">{label}</span>
  </li>
);

// --- Settings Page ---
const SettingsPage: React.FC<{ 
  settings: AppData['settings']; 
  onSave: (s: AppData['settings']) => void; 
}> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState(settings);
  const [loading, setLoading] = useState(false);

  // Sync internal state if external settings change
  useEffect(() => {
    if (settings) setFormData(settings);
  }, [settings]);

  const handleSave = () => {
    setLoading(true);
    onSave(formData);
    setLoading(false);
  };

  if (!formData) return <div>Yükleniyor...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-800">
        <Settings className="text-gray-600" /> Firma Ayarları
      </h3>
      <div className="space-y-4">
        <Input label="Firma Adı" value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Email" value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} />
          <Input label="Telefon" value={formData.contactPhone} onChange={e => setFormData({...formData, contactPhone: e.target.value})} />
        </div>
        <Input label="Logo URL" value={formData.logoUrl} onChange={e => setFormData({...formData, logoUrl: e.target.value})} />
        
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded border border-gray-200">
          <div>
            <span className="font-bold text-gray-700 block">Bakım Modu</span>
            <span className="text-xs text-gray-500">Sistemi kullanıcı girişine kapatır.</span>
          </div>
          <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
            <input 
              type="checkbox" 
              name="toggle" 
              id="toggle" 
              checked={formData.maintenanceMode}
              onChange={e => setFormData({...formData, maintenanceMode: e.target.checked})}
              className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer checked:right-0 right-6"
            />
            <label htmlFor="toggle" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${formData.maintenanceMode ? 'bg-blue-600' : 'bg-gray-300'}`}></label>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---
function App() {
  // Global Data State
  const [data, setData] = useState<AppData>({
    settings: {
      companyName: '',
      contactEmail: '',
      contactPhone: '',
      logoUrl: '',
      maintenanceMode: false
    },
    staff: [],
    users: [],
    locations: [],
    categories: [],
    tickets: []
  });
  
  const [loading, setLoading] = useState(true);

  // Auth State
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  // View State (Admin)
  const [activeView, setActiveView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Modals State (Admin)
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false); // Create
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null); // Edit
  const [ticketFormData, setTicketFormData] = useState<Partial<Ticket>>({});

  // --- Auth & Persistent Login Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in, check if we have CurrentUser data locally
        if (!currentUser) {
           // Fetch details
           let userDoc = await getDoc(doc(db, "staff", user.uid));
           let type: 'staff' | 'student' = 'staff';

           if (!userDoc.exists()) {
              userDoc = await getDoc(doc(db, "users", user.uid));
              type = 'student';
           }

           if (userDoc.exists()) {
              const userData = { ...userDoc.data(), id: user.uid, type } as CurrentUser;
              setCurrentUser(userData);
              if (type === 'staff') setActiveView('dashboard');
           }
        }
      } else {
        // User is signed out
        setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // --- Firebase Subscriptions ---
  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, "settings", "main"), (doc) => {
      if (doc.exists()) {
        setData(prev => ({ ...prev, settings: doc.data() as any }));
      }
    });

    const unsubStaff = onSnapshot(collection(db, "staff"), (snapshot) => {
      const staff = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Staff[];
      setData(prev => ({ ...prev, staff }));
    });

    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const users = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as User[];
      setData(prev => ({ ...prev, users }));
    });

    const unsubLocations = onSnapshot(collection(db, "locations"), (snapshot) => {
      const locations = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Location[];
      setData(prev => ({ ...prev, locations }));
    });

    const unsubCategories = onSnapshot(collection(db, "categories"), (snapshot) => {
      const categories = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Category[];
      setData(prev => ({ ...prev, categories }));
    });

    const q = query(collection(db, "tickets"), orderBy("createdAt", "desc"));
    const unsubTickets = onSnapshot(q, (snapshot) => {
      const tickets = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Ticket[];
      setData(prev => ({ ...prev, tickets }));
      setLoading(false);
    });

    return () => {
      unsubSettings();
      unsubStaff();
      unsubUsers();
      unsubLocations();
      unsubCategories();
      unsubTickets();
    };
  }, []);

  // --- Handlers ---

  const handleLogin = (user: CurrentUser) => {
    setCurrentUser(user);
    if (user.type === 'staff') setActiveView('dashboard');
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // --- Firestore Actions ---

  const handleCreateTicket = async (ticketData?: Partial<Ticket>) => {
    const title = ticketData?.title || ticketFormData.title;
    if (!title) return;

    const newTicket = {
      title: title,
      category: ticketData?.category || ticketFormData.category || data.categories[0]?.name || 'Genel',
      location: ticketData?.location || ticketFormData.location || data.locations[0]?.name + ' - Genel',
      priority: (ticketData?.priority as any) || (ticketFormData.priority as any) || '1',
      description: ticketData?.description || ticketFormData.description || '',
      status: 'open',
      assignedTo: null,
      reporterId: ticketData?.reporterId || (currentUser?.id || 'unknown'),
      createdAt: new Date().toISOString(),
      imageUrl: ticketData?.imageUrl || null
    };

    await addDoc(collection(db, "tickets"), newTicket);
    setIsTicketModalOpen(false);
    setTicketFormData({});
  };

  const handleUpdateTicket = async (id?: string, updates?: Partial<Ticket>) => {
    const targetId = id || editingTicketId;
    if (!targetId) return;

    const updateData = updates || {
       status: ticketFormData.status as TicketStatus, 
       assignedTo: ticketFormData.assignedTo || null 
    };

    await updateDoc(doc(db, "tickets", targetId), updateData);
    
    if (!id) setEditingTicketId(null);
  };

  const openCreateTicketAdmin = () => {
    setTicketFormData({});
    setIsTicketModalOpen(true);
  };

  const openEditTicket = (ticketId: string) => {
    const ticket = data.tickets.find(t => t.id === ticketId);
    if (ticket) {
      setTicketFormData(ticket);
      setEditingTicketId(ticketId);
    }
  };

  // --- Management Actions (Firestore) ---

  const addStaff = async (staff: Omit<Staff, 'id'>) => {
    await addDoc(collection(db, "staff"), staff);
  };
  const updateStaff = async (id: string, staff: Partial<Staff>) => {
    await updateDoc(doc(db, "staff", id), staff);
  };
  const deleteStaff = async (id: string) => {
    await deleteDoc(doc(db, "staff", id));
  };

  const addUser = async (user: Omit<User, 'id'>) => {
    await addDoc(collection(db, "users"), user);
  };
  const deleteUser = async (id: string) => {
    await deleteDoc(doc(db, "users", id));
  };

  const addBuilding = async (name: string) => {
    if (!name) return;
    await addDoc(collection(db, "locations"), { name, rooms: [] });
  };
  const deleteBuilding = async (id: string) => {
    await deleteDoc(doc(db, "locations", id));
  };
  const addRoom = async (bId: string, name: string) => {
    if (!name) return;
    const location = data.locations.find(l => l.id === bId);
    if (location) {
      await updateDoc(doc(db, "locations", bId), {
        rooms: [...location.rooms, name]
      });
    }
  };

  const addCategory = async (name: string, icon: string) => {
    if (!name) return;
    await addDoc(collection(db, "categories"), { name, icon });
  };
  const deleteCategory = async (id: string) => {
    await deleteDoc(doc(db, "categories", id));
  };

  const updateSettings = async (settings: AppData['settings']) => {
    await setDoc(doc(db, "settings", "main"), settings);
  };

  // --- Render Logic ---

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // 1. Student Portal
  if (currentUser.type === 'student') {
    return (
      <StudentPortal 
        data={data} 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        onCreateTicket={handleCreateTicket} 
      />
    );
  }

  // 2. Technician / Staff Portal (Non-Admin)
  if (currentUser.type === 'staff' && currentUser.role !== 'admin') {
    return (
      <TechnicianPortal
        data={data}
        currentUser={currentUser}
        onLogout={handleLogout}
        onUpdateTicket={handleUpdateTicket}
      />
    );
  }

  // 3. Admin Dashboard (Staff role === 'admin')
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans text-gray-800">
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-center h-16 border-b border-gray-800 shadow-md">
          <HardHat className="text-blue-500 mr-2" size={24} />
          <h1 className="text-lg font-bold tracking-wide">Teknik Servis</h1>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden absolute right-4 text-gray-400">
            <X size={24} />
          </button>
        </div>
        <nav className="mt-6">
          <ul className="space-y-1">
            <SidebarItem icon={<LayoutDashboard size={20} />} label="Genel Bakış" isActive={activeView === 'dashboard'} onClick={() => { setActiveView('dashboard'); setIsSidebarOpen(false); }} />
            <SidebarItem icon={<PieChart size={20} />} label="Raporlar" isActive={activeView === 'reports'} onClick={() => { setActiveView('reports'); setIsSidebarOpen(false); }} />
            <SidebarItem icon={<Users size={20} />} label="Kullanıcılar" isActive={activeView === 'users'} onClick={() => { setActiveView('users'); setIsSidebarOpen(false); }} />
            <SidebarItem icon={<HardHat size={20} />} label="Personel" isActive={activeView === 'personnel'} onClick={() => { setActiveView('personnel'); setIsSidebarOpen(false); }} />
            <SidebarItem icon={<Map size={20} />} label="Mekanlar" isActive={activeView === 'locations'} onClick={() => { setActiveView('locations'); setIsSidebarOpen(false); }} />
            <SidebarItem icon={<Tags size={20} />} label="Kategoriler" isActive={activeView === 'categories'} onClick={() => { setActiveView('categories'); setIsSidebarOpen(false); }} />
            <div className="pt-4 mt-4 border-t border-gray-800">
              <SidebarItem icon={<Settings size={20} />} label="Ayarlar" isActive={activeView === 'settings'} onClick={() => { setActiveView('settings'); setIsSidebarOpen(false); }} />
            </div>
          </ul>
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-800">
          <div className="flex items-center mb-3 text-sm text-gray-400">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center mr-2 font-bold text-white">
              {currentUser.fullName[0]}
            </div>
            <div className="truncate">
               <p className="text-white font-medium">{currentUser.fullName}</p>
               <p className="text-xs">{currentUser.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center text-gray-400 hover:text-white transition-colors w-full">
            <LogOut size={20} className="mr-2" /> Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full">
        {/* Header */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 lg:px-8 z-10">
          <div className="flex items-center">
            <button onClick={() => setIsSidebarOpen(true)} className="mr-4 text-gray-600 md:hidden focus:outline-none">
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-bold text-gray-800 capitalize">
              {activeView === 'dashboard' ? 'Genel Bakış' : activeView}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex flex-col items-end">
               <span className="text-sm font-bold text-gray-700">{data.settings?.companyName}</span>
               <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle size={10} /> Sistem Aktif</span>
             </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          {activeView === 'dashboard' && (
            <Dashboard data={data} onOpenCreateTicket={openCreateTicketAdmin} onOpenTicketDetail={openEditTicket} />
          )}
          {activeView === 'reports' && <Reports data={data} />}
          {activeView === 'personnel' && <PersonnelManagement data={data} onAdd={addStaff} onEdit={updateStaff} onDelete={deleteStaff} />}
          {activeView === 'users' && <UserManagement data={data} onAdd={addUser} onDelete={deleteUser} />}
          {activeView === 'locations' && <LocationManagement data={data} onAddBuilding={addBuilding} onAddRoom={addRoom} onDeleteBuilding={deleteBuilding} />}
          {activeView === 'categories' && <CategoryManagement data={data} onAdd={addCategory} onDelete={deleteCategory} />}
          {activeView === 'settings' && <SettingsPage settings={data.settings} onSave={updateSettings} />}
        </div>
      </main>

      {/* --- Admin Modals --- */}

      <Modal isOpen={isTicketModalOpen} onClose={() => setIsTicketModalOpen(false)} title="Yeni Arıza Kaydı">
        <form onSubmit={(e) => { e.preventDefault(); handleCreateTicket(); }} className="space-y-4">
           <Input label="Arıza Başlığı" placeholder="Örn: Klima çalışmıyor" value={ticketFormData.title || ''} onChange={e => setTicketFormData({...ticketFormData, title: e.target.value})} required />
           <div className="grid grid-cols-2 gap-4">
             <Select label="Kategori" value={ticketFormData.category} onChange={e => setTicketFormData({...ticketFormData, category: e.target.value})}>
                {data.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
             </Select>
             <Select label="Öncelik" value={ticketFormData.priority} onChange={e => setTicketFormData({...ticketFormData, priority: e.target.value as any})}>
                <option value="0">Düşük</option>
                <option value="1">Normal</option>
                <option value="2">Acil</option>
             </Select>
           </div>
           <Select label="Konum" value={ticketFormData.location} onChange={e => setTicketFormData({...ticketFormData, location: e.target.value})}>
              {data.locations.map(l => (
                <optgroup key={l.id} label={l.name}>
                  {l.rooms.map(r => <option key={`${l.id}-${r}`} value={`${l.name} - ${r}`}>{l.name} - {r}</option>)}
                </optgroup>
              ))}
           </Select>
           <div>
             <label className="block text-sm font-bold text-gray-700 mb-1">Açıklama</label>
             <textarea 
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
              rows={3}
              value={ticketFormData.description || ''}
              onChange={e => setTicketFormData({...ticketFormData, description: e.target.value})}
             />
           </div>
           <div className="flex justify-end pt-4">
             <Button type="submit" variant="danger">Kaydı Oluştur</Button>
           </div>
        </form>
      </Modal>

      <Modal isOpen={!!editingTicketId} onClose={() => setEditingTicketId(null)} title="Arıza Detayı" maxWidth="max-w-xl">
        {editingTicketId && (
          <div>
            <div className="relative h-48 -mx-6 -mt-6 mb-6 bg-gray-200">
               <img 
                src={ticketFormData.imageUrl || `https://picsum.photos/600/300?random=${editingTicketId}`} 
                alt="Ticket Asset" 
                className="w-full h-full object-cover"
               />
               <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black to-transparent p-6 pt-12">
                 <h3 className="text-white font-bold text-xl drop-shadow-md">{ticketFormData.title}</h3>
                 <p className="text-gray-200 text-sm flex items-center gap-1 drop-shadow-md"><MapPin size={14} /> {ticketFormData.location}</p>
               </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6 flex gap-3">
               <AlertCircle className="text-blue-500 flex-shrink-0 mt-1" size={20} />
               <div>
                  <h4 className="font-bold text-blue-900 text-sm uppercase mb-1">Arıza Açıklaması</h4>
                  <p className="text-gray-700 text-sm leading-relaxed">{ticketFormData.description || 'Açıklama yok.'}</p>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-4">
                  <Select label="Durum" value={ticketFormData.status} onChange={e => setTicketFormData({...ticketFormData, status: e.target.value as TicketStatus})}>
                    <option value="open">Açık</option>
                    <option value="assigned">Atandı</option>
                    <option value="in_progress">İşlemde</option>
                    <option value="completed">Tamamlandı</option>
                    <option value="closed">Kapalı</option>
                  </Select>
                  
                  <div>
                    <span className="block text-sm font-bold text-gray-700 mb-1">Bildiren</span>
                    <div className="bg-gray-100 p-2 rounded text-sm text-gray-700 border border-gray-200">
                       ID: {ticketFormData.reporterId}
                    </div>
                  </div>
               </div>

               <div className="space-y-4">
                  <Select label="Personel Ata" value={ticketFormData.assignedTo || ''} onChange={e => setTicketFormData({...ticketFormData, assignedTo: e.target.value})}>
                     <option value="">Atanmadı</option>
                     {data.staff.filter(s => s.role === 'technician').map(s => (
                       <option key={s.id} value={s.id}>{s.fullName} ({s.department})</option>
                     ))}
                  </Select>
                  
                  <div>
                    <span className="block text-sm font-bold text-gray-700 mb-1">Oluşturulma Tarihi</span>
                    <div className="flex items-center gap-2 text-gray-600 text-sm p-2">
                       <Clock size={16} /> 
                       {ticketFormData.createdAt ? new Date(ticketFormData.createdAt).toLocaleString('tr-TR') : '-'}
                    </div>
                  </div>
               </div>
            </div>

            <div className="flex justify-end pt-8 mt-4 border-t border-gray-100 gap-3">
              <Button onClick={() => setEditingTicketId(null)} variant="ghost">Kapat</Button>
              <Button onClick={() => handleUpdateTicket(undefined, undefined)} variant="primary">Güncelle</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}

export default App;
