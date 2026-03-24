
export type Role = 'admin' | 'technician' | 'staff';
export type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'closed';
export type Priority = '0' | '1' | '2'; // 0: Low, 1: Normal, 2: High


export interface User {
  id: string;
  fullName: string;
  email: string;
  department: string;
}

export interface Staff {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  department: string;
  status?: 'active' | 'pending'; // New field for registration status
}

// Union type for the active session
export type CurrentUser = (Staff | User) & { type: 'staff' | 'student' };

export interface Location {
  id: string;
  name: string;
  rooms: string[];
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Storing icon name as string
}

export interface Ticket {
  id: string;
  title: string;
  category: string;
  location: string;
  priority: Priority;
  status: TicketStatus;
  description: string;
  assignedTo: string | null; // Staff ID
  reporterId: string; // User or Staff ID
  createdAt: string; // ISO Date string
  completedAt?: string; // ISO Date string
  imageUrl?: string; // Base64 string for photo upload
}

export interface CompanySettings {
  companyName: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl: string;
  maintenanceMode: boolean;
}

export interface AppData {
  settings: CompanySettings;
  staff: Staff[];
  users: User[];
  locations: Location[];
  categories: Category[];
  tickets: Ticket[];
}

export type ViewState = 'dashboard' | 'reports' | 'users' | 'personnel' | 'locations' | 'categories' | 'settings';
