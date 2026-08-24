import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  Truck, 
  History, 
  Menu, 
  X,
  Database
} from 'lucide-react';

// Import Pages
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import Suppliers from './pages/Suppliers';
import Transactions from './pages/Transactions';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success'|'danger', message: '' }

  // Global Alert Helper
  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => {
      setAlert(null);
    }, 4000);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false); // Close sidebar on mobile select
  };

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard showAlert={showAlert} selectTab={selectTab} />;
      case 'inventory':
        return <Inventory showAlert={showAlert} />;
      case 'categories':
        return <Categories showAlert={showAlert} />;
      case 'suppliers':
        return <Suppliers showAlert={showAlert} />;
      case 'transactions':
        return <Transactions showAlert={showAlert} />;
      default:
        return <Dashboard showAlert={showAlert} selectTab={selectTab} />;
    }
  };

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'suppliers', label: 'Suppliers', icon: Truck },
    { id: 'transactions', label: 'Transactions', icon: History }
  ];

  return (
    <div className="app-container">
      {/* Mobile Top Header */}
      <header className="mobile-header d-lg-none">
        <div className="d-flex align-items-center gap-2">
          <Database size={24} color="#6366f1" />
          <span className="fw-bold fs-5">CODTECH Tracker</span>
        </div>
        <button className="btn btn-dark p-1 border-secondary" onClick={toggleSidebar}>
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${sidebarOpen ? 'show' : ''}`}>
        <div className="sidebar-logo">
          <Database size={28} />
          <span>CODTECH Tracker</span>
        </div>
        
        <nav className="nav-menu">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => selectTab(item.id)}
                className={`nav-item text-start border-0 bg-transparent ${activeTab === item.id ? 'active' : ''}`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Global Notification Banner */}
        {alert && (
          <div className={`alert alert-custom alert-custom-${alert.type} fade show shadow-sm`} role="alert">
            <div className="d-flex align-items-center justify-content-between">
              <span>{alert.message}</span>
              <button 
                type="button" 
                className="btn-close btn-close-white" 
                onClick={() => setAlert(null)}
                aria-label="Close"
              ></button>
            </div>
          </div>
        )}

        {/* Dynamic Page Render */}
        {renderActiveContent()}
      </main>
    </div>
  );
}

export default App;
