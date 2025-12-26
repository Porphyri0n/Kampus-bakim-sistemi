
import React, { useState, useMemo } from 'react';
import { AppData, Staff, User, Location, Category, Role, Ticket } from '../types';
import { Card, Button, Badge, Modal, Input, Select } from './UI';
import { Edit2, Trash2, Plus, MapPin, Briefcase, User as UserIcon, Building, Folder, Clock, CheckCircle, Mail, AlertCircle } from 'lucide-react';
import { AVAILABLE_ICONS } from '../constants';

// --- Helper: Ticket History List ---
const TicketHistoryList: React.FC<{ tickets: Ticket[]; emptyMessage: string }> = ({ tickets, emptyMessage }) => {
  if (tickets.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock size={40} className="mx-auto mb-2 opacity-30" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map(t => (
        <div key={t.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors flex justify-between items-center">
          <div>
             <div className="font-bold text-sm text-gray-800">{t.title}</div>
             <div className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                <span className="bg-gray-100 px-1 rounded">{t.location}</span>
             </div>
          </div>
          <div>
            <span className={`text-xs px-2 py-1 rounded font-bold ${
              t.status === 'open' ? 'bg-red-100 text-red-800' : 
              t.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {t.status === 'open' ? 'Açık' : t.status === 'completed' ? 'Bitti' : 'İşlemde'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// --- Personnel Component ---
interface PersonnelProps {
  data: AppData;
  onAdd: (s: Omit<Staff, 'id'>) => void;
  onEdit: (id: string, s: Partial<Staff>) => void;
  onDelete: (id: string) => void;
}

export const PersonnelManagement: React.FC<PersonnelProps> = ({ data, onAdd, onEdit, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Staff>>({});
  const [selectedStaffForHistory, setSelectedStaffForHistory] = useState<Staff | null>(null);
  const [inviteSent, setInviteSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onEdit(editingId, formData);
    } else {
      // Yeni personel eklerken 'pending' statüsü ile ekle
      onAdd({ ...formData, status: 'pending' } as Omit<Staff, 'id'>);
      setInviteSent(true);
      setTimeout(() => setInviteSent(false), 3000);
    }
    setIsModalOpen(false);
  };

  const openModal = (staff?: Staff) => {
    setEditingId(staff?.id || null);
    setFormData(staff || { fullName: '', email: '', role: 'technician', department: '' });
    setIsModalOpen(true);
  };

  const openHistory = (staff: Staff) => {
    setSelectedStaffForHistory(staff);
    setHistoryModalOpen(true);
  };

  const staffTickets = useMemo(() => {
    if (!selectedStaffForHistory) return [];
    return data.tickets.filter(t => t.assignedTo === selectedStaffForHistory.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.tickets, selectedStaffForHistory]);

  return (
    <>
      <Card className="p-6 relative">
        {inviteSent && (
           <div className="absolute top-4 right-4 bg-green-100 text-green-800 px-4 py-2 rounded shadow-md flex items-center gap-2 text-sm font-bold z-10 animate-in slide-in-from-top-2">
             <Mail size={16} /> Davet e-postası gönderildi!
           </div>
        )}
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg flex items-center gap-2"><Briefcase className="text-blue-600" /> Personel Yönetimi</h3>
          <Button onClick={() => openModal()} icon={<Plus size={16} />} variant="primary">Ekle & Davet Et</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Soyad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bölüm</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                <th className="relative px-6 py-3"><span className="sr-only">İşlem</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.staff.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => openHistory(p)} title="Görevleri görmek için tıklayın">
                  <td className="px-6 py-4 flex items-center">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold mr-3 ${p.status === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                      {p.fullName[0]}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{p.fullName}</div>
                      <div className="text-xs text-gray-500">{p.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{p.department}</td>
                  <td className="px-6 py-4">
                    <Badge color={p.role === 'admin' ? 'red' : p.role === 'technician' ? 'blue' : 'gray'}>
                      {p.role === 'technician' ? 'Tekniker' : p.role === 'admin' ? 'Yönetici' : 'Personel'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    {p.status === 'pending' ? (
                       <Badge color="yellow">Davet Edildi</Badge>
                    ) : (
                       <Badge color="green">Aktif</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap text-sm font-medium">
                    {p.status === 'pending' && (
                        <button onClick={(e) => { e.stopPropagation(); setInviteSent(true); setTimeout(()=>setInviteSent(false), 2000); }} className="text-gray-400 hover:text-blue-600 mr-3" title="Tekrar Davet Gönder">
                          <Mail size={16} />
                        </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); openModal(p); }} className="text-blue-600 hover:text-blue-900 mr-3"><Edit2 size={16} /></button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(p.id); }} className="text-red-600 hover:text-red-900"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Personel Düzenle' : 'Yeni Personel Ekle & Davet Et'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-blue-50 p-3 rounded flex gap-2 text-sm text-blue-800 mb-2">
            <AlertCircle size={20} className="shrink-0" />
            <p>{editingId ? 'Kullanıcı bilgilerini güncelleyebilirsiniz.' : 'Eklendiğinde kullanıcıya kayıt olması ve şifre oluşturması için bir davet e-postası (simülasyon) gönderilecektir.'}</p>
          </div>
          <Input label="Ad Soyad" value={formData.fullName || ''} onChange={e => setFormData({...formData, fullName: e.target.value})} required />
          <Input label="Email" type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} required />
          <Input label="Bölüm" value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} />
          <Select label="Rol" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})}>
            <option value="technician">Tekniker</option>
            <option value="admin">Yönetici</option>
            <option value="staff">Personel</option>
          </Select>
          <div className="flex justify-end pt-4">
            <Button type="submit">{editingId ? 'Kaydet' : 'Davet Gönder'}</Button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal isOpen={historyModalOpen} onClose={() => setHistoryModalOpen(false)} title={`${selectedStaffForHistory?.fullName} - Görev Geçmişi`}>
        <TicketHistoryList tickets={staffTickets} emptyMessage="Bu personelin üzerinde atanmış bir görev bulunmuyor." />
      </Modal>
    </>
  );
};

// --- Users Component ---
export const UserManagement: React.FC<{ data: AppData; onAdd: (u: Omit<User, 'id'>) => void; onDelete: (id: string) => void }> = ({ data, onAdd, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [selectedUserForHistory, setSelectedUserForHistory] = useState<User | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData as Omit<User, 'id'>);
    setIsModalOpen(false);
  };

  const openHistory = (user: User) => {
    setSelectedUserForHistory(user);
    setHistoryModalOpen(true);
  };

  const userTickets = useMemo(() => {
    if (!selectedUserForHistory) return [];
    return data.tickets.filter(t => t.reporterId === selectedUserForHistory.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.tickets, selectedUserForHistory]);

  return (
    <>
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg flex items-center gap-2"><UserIcon className="text-green-600" /> Öğrenci / Kullanıcılar</h3>
          <Button onClick={() => { setFormData({}); setIsModalOpen(true); }} icon={<Plus size={16} />} variant="success">Ekle</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Soyad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bölüm / Fakülte</th>
                <th className="relative px-6 py-3"><span className="sr-only">İşlem</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => openHistory(u)} title="Bildirimleri görmek için tıklayın">
                  <td className="px-6 py-4 flex items-center">
                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold mr-3">
                      {u.fullName[0]}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{u.fullName}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{u.department}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={(e) => { e.stopPropagation(); onDelete(u.id); }} className="text-red-600 hover:text-red-900"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Yeni Kullanıcı">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Ad Soyad" value={formData.fullName || ''} onChange={e => setFormData({...formData, fullName: e.target.value})} required />
          <Input label="Email" type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} required />
          <Input label="Bölüm" value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} />
          <div className="flex justify-end pt-4">
            <Button type="submit" variant="success">Kaydet</Button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal isOpen={historyModalOpen} onClose={() => setHistoryModalOpen(false)} title={`${selectedUserForHistory?.fullName} - Arıza Bildirimleri`}>
        <TicketHistoryList tickets={userTickets} emptyMessage="Bu kullanıcıya ait arıza kaydı bulunmuyor." />
      </Modal>
    </>
  );
};

// --- Locations Component ---
export const LocationManagement: React.FC<{ data: AppData; onAddBuilding: (name: string) => void; onAddRoom: (bId: string, name: string) => void; onDeleteBuilding: (id: string) => void }> = ({ data, onAddBuilding, onAddRoom, onDeleteBuilding }) => {
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [isBuildingModalOpen, setIsBuildingModalOpen] = useState(false);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [tempName, setTempName] = useState('');

  const activeBuilding = data.locations.find(l => l.id === selectedBuilding);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Buildings List */}
      <Card className="flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-700 flex items-center gap-2"><Building size={18} /> Binalar</h3>
          <button onClick={() => { setTempName(''); setIsBuildingModalOpen(true); }} className="text-blue-600 hover:bg-blue-100 p-1 rounded"><Plus size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {data.locations.map(l => (
            <div 
              key={l.id} 
              onClick={() => setSelectedBuilding(l.id)}
              className={`p-3 rounded cursor-pointer flex justify-between items-center transition-colors ${selectedBuilding === l.id ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-gray-100 text-gray-700'}`}
            >
              <span className="font-medium">{l.name}</span>
              <button 
                onClick={(e) => { e.stopPropagation(); onDeleteBuilding(l.id); if(selectedBuilding===l.id) setSelectedBuilding(null); }} 
                className={`p-1 rounded hover:bg-white hover:bg-opacity-20 ${selectedBuilding === l.id ? 'text-white' : 'text-gray-400 hover:text-red-500'}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Rooms List */}
      <Card className="md:col-span-2 flex flex-col h-full overflow-hidden">
        {activeBuilding ? (
          <>
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div>
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Seçili Bina</span>
                <h3 className="font-bold text-lg text-gray-800">{activeBuilding.name}</h3>
              </div>
              <Button onClick={() => { setTempName(''); setIsRoomModalOpen(true); }} variant="success" size="sm" icon={<Plus size={14} />}>Oda Ekle</Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
               {activeBuilding.rooms.length === 0 ? (
                 <div className="text-center text-gray-400 mt-10">Bu binada kayıtlı oda yok.</div>
               ) : (
                 <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                   {activeBuilding.rooms.map((room, idx) => (
                     <div key={idx} className="bg-white border border-gray-200 p-3 rounded shadow-sm flex items-center gap-2 hover:border-blue-300 transition-colors">
                       <MapPin size={16} className="text-gray-400" />
                       <span className="font-medium text-gray-700">{room}</span>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Building size={64} className="mb-4 opacity-20" />
            <p>Odaları görmek için soldan bir bina seçin.</p>
          </div>
        )}
      </Card>

      {/* Modals */}
      <Modal isOpen={isBuildingModalOpen} onClose={() => setIsBuildingModalOpen(false)} title="Bina Ekle">
        <Input label="Bina Adı" value={tempName} onChange={e => setTempName(e.target.value)} autoFocus />
        <div className="flex justify-end pt-2"><Button onClick={() => { onAddBuilding(tempName); setIsBuildingModalOpen(false); }}>Ekle</Button></div>
      </Modal>
      <Modal isOpen={isRoomModalOpen} onClose={() => setIsRoomModalOpen(false)} title="Oda Ekle">
        <Input label="Oda Numarası / Adı" value={tempName} onChange={e => setTempName(e.target.value)} autoFocus />
        <div className="flex justify-end pt-2"><Button onClick={() => { if(selectedBuilding) onAddRoom(selectedBuilding, tempName); setIsRoomModalOpen(false); }} variant="success">Ekle</Button></div>
      </Modal>
    </div>
  );
};

// --- Categories Component ---
export const CategoryManagement: React.FC<{ data: AppData; onAdd: (name: string, icon: string) => void; onDelete: (id: string) => void }> = ({ data, onAdd, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [name, setName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState('Wrench');
  
    return (
      <>
        <Card className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2"><Folder className="text-indigo-600" /> Kategori Yönetimi</h3>
            <Button onClick={() => { setName(''); setIsModalOpen(true); }} icon={<Plus size={16} />} variant="primary">Yeni Kategori</Button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
             {data.categories.map(cat => (
               <div key={cat.id} className="group relative bg-white p-6 border rounded-xl shadow-sm hover:shadow-md transition-all text-center flex flex-col items-center justify-center gap-3">
                  <button onClick={() => onDelete(cat.id)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={16} />
                  </button>
                  <div className="h-12 w-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                    <Folder size={24} /> 
                  </div>
                  <span className="font-bold text-gray-800">{cat.name}</span>
               </div>
             ))}
          </div>
        </Card>
  
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Yeni Kategori">
          <div className="space-y-4">
            <Input label="Kategori Adı" value={name} onChange={e => setName(e.target.value)} />
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">İkon Seçin</label>
              <div className="grid grid-cols-6 gap-2">
                {AVAILABLE_ICONS.map(icon => (
                   <div 
                    key={icon} 
                    onClick={() => setSelectedIcon(icon)}
                    className={`border p-2 rounded cursor-pointer flex items-center justify-center hover:bg-gray-50 ${selectedIcon === icon ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-50' : ''}`}
                   >
                     {/* Simplified for demo: just showing generic icon if dynamic import is hard in one-shot, but assuming lucide is available globally or we use text */}
                     <span className="text-xs">{icon}</span>
                   </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={() => { if(name) { onAdd(name, selectedIcon); setIsModalOpen(false); } }}>Oluştur</Button>
            </div>
          </div>
        </Modal>
      </>
    );
  };
