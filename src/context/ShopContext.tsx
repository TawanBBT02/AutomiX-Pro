import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Role,
  ThemeMode,
  Language,
  JobStage,
  Customer,
  Vehicle,
  Technician,
  InventoryPart,
  RepairOrder,
  ServiceHistoryRecord,
  NotificationItem,
  ToastMessage,
  PaymentStatus,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  INITIAL_CUSTOMERS,
  INITIAL_VEHICLES,
  INITIAL_TECHNICIANS,
  INITIAL_INVENTORY,
  INITIAL_REPAIR_ORDERS,
  INITIAL_SERVICE_HISTORY,
  INITIAL_NOTIFICATIONS,
} from '../data/initialData';

export type ScreenType =
  | 'dashboard'
  | 'kanban'
  | 'inventory'
  | 'customers'
  | 'billing'
  | 'staff'
  | 'reports';

interface ShopContextType {
  // Navigation, Role, Theme & Language
  currentScreen: ScreenType;
  setCurrentScreen: (screen: ScreenType) => void;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  activeTechId: string;
  setActiveTechId: (techId: string) => void;
  activeTechnician?: Technician;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (typeof TRANSLATIONS)['th'];

  // Core Data
  customers: Customer[];
  vehicles: Vehicle[];
  technicians: Technician[];
  inventory: InventoryPart[];
  repairOrders: RepairOrder[];
  serviceHistory: ServiceHistoryRecord[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];

  // Modals & Drawers state
  selectedVehiclePlateForHistory: string | null;
  openVehicleHistory: (plateOrId: string) => void;
  closeVehicleHistory: () => void;

  selectedJobId: string | null;
  jobDetailInitialTab: 'intake' | 'quote' | 'history';
  openJobDetail: (jobId: string, initialTab?: 'intake' | 'quote' | 'history') => void;
  closeJobDetail: () => void;

  isNewIntakeModalOpen: boolean;
  openNewIntakeModal: () => void;
  closeNewIntakeModal: () => void;

  selectedPartIdForDrawer: string | null;
  openPartDrawer: (partId: string) => void;
  closePartDrawer: () => void;

  printInvoiceJobId: string | null;
  openPrintInvoice: (jobId: string) => void;
  closePrintInvoice: () => void;

  inventoryFilterState: string;
  setInventoryFilterState: (filter: string) => void;

  // Actions
  addToast: (message: string, type?: 'success' | 'warning' | 'danger' | 'info') => void;
  removeToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  moveJobStage: (jobId: string, targetStage: JobStage) => void;
  createIntakeJob: (newJob: Omit<RepairOrder, 'id' | 'createdAt' | 'stageEnteredAt'>) => string;
  updateJob: (jobId: string, updates: Partial<RepairOrder>) => void;
  deleteJob: (jobId: string) => void;
  closeJobWithDeduction: (jobId: string) => void;

  addPart: (part: Omit<InventoryPart, 'id'>) => string;
  updatePart: (partId: string, updates: Partial<InventoryPart>) => void;
  restockPart: (partId: string, addedQty: number) => void;

  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'vehicleIds'> & { vehicleIds?: string[] }) => string;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => string;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;

  addTechnician: (tech: Omit<Technician, 'id'>) => string;
  updateTechnician: (id: string, updates: Partial<Technician>) => void;

  updatePaymentStatus: (jobId: string, status: PaymentStatus) => void;
  resetToDefaultData: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'autofix_hub_';

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation, Role, Theme & Language
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard');
  const [currentRole, setCurrentRoleState] = useState<Role>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}role`);
    return (saved === 'Technician' || saved === 'Garage Owner' || saved === 'Service Advisor')
      ? (saved as Role)
      : 'Service Advisor';
  });

  const [activeTechId, setActiveTechIdState] = useState<string>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}active_tech_id`);
    return saved || 'tech_001';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}theme`);
    return (saved === 'light' || saved === 'midnight' || saved === 'dark') ? (saved as ThemeMode) : 'dark';
  });
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}language`);
    return (saved === 'en' || saved === 'th') ? (saved as Language) : 'th';
  });

  const t = TRANSLATIONS[language] || TRANSLATIONS.th;

  const setCurrentRole = (newRole: Role) => {
    setCurrentRoleState(newRole);
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}role`, newRole);

    // Auto-redirect if current screen is not accessible in the new role
    if (newRole === 'Technician') {
      if (currentScreen === 'billing' || currentScreen === 'reports') {
        setCurrentScreen('dashboard');
      }
      addToast(`Simulating Role: Technician (Active Bay View)`, 'info');
    } else if (newRole === 'Service Advisor') {
      if (currentScreen === 'reports') {
        setCurrentScreen('dashboard');
      }
      addToast(`Simulating Role: Service Advisor (Front-of-House)`, 'info');
    } else {
      addToast(`Simulating Role: Garage Owner (Full Management Access)`, 'info');
    }
  };

  const setActiveTechId = (techId: string) => {
    setActiveTechIdState(techId);
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}active_tech_id`, techId);
    const tech = technicians.find((t) => t.id === techId);
    if (tech) {
      addToast(`Acting as Technician: ${tech.name} (${tech.role || 'Mechanic'})`, 'info');
    }
  };

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}language`, newLang);
    document.documentElement.lang = newLang;
    addToast(newLang === 'th' ? 'เปลี่ยนภาษาเป็น: ภาษาไทย (TH)' : 'Language switched to: English (EN)', 'info');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'th' ? 'en' : 'th');
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}theme`, newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : theme === 'light' ? 'midnight' : 'dark';
    setTheme(nextTheme);
    addToast(`Theme switched to ${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)} Mode`, 'info');
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Core Data with localStorage initialization
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}customers`);
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}vehicles`);
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [technicians, setTechnicians] = useState<Technician[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}technicians`);
    return saved ? JSON.parse(saved) : INITIAL_TECHNICIANS;
  });

  const [inventory, setInventory] = useState<InventoryPart[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}inventory`);
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [repairOrders, setRepairOrders] = useState<RepairOrder[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}repairOrders`);
    return saved ? JSON.parse(saved) : INITIAL_REPAIR_ORDERS;
  });

  const [serviceHistory, setServiceHistory] = useState<ServiceHistoryRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}serviceHistory`);
    return saved ? JSON.parse(saved) : INITIAL_SERVICE_HISTORY;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}notifications`);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // UI state
  const [selectedVehiclePlateForHistory, setSelectedVehiclePlateForHistory] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [jobDetailInitialTab, setJobDetailInitialTab] = useState<'intake' | 'quote' | 'history'>('intake');
  const [isNewIntakeModalOpen, setIsNewIntakeModalOpen] = useState(false);
  const [selectedPartIdForDrawer, setSelectedPartIdForDrawer] = useState<string | null>(null);
  const [printInvoiceJobId, setPrintInvoiceJobId] = useState<string | null>(null);
  const [inventoryFilterState, setInventoryFilterState] = useState<string>('All');

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}customers`, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}vehicles`, JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}technicians`, JSON.stringify(technicians));
  }, [technicians]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}inventory`, JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}repairOrders`, JSON.stringify(repairOrders));
  }, [repairOrders]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}serviceHistory`, JSON.stringify(serviceHistory));
  }, [serviceHistory]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}notifications`, JSON.stringify(notifications));
  }, [notifications]);

  // Toast helper
  const addToast = (message: string, type: 'success' | 'warning' | 'danger' | 'info' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastMessage = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'info');
  };

  // Modals
  const openVehicleHistory = (plateOrId: string) => {
    const foundVeh = vehicles.find((v) => v.id === plateOrId || v.plate.toLowerCase() === plateOrId.toLowerCase());
    if (foundVeh) {
      setSelectedVehiclePlateForHistory(foundVeh.plate);
    } else {
      setSelectedVehiclePlateForHistory(plateOrId);
    }
  };

  const closeVehicleHistory = () => {
    setSelectedVehiclePlateForHistory(null);
  };

  const openJobDetail = (jobId: string, initialTab: 'intake' | 'quote' | 'history' = 'intake') => {
    setSelectedJobId(jobId);
    setJobDetailInitialTab(initialTab);
  };

  const closeJobDetail = () => {
    setSelectedJobId(null);
  };

  const openNewIntakeModal = () => setIsNewIntakeModalOpen(true);
  const closeNewIntakeModal = () => setIsNewIntakeModalOpen(false);

  const openPartDrawer = (partId: string) => setSelectedPartIdForDrawer(partId);
  const closePartDrawer = () => setSelectedPartIdForDrawer(null);

  const openPrintInvoice = (jobId: string) => setPrintInvoiceJobId(jobId);
  const closePrintInvoice = () => setPrintInvoiceJobId(null);

  // Core Actions
  const moveJobStage = (jobId: string, targetStage: JobStage) => {
    const job = repairOrders.find((j) => j.id === jobId);
    if (!job) return;

    if (targetStage === 'Closed' && currentRole === 'Technician') {
      addToast('Technician action restricted: Ask your Service Advisor to close this job and finalize billing.', 'warning');
      return;
    }

    if (targetStage === 'Closed') {
      closeJobWithDeduction(jobId);
      return;
    }

    const now = new Date().toISOString();
    const isCompleted = targetStage === 'Completed';

    setRepairOrders((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              stage: targetStage,
              stageEnteredAt: now,
              ...(isCompleted ? { completedAt: now } : {}),
            }
          : j
      )
    );

    if (targetStage === 'Waiting for Parts') {
      addToast(`Job #${jobId.replace('job_', '')} flagged for procurement (Waiting for Parts)`, 'warning');
      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Procurement Alert',
        message: `Job #${jobId.replace('job_', '')} placed on hold waiting for parts.`,
        type: 'warning',
        timestamp: 'Just now',
        read: false,
        jobId,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    } else if (targetStage === 'Completed') {
      addToast(`Job #${jobId.replace('job_', '')} marked Completed. Customer notified: vehicle ready for pickup!`, 'success');
      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Customer Pickup Ready',
        message: `Job #${jobId.replace('job_', '')} marked Completed. Notification dispatched.`,
        type: 'success',
        timestamp: 'Just now',
        read: false,
        jobId,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    } else {
      addToast(`Job #${jobId.replace('job_', '')} moved to ${targetStage}`, 'info');
    }
  };

  const closeJobWithDeduction = (jobId: string) => {
    const job = repairOrders.find((j) => j.id === jobId);
    if (!job) return;

    const now = new Date().toISOString();

    // 1. Deduct parts from inventory
    if (job.lineItems?.parts && job.lineItems.parts.length > 0) {
      setInventory((prev) =>
        prev.map((part) => {
          const usedLine = job.lineItems.parts.find((p) => p.partId === part.id);
          if (usedLine) {
            const newQty = Math.max(0, part.quantity - usedLine.qty);
            let newStatus = part.status;
            if (newQty === 0) newStatus = 'Out of Stock';
            else if (newQty <= part.reorderThreshold) newStatus = 'Low Stock';
            else newStatus = 'In Stock';

            return {
              ...part,
              quantity: newQty,
              status: newStatus,
            };
          }
          return part;
        })
      );
    }

    // 2. Mark job as closed
    setRepairOrders((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              stage: 'Closed',
              stageEnteredAt: now,
              closedAt: now,
              paymentStatus: j.paymentStatus === 'Paid' ? 'Paid' : 'Pending',
            }
          : j
      )
    );

    // 3. Auto-create or verify Service History record
    const vehicle = vehicles.find((v) => v.id === job.vehicleId);
    if (vehicle) {
      const partsTotal = (job.lineItems.parts || []).reduce((sum, p) => sum + p.qty * p.unitPrice, 0);
      const laborTotal = (job.lineItems.labor || []).reduce((sum, l) => sum + l.hours * l.rate, 0);
      const subtotal = partsTotal + laborTotal;
      const tax = (subtotal * (job.taxPercent || 7)) / 100;
      const totalCost = Number((subtotal + tax).toFixed(2));

      const newHistoryItem: ServiceHistoryRecord = {
        id: `hist_${Date.now()}`,
        vehicleId: vehicle.id,
        repairOrderId: job.id,
        date: new Date().toISOString().split('T')[0],
        summary: job.reportedIssue || 'Repairs and maintenance completed',
        mileage: job.mileageAtIntake || vehicle.mileage,
        totalCost,
        warranty: {
          part: job.lineItems.parts.map((p) => p.partName || 'Parts').join(', ') || 'General Labor & Parts',
          durationMonths: 6,
          startDate: new Date().toISOString().split('T')[0],
          active: true,
          notes: 'Standard 6-month / 10,000km garage warranty.',
        },
        pendingMaintenance: [
          'Routine fluid inspection recommended in 5,000 km',
        ],
      };

      setServiceHistory((prev) => [newHistoryItem, ...prev]);
    }

    addToast(`Job #${jobId.replace('job_', '')} successfully closed. Parts deducted from inventory & invoice finalized.`, 'success');
  };

  const createIntakeJob = (newJobData: Omit<RepairOrder, 'id' | 'createdAt' | 'stageEnteredAt'>): string => {
    const nextNum = Math.floor(1040 + repairOrders.length + Math.random() * 50);
    const newId = `job_${nextNum}`;
    const now = new Date().toISOString();

    const fullJob: RepairOrder = {
      ...newJobData,
      id: newId,
      createdAt: now,
      stageEnteredAt: now,
      stage: 'Received',
    };

    setRepairOrders((prev) => [fullJob, ...prev]);

    // Update vehicle mileage if higher
    if (fullJob.vehicleId && fullJob.mileageAtIntake) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === fullJob.vehicleId && fullJob.mileageAtIntake > v.mileage
            ? { ...v, mileage: fullJob.mileageAtIntake }
            : v
        )
      );
    }

    addToast(`Job #${nextNum} created in Received stage!`, 'success');
    return newId;
  };

  const updateJob = (jobId: string, updates: Partial<RepairOrder>) => {
    setRepairOrders((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, ...updates } : j))
    );
    addToast(`Job #${jobId.replace('job_', '')} updated`, 'info');
  };

  const deleteJob = (jobId: string) => {
    setRepairOrders((prev) => prev.filter((j) => j.id !== jobId));
    if (selectedJobId === jobId) {
      setSelectedJobId(null);
    }
    addToast(`Job #${jobId.replace('job_', '')} removed`, 'info');
  };

  const addPart = (partData: Omit<InventoryPart, 'id'>): string => {
    const newId = `part_${String(inventory.length + 1).padStart(3, '0')}`;
    let derivedStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
    if (partData.quantity === 0) derivedStatus = 'Out of Stock';
    else if (partData.quantity <= partData.reorderThreshold) derivedStatus = 'Low Stock';

    const fullPart: InventoryPart = {
      ...partData,
      id: newId,
      status: derivedStatus,
      lastRestocked: new Date().toISOString().split('T')[0],
    };

    setInventory((prev) => [fullPart, ...prev]);
    addToast(`Part "${fullPart.name}" added to inventory`, 'success');
    return newId;
  };

  const updatePart = (partId: string, updates: Partial<InventoryPart>) => {
    setInventory((prev) =>
      prev.map((p) => {
        if (p.id === partId) {
          const updated = { ...p, ...updates };
          if (updated.quantity !== undefined && updated.reorderThreshold !== undefined) {
            if (updated.quantity === 0) updated.status = 'Out of Stock';
            else if (updated.quantity <= updated.reorderThreshold) updated.status = 'Low Stock';
            else updated.status = 'In Stock';
          }
          return updated;
        }
        return p;
      })
    );
    addToast('Part details updated', 'info');
  };

  const restockPart = (partId: string, addedQty: number) => {
    setInventory((prev) =>
      prev.map((p) => {
        if (p.id === partId) {
          const newQty = p.quantity + addedQty;
          let status: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
          if (newQty === 0) status = 'Out of Stock';
          else if (newQty <= p.reorderThreshold) status = 'Low Stock';

          return {
            ...p,
            quantity: newQty,
            status,
            lastRestocked: new Date().toISOString().split('T')[0],
          };
        }
        return p;
      })
    );
    addToast(`Restocked ${addedQty} unit(s) successfully`, 'success');
  };

  const addCustomer = (customerData: Omit<Customer, 'id' | 'createdAt' | 'vehicleIds'> & { vehicleIds?: string[] }): string => {
    const newId = `cust_${String(customers.length + 1).padStart(3, '0')}`;
    const newCust: Customer = {
      ...customerData,
      id: newId,
      createdAt: new Date().toISOString(),
      vehicleIds: customerData.vehicleIds || [],
    };
    setCustomers((prev) => [newCust, ...prev]);
    addToast(`Customer "${newCust.name}" registered`, 'success');
    return newId;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    addToast('Customer details updated', 'info');
  };

  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>): string => {
    const newId = `veh_${String(vehicles.length + 1).padStart(3, '0')}`;
    const newVeh: Vehicle = {
      ...vehicleData,
      id: newId,
    };
    setVehicles((prev) => [newVeh, ...prev]);

    // Link to customer vehicleIds
    if (newVeh.customerId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === newVeh.customerId && !c.vehicleIds.includes(newId)
            ? { ...c, vehicleIds: [...c.vehicleIds, newId] }
            : c
        )
      );
    }

    addToast(`Vehicle ${newVeh.plate} registered`, 'success');
    return newId;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates } : v))
    );
    addToast('Vehicle details updated', 'info');
  };

  const addTechnician = (techData: Omit<Technician, 'id'>): string => {
    const newId = `tech_${String(technicians.length + 1).padStart(3, '0')}`;
    const newTech: Technician = {
      ...techData,
      id: newId,
      joinedDate: new Date().toISOString().split('T')[0],
      skills: techData.skills || ['General Maintenance'],
      completedToday: 0,
    };
    setTechnicians((prev) => [newTech, ...prev]);
    addToast(`Technician "${newTech.name}" added`, 'success');
    return newId;
  };

  const updateTechnician = (id: string, updates: Partial<Technician>) => {
    setTechnicians((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
    addToast('Staff member updated', 'info');
  };

  const updatePaymentStatus = (jobId: string, status: PaymentStatus) => {
    setRepairOrders((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, paymentStatus: status } : j))
    );
    addToast(`Invoice for Job #${jobId.replace('job_', '')} marked as ${status}`, 'success');
  };

  const resetToDefaultData = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setVehicles(INITIAL_VEHICLES);
    setTechnicians(INITIAL_TECHNICIANS);
    setInventory(INITIAL_INVENTORY);
    setRepairOrders(INITIAL_REPAIR_ORDERS);
    setServiceHistory(INITIAL_SERVICE_HISTORY);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.clear();
    addToast('Demo database reset to factory state', 'info');
  };

  const activeTechnician = technicians.find((t) => t.id === activeTechId) || technicians[0];

  return (
    <ShopContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        currentRole,
        setCurrentRole,
        activeTechId,
        setActiveTechId,
        activeTechnician,
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        t,
        customers,
        vehicles,
        technicians,
        inventory,
        repairOrders,
        serviceHistory,
        notifications,
        toasts,
        selectedVehiclePlateForHistory,
        openVehicleHistory,
        closeVehicleHistory,
        selectedJobId,
        jobDetailInitialTab,
        openJobDetail,
        closeJobDetail,
        isNewIntakeModalOpen,
        openNewIntakeModal,
        closeNewIntakeModal,
        selectedPartIdForDrawer,
        openPartDrawer,
        closePartDrawer,
        printInvoiceJobId,
        openPrintInvoice,
        closePrintInvoice,
        inventoryFilterState,
        setInventoryFilterState,
        addToast,
        removeToast,
        markNotificationRead,
        markAllNotificationsRead,
        moveJobStage,
        createIntakeJob,
        updateJob,
        deleteJob,
        closeJobWithDeduction,
        addPart,
        updatePart,
        restockPart,
        addCustomer,
        updateCustomer,
        addVehicle,
        updateVehicle,
        addTechnician,
        updateTechnician,
        updatePaymentStatus,
        resetToDefaultData,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = (): ShopContextType => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
