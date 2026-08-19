export type Language = 'th' | 'en';

export const TRANSLATIONS = {
  th: {
    // Brand & System
    appName: 'AutomiX Pro',
    appTagline: 'ระบบจัดการอู่ซ่อมรถยนต์อัจฉริยะ',
    appVersion: 'AutomiX Pro v2.4 (Enterprise)',
    baysActive: 'ช่องซ่อม 4/4 กำลังทำงาน',
    allSystemsOptimal: 'ระบบทำงานปกติสมบูรณ์',

    // Navigation
    navDashboard: 'แดชบอร์ดภาพรวม',
    navKanban: 'ไปป์ไลน์ใบสั่งซ่อม (Kanban)',
    navInventory: 'คลังและสต็อกอะไหล่',
    navCustomers: 'ลูกค้าและประวัติรถ',
    navBilling: 'ใบเสนอราคา & การเงิน',
    navStaff: 'ช่างและทีมงาน',
    navReports: 'รายงานและวิเคราะห์',

    // Stages
    stageReceived: 'รับรถเข้าอู่',
    stageQuoting: 'ทำใบเสนอราคา',
    stageInProgress: 'กำลังซ่อมบำรุง',
    stageWaitingParts: 'รอสั่งอะไหล่',
    stageCompleted: 'ซ่อมเสร็จสมบูรณ์',
    stageClosed: 'ส่งมอบ/ปิดงานแล้ว',

    // Roles
    roleServiceAdvisor: 'ที่ปรึกษาบริการ (SA)',
    roleTechnician: 'ช่างเทคนิค',
    roleOwner: 'เจ้าของอู่ / ผู้จัดการ',
    switchRole: 'สลับบทบาทผู้ใช้งาน',

    // TopBar & Actions
    newIntake: 'รับรถเข้าซ่อม',
    searchPlatePlaceholder: 'ค้นหาป้ายทะเบียนรถ (เช่น 1ABC999, 2XYZ456)...',
    matchingVehicles: 'รถที่ตรงกับการค้นหาและประวัติ',
    viewHistory: 'ดูประวัติซ่อม',
    notifications: 'การแจ้งเตือน',
    markAllRead: 'อ่านทั้งหมดแล้ว',
    noNotif: 'ไม่มีการแจ้งเตือนใหม่',
    resetDemoData: 'รีเซ็ตข้อมูลตัวอย่าง',
    theme: 'ธีมแสดงผล',
    themeDark: 'ดาร์กโหมด (Dark Slate)',
    themeLight: 'ไลท์โหมด (Daylight)',
    themeMidnight: 'มิดไนท์ (Midnight Navy)',
    language: 'ภาษา',
    langTh: 'ไทย (TH)',
    langEn: 'English (EN)',

    // Dashboard KPIs
    kpiActiveVehicles: 'รถที่กำลังซ่อมในอู่',
    kpiOccupancy: 'อัตราครองช่องซ่อม 100%',
    kpiCompletedToday: 'ซ่อมเสร็จวันนี้',
    kpiOnTimeSla: 'ตรงต่อเวลา SLA 94%',
    kpiRevenueToday: 'รายได้สะสมวันนี้',
    kpiPartsLaborMargin: 'กำไรขั้นต้นอะไหล่+ค่าแรง',
    kpiLowStockAlerts: 'อะไหล่ต้องสั่งเพิ่ม',
    kpiRestockRequired: 'ต้องการเติมสต็อกด่วน',

    // Kanban Board
    allPriorities: 'ทุกระดับความสำคัญ',
    priorityUrgent: 'ด่วนพิเศษ',
    priorityHigh: 'สูง',
    priorityNormal: 'ปกติ',
    priorityLow: 'ต่ำ',
    slaRemaining: 'เวลา SLA คงเหลือ',
    slaOverdue: 'เกินกำหนดเวลา SLA',
    viewDetails: 'ดูรายละเอียด / ใบเสนอราคา',
    dragToMove: 'ลากเพื่อเปลี่ยนสถานะ',

    // Quotation & Jobs
    quoteNumber: 'เลขที่ใบเสนอราคา',
    repairOrder: 'ใบสั่งซ่อม',
    customerInfo: 'ข้อมูลลูกค้า',
    vehicleInfo: 'ข้อมูลรถยนต์',
    reportedIssue: 'อาการที่แจ้งซ่อม',
    diagnosis: 'ผลการตรวจเช็กเบื้องต้น',
    partsList: 'รายการอะไหล่ที่ใช้',
    laborList: 'รายการค่าแรงและบริการ',
    addPartItem: 'เพิ่มรายการอะไหล่',
    addLaborItem: 'เพิ่มรายการค่าแรง',
    subtotal: 'ยอดรวมก่อนภาษี',
    vat7: 'ภาษีมูลค่าเพิ่ม (VAT 7%)',
    grandTotal: 'ยอดสุทธิทั้งสิ้น',
    quoteApproved: 'ลูกค้าอนุมัติแล้ว',
    quotePending: 'รอลูกค้าอนุมัติ',
    closeJobDeduct: 'ปิดงาน & ตัดสต็อกอะไหล่',
    printInvoice: 'พิมพ์ใบเสร็จ/ใบกำกับภาษี',
    sendCustomerSMS: 'ส่ง SMS แจ้งลูกค้า',

    // Inventory
    searchParts: 'ค้นหารหัสหรือชื่ออะไหล่...',
    allCategories: 'ทุกหมวดหมู่',
    inStock: 'มีในสต็อก',
    lowStock: 'สต็อกใกล้หมด',
    outOfStock: 'สินค้าหมด',
    partNumber: 'รหัสอะไหล่',
    partName: 'ชื่ออะไหล่',
    category: 'หมวดหมู่',
    costPrice: 'ราคาทุน',
    retailPrice: 'ราคาขายหน้าร้าน',
    quantityOnHand: 'จำนวนคงเหลือ',
    binLocation: 'ตำแหน่งชั้นวาง',
    quickRestock: 'เติมสต็อกด่วน',
    addNewPart: 'เพิ่มอะไหล่ใหม่',

    // Customers & Vehicles
    searchCustomers: 'ค้นหาชื่อลูกค้า, เบอร์โทร, ทะเบียน...',
    registerCustomerVehicle: 'ลงทะเบียนลูกค้า/รถยนต์ใหม่',
    serviceHistoryTitle: 'ประวัติการรับบริการและประกันอะไหล่',
    warrantyActive: 'ประกันอะไหล่ยังคุ้มครอง',
    warrantyExpired: 'หมดระยะเวลารับประกัน',
    nextRecommendedService: 'การบำรุงรักษาที่แนะนำครั้งถัดไป',

    // Billing
    totalBilled: 'ยอดออกบิลทั้งหมด',
    totalCollected: 'ยอดเก็บเงินแล้ว',
    outstanding: 'ยอดรอชำระ',
    paymentStatus: 'สถานะชำระเงิน',
    markAsPaid: 'ทำเครื่องหมายว่าชำระแล้ว',
    receiptInvoice: 'ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ',

    // Common
    save: 'บันทึก',
    cancel: 'ยกเลิก',
    delete: 'ลบ',
    edit: 'แก้ไข',
    status: 'สถานะ',
    date: 'วันที่',
    technician: 'ช่างผู้รับผิดชอบ',
  },
  en: {
    // Brand & System
    appName: 'AutomiX Pro',
    appTagline: 'Smart Garage & Repair Operations OS',
    appVersion: 'AutomiX Pro v2.4 (Enterprise)',
    baysActive: 'Shop Bays: 4/4 Active',
    allSystemsOptimal: 'All systems optimal',

    // Navigation
    navDashboard: 'Dashboard',
    navKanban: 'Repair Orders',
    navInventory: 'Inventory & Parts',
    navCustomers: 'Customers & Vehicles',
    navBilling: 'Quotations & Billing',
    navStaff: 'Technicians & Staff',
    navReports: 'Reports & Analytics',

    // Stages
    stageReceived: 'Received',
    stageQuoting: 'Quoting',
    stageInProgress: 'In Progress',
    stageWaitingParts: 'Waiting for Parts',
    stageCompleted: 'Completed',
    stageClosed: 'Closed',

    // Roles
    roleServiceAdvisor: 'Service Advisor',
    roleTechnician: 'Technician',
    roleOwner: 'Garage Owner',
    switchRole: 'Switch Active Role',

    // TopBar & Actions
    newIntake: 'New Intake',
    searchPlatePlaceholder: 'Search vehicle by plate (e.g. 1ABC999, 2XYZ456)...',
    matchingVehicles: 'Matching Vehicles & History',
    viewHistory: 'View History',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotif: 'No active notifications',
    resetDemoData: 'Reset Demo Data',
    theme: 'Theme',
    themeDark: 'Dark Slate',
    themeLight: 'Light Daylight',
    themeMidnight: 'Midnight Blue',
    language: 'Language',
    langTh: 'Thai (TH)',
    langEn: 'English (EN)',

    // Dashboard KPIs
    kpiActiveVehicles: 'Active In-Shop Vehicles',
    kpiOccupancy: '100% Bay Occupancy',
    kpiCompletedToday: 'Completed Today',
    kpiOnTimeSla: '94% On-Time SLA',
    kpiRevenueToday: "Today's Gross Billed",
    kpiPartsLaborMargin: 'Parts + Labor wholesale margin',
    kpiLowStockAlerts: 'Low Stock SKU Alerts',
    kpiRestockRequired: 'Restock Action Required',

    // Kanban Board
    allPriorities: 'All Priorities',
    priorityUrgent: 'Urgent',
    priorityHigh: 'High',
    priorityNormal: 'Normal',
    priorityLow: 'Low',
    slaRemaining: 'SLA Remaining',
    slaOverdue: 'SLA Overdue',
    viewDetails: 'View Details / Estimate',
    dragToMove: 'Drag to change stage',

    // Quotation & Jobs
    quoteNumber: 'Quote #',
    repairOrder: 'Repair Order',
    customerInfo: 'Customer Information',
    vehicleInfo: 'Vehicle Specifications',
    reportedIssue: 'Reported Symptoms',
    diagnosis: 'Technician Diagnosis',
    partsList: 'Parts Line Items',
    laborList: 'Labor & Services',
    addPartItem: 'Add Part Line',
    addLaborItem: 'Add Labor Line',
    subtotal: 'Subtotal (Net)',
    vat7: 'VAT (7%)',
    grandTotal: 'Grand Total',
    quoteApproved: 'Quote Approved by Customer',
    quotePending: 'Awaiting Customer Approval',
    closeJobDeduct: 'Close Job & Deduct Parts Stock',
    printInvoice: 'Print Tax Invoice',
    sendCustomerSMS: 'Send SMS to Customer',

    // Inventory
    searchParts: 'Search SKU, part name, category...',
    allCategories: 'All Categories',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    outOfStock: 'Out of Stock',
    partNumber: 'Part Number',
    partName: 'Part Name',
    category: 'Category',
    costPrice: 'Cost Price',
    retailPrice: 'Retail Price',
    quantityOnHand: 'On Hand',
    binLocation: 'Bin Location',
    quickRestock: 'Quick Restock',
    addNewPart: 'Add New Part',

    // Customers & Vehicles
    searchCustomers: 'Search customer name, phone, plate...',
    registerCustomerVehicle: 'Register Customer & Vehicle',
    serviceHistoryTitle: 'Vehicle Service History & Warranty',
    warrantyActive: 'Active Warranty Coverage',
    warrantyExpired: 'Warranty Expired',
    nextRecommendedService: 'Recommended Next Maintenance',

    // Billing
    totalBilled: 'Total Billed',
    totalCollected: 'Total Collected',
    outstanding: 'Pending Receivables',
    paymentStatus: 'Payment Status',
    markAsPaid: 'Mark as Paid',
    receiptInvoice: 'Official Tax Invoice / Receipt',

    // Common
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    status: 'Status',
    date: 'Date',
    technician: 'Assigned Tech',
  },
};
