
import { AppData } from './types';

export const INITIAL_DATA: AppData = {
  settings: {
    companyName: "Türk Hava Kurumu Üniversitesi",
    contactEmail: "destek@thk.edu.tr",
    contactPhone: "0312 444 0 845",
    logoUrl: "",
    maintenanceMode: false
  },
  staff: [
    { id: "s1", fullName: "Mehmet Usta", email: "mehmet@thk.edu.tr", role: "technician", department: "Teknik İşler - Elektrik", status: 'active' },
    { id: "s2", fullName: "Ayşe Teknik", email: "ayse@thk.edu.tr", role: "technician", department: "Bilgi İşlem", status: 'active' },
    { id: "s3", fullName: "Ali Temiz", email: "ali@thk.edu.tr", role: "staff", department: "Destek Hizmetleri", status: 'active' },
    { id: "s4", fullName: "Yönetici Admin", email: "ebaser@stu.thk.edu.tr", role: "admin", department: "Rektörlük", status: 'active' },
    { id: "s5", fullName: "Kemal Demir", email: "kemal@thk.edu.tr", role: "technician", department: "Teknik İşler - Su", status: 'active' },
    { id: "s6", fullName: "Fatma Şahin", email: "fatma@thk.edu.tr", role: "staff", department: "Kütüphane", status: 'active' },
    { id: "s7", fullName: "Mustafa Kaya", email: "mustafa@thk.edu.tr", role: "staff", department: "Güvenlik", status: 'active' }
  ],
  users: [
    { id: "u1", fullName: "Ahmet Yılmaz", email: "ahmet@std.thk.edu.tr", department: "Uçak Mühendisliği" },
    { id: "u2", fullName: "Zeynep Kaya", email: "zeynep@std.thk.edu.tr", department: "Pilotaj" },
    { id: "u3", fullName: "Can Demir", email: "can@std.thk.edu.tr", department: "Uzay Mühendisliği" },
    { id: "u4", fullName: "Barış Özkan", email: "baris@std.thk.edu.tr", department: "Sivil Havacılık" },
    { id: "u5", fullName: "Elif Yılmaz", email: "elif@std.thk.edu.tr", department: "Pilotaj" },
    { id: "u6", fullName: "Burak Çelik", email: "burak@std.thk.edu.tr", department: "Bilgisayar Mühendisliği" }
  ],
  locations: [
    { id: "l1", name: "Havacılık ve Uzay Bilimleri Fak.", rooms: ["Z-01", "101", "102", "Konferans Salonu"] },
    { id: "l2", name: "Mühendislik Fakültesi", rooms: ["Lab A", "Lab B", "Amfi 1", "Amfi 2"] },
    { id: "l3", name: "Merkezi Yemekhane", rooms: ["Mutfak", "Ana Salon", "Personel Odası"] },
    { id: "l4", name: "Kütüphane", rooms: ["Okuma Salonu", "Grup Çalışma Odası", "Arşiv"] }
  ],
  categories: [
    { id: "c1", name: "Elektrik", icon: "Zap" },
    { id: "c2", name: "Su / Tesisat", icon: "Droplets" },
    { id: "c3", name: "Bilişim / Ağ", icon: "Wifi" },
    { id: "c4", name: "Mobilya", icon: "Armchair" },
    { id: "c5", name: "Donanım", icon: "Monitor" }
  ],
  tickets: [
    { id: "t1", title: "Projeksiyon Çalışmıyor", category: "Donanım", location: "Mühendislik Fakültesi - Amfi 1", priority: "2", status: "open", description: "Kumanda kayıp, cihaz sinyal almıyor.", assignedTo: null, reporterId: "u1", createdAt: new Date().toISOString() },
    { id: "t2", title: "Musluk Damlatıyor", category: "Su / Tesisat", location: "Merkezi Yemekhane - Mutfak", priority: "1", status: "assigned", description: "Sürekli damlatıyor, conta değişmeli.", assignedTo: "s1", reporterId: "u3", createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: "t3", title: "İnternet Bağlantısı Yok", category: "Bilişim / Ağ", location: "Havacılık ve Uzay Bilimleri Fak. - 102", priority: "0", status: "completed", description: "Switch portu arızalıydı, değiştirildi.", assignedTo: "s2", reporterId: "u2", createdAt: new Date(Date.now() - 172800000).toISOString(), completedAt: new Date(Date.now() - 86400000).toISOString() },
    { id: "t4", title: "Prizden Ses Geliyor", category: "Elektrik", location: "Havacılık ve Uzay Bilimleri Fak. - Z-01", priority: "2", status: "completed", description: "Kısa devre riski giderildi.", assignedTo: "s1", reporterId: "u1", createdAt: new Date(Date.now() - 604800000).toISOString(), completedAt: new Date(Date.now() - 100000000).toISOString() },
    { id: "t5", title: "Sandalye Kırık", category: "Mobilya", location: "Merkezi Yemekhane - Ana Salon", priority: "0", status: "open", description: "Ayağı sallanıyor.", assignedTo: null, reporterId: "u2", createdAt: new Date().toISOString() }
  ]
};

export const AVAILABLE_ICONS = ["Zap", "Droplets", "Wifi", "Armchair", "Monitor", "Wrench", "Hammer", "Lightbulb"];
