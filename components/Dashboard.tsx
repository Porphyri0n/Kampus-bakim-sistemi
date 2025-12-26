import React, { useState, useMemo } from 'react';
import { AppData, Ticket, TicketStatus, Priority } from '../types';
import { Card, StatCard, Button, Badge } from './UI';
import { Plus, Filter, Calendar, MapPin, User, ChevronDown, Search } from 'lucide-react';

interface DashboardProps {
  data: AppData;
  onOpenCreateTicket: () => void;
  onOpenTicketDetail: (ticketId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, onOpenCreateTicket, onOpenTicketDetail }) => {
  const [filterBuilding, setFilterBuilding] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterTech, setFilterTech] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortType, setSortType] = useState('newest');

  // Stats Logic
  const stats = useMemo(() => {
    return data.tickets.reduce(
      (acc, t) => {
        if (t.status === 'open') acc.open++;
        else if (t.status === 'completed' || t.status === 'closed') acc.completed++;
        else acc.active++;
        return acc;
      },
      { open: 0, active: 0, completed: 0 }
    );
  }, [data.tickets]);

  // Filtering & Sorting Logic
  const filteredTickets = useMemo(() => {
    let result = data.tickets.filter(t => 
      (!filterBuilding || t.location.includes(filterBuilding)) &&
      (!filterCategory || t.category === filterCategory) &&
      (!filterTech || t.assignedTo === filterTech) &&
      (!filterStatus || t.status === filterStatus)
    );

    result.sort((a, b) => {
      if (sortType === 'priority') return parseInt(b.priority) - parseInt(a.priority);
      if (sortType === 'status') return a.status.localeCompare(b.status);
      if (sortType === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Newest default
    });

    return result;
  }, [data.tickets, filterBuilding, filterCategory, filterTech, filterStatus, sortType]);

  const getPriorityBadge = (p: Priority) => {
    if (p === '2') return <span className="text-red-600 font-bold flex items-center gap-1">Acil</span>;
    if (p === '1') return <span className="text-blue-600">Normal</span>;
    return <span className="text-gray-500">Düşük</span>;
  };

  const getStatusBadge = (s: TicketStatus) => {
    const map: Record<TicketStatus, { label: string; color: 'red' | 'blue' | 'green' | 'yellow' | 'gray' }> = {
      open: { label: 'Açık', color: 'red' },
      assigned: { label: 'Atandı', color: 'blue' },
      in_progress: { label: 'İşlemde', color: 'yellow' },
      completed: { label: 'Tamamlandı', color: 'green' },
      closed: { label: 'Kapalı', color: 'gray' },
    };
    const config = map[s];
    return <Badge color={config.color}>{config.label}</Badge>;
  };

  const getAssigneeName = (id: string | null) => {
    if (!id) return <span className="text-gray-400 italic">Atanmadı</span>;
    return data.staff.find(s => s.id === id)?.fullName || 'Bilinmiyor';
  };

  const getReporterName = (id: string) => {
    const user = data.users.find(u => u.id === id) || data.staff.find(s => s.id === id);
    return user?.fullName || 'Bilinmiyor';
  };

  // Get unique building names for filter
  const uniqueBuildings = useMemo(() => Array.from(new Set(data.locations.map(l => l.name))), [data.locations]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Açık Arızalar" value={stats.open} color="red" />
        <StatCard title="İşlemdeki Görevler" value={stats.active} color="yellow" />
        <StatCard title="Tamamlanan" value={stats.completed} color="green" />
      </div>

      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row justify-between md:items-center space-y-4 md:space-y-0 mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Arıza & Görev Havuzu</h3>
              <p className="text-sm text-gray-500">Sistemdeki tüm kayıtların güncel listesi</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <select 
                  className="appearance-none bg-white border border-gray-300 text-gray-900 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm shadow-sm"
                  value={sortType}
                  onChange={(e) => setSortType(e.target.value)}
                >
                  <option value="newest">En Yeni</option>
                  <option value="oldest">En Eski</option>
                  <option value="priority">Öncelik</option>
                  <option value="status">Durum</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <ChevronDown size={14} />
                </div>
              </div>
              <Button onClick={onOpenCreateTicket} icon={<Plus size={16} />} variant="danger">
                Yeni Kayıt
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <select className="border border-gray-300 bg-white text-gray-900 rounded p-2 text-sm w-full outline-none shadow-sm" value={filterBuilding} onChange={e => setFilterBuilding(e.target.value)}>
              <option value="">Tüm Binalar</option>
              {uniqueBuildings.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            <select className="border border-gray-300 bg-white text-gray-900 rounded p-2 text-sm w-full outline-none shadow-sm" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              <option value="">Tüm Kategoriler</option>
              {data.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select className="border border-gray-300 bg-white text-gray-900 rounded p-2 text-sm w-full outline-none shadow-sm" value={filterTech} onChange={e => setFilterTech(e.target.value)}>
              <option value="">Tüm Teknisyenler</option>
              {data.staff.filter(s => s.role === 'technician').map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
            <select className="border border-gray-300 bg-white text-gray-900 rounded p-2 text-sm w-full outline-none shadow-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Tüm Durumlar</option>
              <option value="open">Açık</option>
              <option value="assigned">Atandı</option>
              <option value="completed">Tamamlandı</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {filteredTickets.length === 0 ? (
            <div className="text-center py-16 flex flex-col items-center justify-center text-gray-400">
              <Search size={48} className="mb-4 opacity-50" />
              <h3 className="text-lg font-medium text-gray-900">Kayıt Bulunamadı</h3>
              <p>Filtreleri değiştirmeyi deneyin.</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Başlık / Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Konum</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Bildiren</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atanan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Öncelik</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTickets.map((ticket) => (
                  <tr 
                    key={ticket.id} 
                    onClick={() => onOpenTicketDetail(ticket.id)}
                    className="hover:bg-blue-50 cursor-pointer transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{ticket.title}</div>
                      <div className="text-xs text-gray-500 flex items-center mt-1">
                        <span className="bg-gray-100 px-2 py-0.5 rounded-full">{ticket.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <MapPin size={12} /> {ticket.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 hidden lg:table-cell">
                       <div className="flex items-center gap-1">
                        <User size={12} className="text-gray-400" /> {getReporterName(ticket.reporterId)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{getAssigneeName(ticket.assignedTo)}</td>
                    <td className="px-6 py-4 text-sm">{getPriorityBadge(ticket.priority)}</td>
                    <td className="px-6 py-4">{getStatusBadge(ticket.status)}</td>
                    <td className="px-6 py-4 text-xs text-right text-gray-400 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Calendar size={12} />
                        {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};