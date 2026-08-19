import React, { useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardScreen } from './components/dashboard/DashboardScreen';
import { KanbanBoardScreen } from './components/kanban/KanbanBoardScreen';
import { NewIntakeModal } from './components/kanban/NewIntakeModal';
import { JobDetailModal } from './components/kanban/JobDetailModal';
import { CloseJobModal } from './components/kanban/CloseJobModal';
import { InventoryScreen } from './components/inventory/InventoryScreen';
import { PartDetailDrawer } from './components/inventory/PartDetailDrawer';
import { RestockModal } from './components/inventory/RestockModal';
import { AddEditPartModal } from './components/inventory/AddEditPartModal';
import { CustomersScreen } from './components/customers/CustomersScreen';
import { VehicleHistorySlideOver } from './components/customers/VehicleHistorySlideOver';
import { AddCustomerVehicleModal } from './components/customers/AddCustomerVehicleModal';
import { BillingScreen } from './components/billing/BillingScreen';
import { PrintInvoiceModal } from './components/billing/PrintInvoiceModal';
import { StaffScreen } from './components/staff/StaffScreen';
import { ReportsScreen } from './components/reports/ReportsScreen';

const MainLayout: React.FC = () => {
  const { currentScreen } = useShop();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'kanban':
        return <KanbanBoardScreen />;
      case 'inventory':
        return <InventoryScreen />;
      case 'customers':
        return <CustomersScreen />;
      case 'billing':
        return <BillingScreen />;
      case 'staff':
        return <StaffScreen />;
      case 'reports':
        return <ReportsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0A0D12] text-[#F3F5F7] font-sans antialiased">
      {/* Navigation Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Global TopBar with Search, Theme Switcher, Quick Stats, + New Intake CTA */}
        <TopBar
          sidebarCollapsed={isSidebarCollapsed}
          toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        {/* Dynamic Screen View with Blueprint Grid Texture */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 blueprint-grid">
          <div className="max-w-7xl mx-auto">
            {renderScreen()}
          </div>
        </main>
      </div>

      {/* Global Modals, Slide-Overs & Notifications */}
      <NewIntakeModal />
      <JobDetailModal />
      <CloseJobModal />
      <PartDetailDrawer />
      <RestockModal />
      <AddEditPartModal />
      <VehicleHistorySlideOver />
      <AddCustomerVehicleModal />
      <PrintInvoiceModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <MainLayout />
    </ShopProvider>
  );
}
