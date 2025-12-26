
import React, { useState } from 'react';
import { AppData, CurrentUser, Ticket, TicketStatus } from '../types';
import { Card, Button, Modal, Input, Select, Badge } from './UI';
import { Plus, LogOut, MapPin, Clock, Search, AlertCircle, CheckCircle, Image as ImageIcon, X } from 'lucide-react';

interface StudentPortalProps {
  data: AppData;
  currentUser: CurrentUser;
  onLogout: () => void;
  onCreateTicket: (ticket: Partial<Ticket>) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({ data, currentUser, onLogout, onCreateTicket }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState<Partial<Ticket>>({ priority: '1' });
  const [searchTerm, setSearchTerm] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to compress image
  const compressImage = (base64Str: string, maxWidth = 800, maxHeight = 800): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7)); // Compress to JPEG 70%
      };
      img.onerror = (error) => {
        console.error("Image loading error:", error);
        resolve(base64Str); // Fallback to original if compression fails (though risky size-wise)
      };
    });
  };

  const myTickets = data.tickets
    .filter(t => t.reporterId === currentUser.id)
    .filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.location.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Dosya boyutu 5MB'dan küçük olmalıdır.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        try {
          const compressed = await compressImage(result);
          setPreviewImage(compressed);
          setNewTicket({ ...newTicket, imageUrl: compressed });
        } catch (error) {
          console.error("Resim işleme hatası:", error);
          alert("Resim işlenirken bir hata oluştu. Lütfen tekrar deneyiniz.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    setNewTicket({ ...newTicket, imageUrl: undefined });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.title || !newTicket.category || !newTicket.location) {
      alert("Lütfen zorunlu alanları doldurunuz.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateTicket({
        ...newTicket,
        reporterId: currentUser.id,
        status: 'open'
      });
      setIsModalOpen(false);
      setNewTicket({ priority: '1' });
      setPreviewImage(null);
    } catch (error) {
      console.error("Bildirim hatası:", error);
      alert("Bildirim oluşturulurken bir hata oluştu. Lütfen tekrar deneyiniz.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (s: TicketStatus) => {
    switch (s) {
      case 'open': return <Badge color="red">Sırada</Badge>;
      case 'assigned': return <Badge color="blue">İnceleniyor</Badge>;
      case 'in_progress': return <Badge color="yellow">Tamir Ediliyor</Badge>;
      case 'completed': return <Badge color="green">Tamamlandı</Badge>;
      case 'closed': return <Badge color="gray">Kapalı</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Mobile-style Header */}
      <header className="bg-blue-700 text-white p-4 shadow-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg">Öğrenci Portalı</h1>
            <p className="text-xs text-blue-200">Hoş geldin, {currentUser.fullName.split(' ')[0]}</p>
          </div>
          <Button variant="ghost" className="text-white hover:bg-blue-600 flex items-center gap-2" onClick={onLogout} size="sm">
            <LogOut size={18} /> <span className="hidden sm:inline">Çıkış Yap</span>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-4xl mx-auto w-full space-y-6">

        {/* Action Card */}
        <Card className="p-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-none shadow-lg">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold mb-1">Bir Sorun mu Var?</h2>
              <p className="text-blue-100 text-sm">Kampüs içinde karşılaştığın arızaları bize hemen bildir.</p>
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-white text-blue-700 hover:bg-blue-50 border-none shadow-md w-full md:w-auto"
              size="lg"
            >
              <Plus size={20} className="mr-2" /> Arıza Bildir
            </Button>
          </div>
        </Card>

        {/* Filters */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Geçmiş bildirimlerinde ara..."
            className="w-full pl-10 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Ticket List */}
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 flex items-center gap-2">
            <Clock size={18} /> Geçmiş Bildirimlerim
          </h3>

          {myTickets.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
              <CheckCircle size={48} className="mx-auto text-green-200 mb-2" />
              <p className="text-gray-500">Henüz bir bildirim yapmadın.</p>
            </div>
          ) : (
            myTickets.map(ticket => (
              <div key={ticket.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    {ticket.imageUrl && (
                      <div className="w-12 h-12 rounded bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-200">
                        <img src={ticket.imageUrl} alt="Arıza" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <span className="font-bold text-gray-800">{ticket.title}</span>
                  </div>
                  {getStatusBadge(ticket.status)}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center text-xs text-gray-500 gap-2 mb-3 mt-1">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {ticket.location}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>{ticket.category}</span>
                  <span className="hidden sm:inline">•</span>
                  <span>{new Date(ticket.createdAt).toLocaleDateString('tr-TR')}</span>
                </div>
                {ticket.description && (
                  <div className="bg-gray-50 p-3 rounded text-sm text-gray-600">
                    {ticket.description}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Mobile Logout Button (Visible only on small screens at the bottom) */}
        <div className="md:hidden pt-4 border-t border-gray-200">
          <Button variant="secondary" className="w-full text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700" onClick={onLogout}>
            <LogOut size={18} className="mr-2" /> Hesaptan Çıkış Yap
          </Button>
        </div>

      </main>

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Yeni Arıza Bildirimi">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="bg-blue-50 p-3 rounded-md flex gap-3 text-sm text-blue-800 mb-4">
            <AlertCircle className="shrink-0" size={20} />
            <p>Lütfen arızanın konumunu ve detaylarını mümkün olduğunca açık bir şekilde belirtiniz.</p>
          </div>

          <Input label="Konu Başlığı" placeholder="Örn: Projeksiyon açılmıyor" value={newTicket.title || ''} onChange={e => setNewTicket({ ...newTicket, title: e.target.value })} required />

          <Select label="Kategori" value={newTicket.category || ''} onChange={e => setNewTicket({ ...newTicket, category: e.target.value })} required>
            <option value="">Seçiniz...</option>
            {data.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </Select>

          <Select label="Konum" value={newTicket.location || ''} onChange={e => setNewTicket({ ...newTicket, location: e.target.value })} required>
            <option value="">Seçiniz...</option>
            {data.locations.map(l => (
              <optgroup key={l.id} label={l.name}>
                {l.rooms.map(r => <option key={`${l.id}-${r}`} value={`${l.name} - ${r}`}>{l.name} - {r}</option>)}
              </optgroup>
            ))}
          </Select>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Detaylı Açıklama</label>
            <textarea
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              rows={3}
              value={newTicket.description || ''}
              onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
              placeholder="Sorunu detaylandırın..."
            />
          </div>

          {/* Photo Upload Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Fotoğraf Ekle (İsteğe Bağlı)</label>
            {!previewImage ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <ImageIcon className="mx-auto text-gray-400 mb-2" size={24} />
                <p className="text-sm text-gray-500">Fotoğraf seçmek için tıklayın</p>
              </div>
            ) : (
              <div className="relative rounded-lg overflow-hidden border border-gray-200 inline-block group">
                <img src={previewImage} alt="Önizleme" className="h-32 object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" variant="primary" className="w-full sm:w-auto" disabled={isSubmitting}>
              {isSubmitting ? 'Gönderiliyor...' : 'Bildirimi Gönder'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
