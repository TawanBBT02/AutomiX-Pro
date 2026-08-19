import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardScreen } from './components/dashboard/DashboardScreen';
import { KanbanBoardScreen } from './components/kanban/KanbanBoardScreen';
import { NewIntakeModal } from './components/kanban/NewIntakeModal';
import { InventoryScreen } from './components/inventory/InventoryScreen';
import { CustomersScreen } from './components/customers/CustomersScreen';
import { BillingScreen } from './components/billing/BillingScreen';
import { StaffScreen } from './components/staff/StaffScreen';
import { ReportsScreen } from './components/reports/ReportsScreen';

const MainLayout: React.FC = () => {
  const { currentScreen } = useShop();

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
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Global TopBar with Search, Quick Stats, + New Intake CTA */}
        <TopBar />

        {/* Dynamic Screen View */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 bg-slate-950">
          <div className="max-w-7xl mx-auto">
            {renderScreen()}
          </div>
        </main>
      </div>

      {/* Global Modals & Notifications */}
      <NewIntakeModal />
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
