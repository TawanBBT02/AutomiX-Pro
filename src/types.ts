export type Role = 'Service Advisor' | 'Technician' | 'Garage Owner';

export type ThemeMode = 'dark' | 'light' | 'midnight';

export type Language = 'th' | 'en';

export type JobStage =
  | 'Received'
  | 'Quoting'
  | 'In Progress'
  | 'Waiting for Parts'
  | 'Completed'
  | 'Closed';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type QuoteStatus = 'Draft' | 'Sent' | 'Approved' | 'Declined';

export type PaymentStatus = 'Pending' | 'Paid' | 'Overdue' | 'Refunded';

export type TechStatus = 'Available' | 'Busy' | 'On Break' | 'Off Duty' | 'Off Shift';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
  vehicleIds: string[];
  notes?: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  color: string;
  mileage: number;
  vin?: string;
  engine?: string;
  transmission?: string;
}

export interface Technician {
  id: string;
  name: string;
  role?: string;
  skills: string[];
  specialties?: string[];
  status: TechStatus;
  avatarUrl?: string;
  hourlyRate?: number;
  phone?: string;
  email?: string;
  completedToday?: number;
  currentJobId?: string | null;
  joinedDate?: string;
}

export interface InventoryPart {
  id: string;
  name: string;
  partNumber: string;
  category: 'Brakes' | 'Engine' | 'Electrical' | 'Suspension' | 'Filters' | 'Fluids' | 'Tires' | 'AC/Cooling' | 'General';
  cost: number;
  retail: number;
  quantity: number;
  reorderThreshold: number;
  status: StockStatus;
  binLocation: string;
  supplier?: string;
  description?: string;
  compatibleModels?: string[];
  lastRestocked?: string;
}

export interface PartLineItem {
  partId: string;
  partName?: string;
  qty: number;
  unitPrice: number;
  unitCost?: number;
}

export interface LaborLineItem {
  id: string;
  description: string;
  hours: number;
  rate: number;
  techId?: string;
}

export interface RepairOrder {
  id: string;
  vehicleId: string;
  customerId: string;
  stage: JobStage;
  reportedIssue: string;
  diagnosis?: string;
  mileageAtIntake: number;
  fuelLevel: 'E' | '1/4' | '1/2' | '3/4' | 'Full';
  intakePhotos: string[];
  assignedTechId: string;
  stageEnteredAt: string;
  createdAt: string;
  slaHours: number;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  lineItems: {
    parts: PartLineItem[];
    labor: LaborLineItem[];
  };
  quoteStatus: QuoteStatus;
  paymentStatus: PaymentStatus;
  discountPercent?: number;
  taxPercent?: number;
  notes?: { id: string; author: string; text: string; timestamp: string }[];
  completedAt?: string;
  closedAt?: string;
  paidAt?: string;
}

export interface WarrantyInfo {
  part: string;
  durationMonths: number;
  startDate: string;
  active: boolean;
  notes?: string;
}

export interface ServiceHistoryRecord {
  id: string;
  vehicleId: string;
  repairOrderId: string;
  date: string;
  summary: string;
  mileage: number;
  totalCost: number;
  warranty?: WarrantyInfo;
  pendingMaintenance: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  timestamp: string;
  read: boolean;
  jobId?: string;
  plate?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  message: string;
  duration?: number;
}
