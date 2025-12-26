
import React, { useState } from 'react';
import { AppData, CurrentUser, Ticket, TicketStatus } from '../types';
import { Card, Button, Modal, Badge, Select } from './UI';
import { LogOut, CheckCircle, Clock, MapPin, Play, CheckSquare, AlertCircle, ChevronRight, History } from 'lucide-react';

interface TechnicianPortalProps {
  data: AppData;
  currentUser: CurrentUser;
  onLogout: () => void;
  onUpdateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
}

export const TechnicianPortal: React.FC<TechnicianPortalProps> = ({ data, currentUser, onLogout, onUpdateTicket }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [note, setNote] = useState('');

  // Filter Tickets
  const myTickets = data.tickets.filter(t => t.assignedTo === currentUser.id);
  
  const activeTasks = myTickets.filter(t => ['assigned', 'in_progress', 'open'].includes(t.status));
  const completedTasks = myTickets.filter(t => ['completed', 'closed'].includes(t.status));

  // Sort: High priority first, then oldest
  activeTasks.sort((a, b) => {
    if (b.priority !== a.priority) return parseInt(b.priority) - parseInt(a.priority);
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  // Sort: Newest first
  completedTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleStatusChange = (ticketId: string, newStatus: TicketStatus) => {
    onUpdateTicket(ticketId, { 
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined 
    });
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(null); // Close modal on quick action
    }
  };

  const handleSaveDetail = () => {
    if (!selectedTicket) return;
    onUpdateTicket(selectedTicket.id, {
      description: note // Appending note logic could be more complex in real app
    });
    setSelectedTicket(null);
  };

  const openTicketDetail = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setNote(ticket.description);
  };

  const getPriorityColor = (p: string) => {
    if (p === '2') return 'border-l-4 border-l-red-500 bg-red-50';
    if (p === '1') return 'border-l-4 border-l-blue-500';
    return 'border-l-4 border-l-gray-300';
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-gray-900 text-white p-4 shadow-lg sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg">
                {currentUser.fullName[0]}
             </div>
             <div>
               <h1 className="font-bold text-sm md:text-base">{currentUser.fullName}</h1>
               <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="uppercase tracking-wider">{currentUser.role === 'technician' ? 'Tekniker' : 'Personel'}</span>
                  <span>•</span>
                  <span>{currentUser.department}</span>
               </div>
             </div>
          </div>
          <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-gray-800" onClick={onLogout}>
            <LogOut size={20} />
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-5xl mx-auto w-full space-y-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-sm border-t-4 border-blue-500">
             <div className="text-gray-500 text-xs font-bold uppercase">Aktif Görev</div>
             <div className="text-3xl font-bold text-gray-800 mt-1">{activeTasks.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border-t-4 border-green-500">
             <div className="text-gray-500 text-xs font-bold uppercase">Tamamlanan</div>
             <div className="text-3xl font-bold text-gray-800 mt-1">{completedTasks.length}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-300">
          <button 
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'active' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500 hover:bg-gray-200'}`}
          >
            <CheckSquare size={18} /> Yapılacaklar ({activeTasks.length})
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600 bg-white' : 'text-gray-500 hover:bg-gray-200'}`}
          >
            <History size={18} /> Geçmiş ({completedTasks.length})
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 pb-20">
          {activeTab === 'active' ? (
            activeTasks.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center opacity-60">
                <CheckCircle size={64} className="text-green-500 mb-4" />
                <h3 className="text-xl font-bold text-gray-700">Harika!</h3>
                <p>Şu an üzerinde bekleyen bir görev yok.</p>
              </div>
            ) : (
              activeTasks.map(ticket => (
                <div key={ticket.id} className={`bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 ${getPriorityColor(ticket.priority)}`}>
                  <div className="flex-1 cursor-pointer" onClick={() => openTicketDetail(ticket)}>
                     <div className="flex justify-between items-start mb-2">
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-medium">
                          {ticket.category}
                        </span>
                        {ticket.priority === '2' && <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded font-bold animate-pulse">ACİL</span>}
                     </div>
                     <h3 className="font-bold text-lg text-gray-800 mb-1">{ticket.title}</h3>
                     <div className="flex items-center text-sm text-gray-500 gap-2 mb-2">
                        <MapPin size={14} className="shrink-0" /> {ticket.location}
                     </div>
                     <div className="flex items-center text-xs text-gray-400 gap-2">
                        <Clock size={12} /> {new Date(ticket.createdAt).toLocaleDateString()} - {new Date(ticket.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </div>
                  </div>
                  
                  <div className="flex md:flex-col justify-end gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-3 md:pt-0 md:pl-4">
                    {ticket.status === 'assigned' || ticket.status === 'open' ? (
                      <Button onClick={() => handleStatusChange(ticket.id, 'in_progress')} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs md:text-sm" icon={<Play size={14} />}>
                        Başla
                      </Button>
                    ) : (
                      <Button onClick={() => handleStatusChange(ticket.id, 'completed')} className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs md:text-sm" icon={<CheckCircle size={14} />}>
                        Bitir
                      </Button>
                    )}
                    <Button onClick={() => openTicketDetail(ticket)} variant="secondary" className="flex-1 text-xs md:text-sm">Detay</Button>
                  </div>
                </div>
              ))
            )
          ) : (
            // History Tab
            completedTasks.map(ticket => (
              <div key={ticket.id} className="bg-white rounded-lg shadow-sm p-4 opacity-75 hover:opacity-100 transition-opacity">
                 <div className="flex justify-between items-center mb-1">
                    <h3 className="font-bold text-gray-800 line-through">{ticket.title}</h3>
                    <Badge color="green">Tamamlandı</Badge>
                 </div>
                 <div className="text-sm text-gray-500 flex justify-between">
                    <span>{ticket.location}</span>
                    <span className="text-xs">{ticket.completedAt ? new Date(ticket.completedAt).toLocaleDateString() : '-'}</span>
                 </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Task Detail Modal */}
      <Modal isOpen={!!selectedTicket} onClose={() => setSelectedTicket(null)} title="Görev Detayı">
         {selectedTicket && (
           <div className="space-y-4">
              {/* Photo Display if available */}
              {selectedTicket.imageUrl && (
                 <div className="mb-4 rounded-lg overflow-hidden border border-gray-200">
                    <img src={selectedTicket.imageUrl} alt="Hasar Fotoğrafı" className="w-full h-48 object-cover" />
                    <div className="bg-gray-100 text-xs p-2 text-center text-gray-500">Bildirilen Hasar Fotoğrafı</div>
                 </div>
              )}

              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex items-start gap-2 text-gray-700 mb-2">
                   <AlertCircle size={18} className="mt-1 text-blue-500 shrink-0" />
                   <div>
                     <span className="font-bold text-sm block">Açıklama:</span>
                     <p className="text-sm">{selectedTicket.description || 'Açıklama yok.'}</p>
                   </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mt-2 pt-2 border-t border-gray-200">
                   <MapPin size={16} /> 
                   <span className="font-medium">{selectedTicket.location}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Notlar / Güncelleme</label>
                <textarea 
                  className="w-full border border-gray-300 rounded p-2 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Yapılan işlemler..."
                ></textarea>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                 {selectedTicket.status !== 'completed' && (
                   <Button onClick={() => handleStatusChange(selectedTicket.id, 'completed')} variant="success" className="w-full justify-center">
                      Görevi Tamamla
                   </Button>
                 )}
                 <div className="flex gap-2">
                    <Button onClick={handleSaveDetail} variant="primary" className="flex-1 justify-center">Notu Kaydet</Button>
                    <Button onClick={() => setSelectedTicket(null)} variant="secondary" className="flex-1 justify-center">Kapat</Button>
                 </div>
              </div>
           </div>
         )}
      </Modal>
    </div>
  );
};
