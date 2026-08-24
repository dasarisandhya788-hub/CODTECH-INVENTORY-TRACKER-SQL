import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  Package, 
  Layers, 
  Users, 
  AlertTriangle, 
  FileWarning, 
  DollarSign, 
  RefreshCw,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

function Dashboard({ showAlert, selectTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
      showAlert(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5">
        <div className="text-danger mb-3">
          <FileWarning size={48} className="mx-auto" />
        </div>
        <h4>Failed to load dashboard data</h4>
        <p className="text-secondary">{error}</p>
        <button className="btn btn-custom mt-3" onClick={fetchStats}>
          <RefreshCw size={16} />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  const { summary, charts } = stats || {};

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Real-time statistics compiled from the SQL database.</p>
        </div>
        <button className="btn btn-custom-outline" onClick={fetchStats}>
          <RefreshCw size={16} />
          <span>Sync Data</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="row g-3 mb-4">
        {/* Total Products */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-stat primary">
            <div className="card-stat-header">
              <span>TOTAL PRODUCTS</span>
              <div className="card-stat-icon">
                <Package size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.totalProducts}</div>
            <div className="text-secondary mt-2 small">Unique SKUs registered</div>
          </div>
        </div>

        {/* Total Stock Units */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-stat success">
            <div className="card-stat-header">
              <span>TOTAL STOCK UNITS</span>
              <div className="card-stat-icon">
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.totalStockUnits.toLocaleString()}</div>
            <div className="text-secondary mt-2 small">Total pieces in warehouse</div>
          </div>
        </div>

        {/* Total Value */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card-stat success">
            <div className="card-stat-header">
              <span>INVENTORY VALUE</span>
              <div className="card-stat-icon">
                <DollarSign size={20} />
              </div>
            </div>
            <div className="card-stat-value">${summary.totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="text-secondary mt-2 small">Quantity × Unit Price sum</div>
          </div>
        </div>

        {/* Low Stock Warning */}
        <div className="col-12 col-md-6 col-lg-3">
          <div 
            className={`card-stat ${summary.lowStockItems > 0 ? 'warning' : 'primary'}`} 
            style={{ cursor: 'pointer' }}
            onClick={() => selectTab('inventory')}
          >
            <div className="card-stat-header">
              <span>LOW STOCK ITEMS</span>
              <div className="card-stat-icon">
                <AlertTriangle size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.lowStockItems}</div>
            <div className="text-secondary mt-2 small">Quantity ≤ Min safety levels</div>
          </div>
        </div>

        {/* Out of Stock Warning */}
        <div className="col-12 col-md-6 col-lg-4">
          <div 
            className={`card-stat ${summary.outOfStockItems > 0 ? 'danger' : 'primary'}`}
            style={{ cursor: 'pointer' }}
            onClick={() => selectTab('inventory')}
          >
            <div className="card-stat-header">
              <span>OUT OF STOCK ITEMS</span>
              <div className="card-stat-icon">
                <FileWarning size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.outOfStockItems}</div>
            <div className="text-secondary mt-2 small">Quantity matches exactly 0</div>
          </div>
        </div>

        {/* Categories Count */}
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card-stat primary" style={{ cursor: 'pointer' }} onClick={() => selectTab('categories')}>
            <div className="card-stat-header">
              <span>CATEGORIES</span>
              <div className="card-stat-icon">
                <Layers size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.categoriesCount}</div>
            <div className="text-secondary mt-2 small">Groupings for classification</div>
          </div>
        </div>

        {/* Suppliers Count */}
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card-stat primary" style={{ cursor: 'pointer' }} onClick={() => selectTab('suppliers')}>
            <div className="card-stat-header">
              <span>ACTIVE SUPPLIERS</span>
              <div className="card-stat-icon">
                <Users size={20} />
              </div>
            </div>
            <div className="card-stat-value">{summary.suppliersCount}</div>
            <div className="text-secondary mt-2 small">Wholesale sourcing partners</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row g-4">
        {/* Category Stocks Bar Chart */}
        <div className="col-12 col-lg-7">
          <div className="card-custom h-100">
            <h3 className="card-custom-title">
              <BarChart3 size={18} color="#6366f1" />
              <span>Stock Quantity by Category</span>
            </h3>
            <div style={{ width: '100%', height: '300px' }}>
              {charts.stockByCategory.length === 0 ? (
                <div className="d-flex justify-content-center align-items-center h-100 text-secondary">
                  No stock data available. Seed database or add products.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.stockByCategory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Bar dataKey="value" name="Units in Stock" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Category Value Pie Chart */}
        <div className="col-12 col-lg-5">
          <div className="card-custom h-100">
            <h3 className="card-custom-title">
              <DollarSign size={18} color="#10b981" />
              <span>Inventory Value by Category</span>
            </h3>
            <div style={{ width: '100%', height: '300px' }} className="position-relative">
              {charts.valueByCategory.length === 0 ? (
                <div className="d-flex justify-content-center align-items-center h-100 text-secondary">
                  No values to display.
                </div>
              ) : (
                <div className="row h-100 align-items-center">
                  <div className="col-7 h-100">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={charts.valueByCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {charts.valueByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => [`$${value.toFixed(2)}`, 'Value']}
                          contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="col-5">
                    <div className="d-flex flex-column gap-2">
                      {charts.valueByCategory.map((entry, index) => (
                        <div key={entry.name} className="d-flex align-items-center gap-2 small">
                          <span 
                            style={{ 
                              display: 'inline-block', 
                              width: 10, 
                              height: 10, 
                              borderRadius: '50%', 
                              backgroundColor: CHART_COLORS[index % CHART_COLORS.length] 
                            }} 
                          />
                          <span className="text-secondary text-truncate" style={{ maxWidth: '80px' }} title={entry.name}>{entry.name}</span>
                          <span className="fw-bold ms-auto">${entry.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Low Stock Overview Progress Indicators */}
        <div className="col-12">
          <div className="card-custom">
            <h3 className="card-custom-title">
              <AlertTriangle size={18} color="#f59e0b" />
              <span>Low-Stock / Out-of-Stock Risk Panel</span>
            </h3>
            {charts.lowStockItems.length === 0 ? (
              <div className="text-success text-center py-4 small fw-semibold">
                🎉 Awesome! All products have quantities above safety levels.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {charts.lowStockItems.map((item) => {
                  const percentage = item.minimum_stock_level > 0 
                    ? Math.min(100, Math.round((item.quantity / item.minimum_stock_level) * 100))
                    : 0;
                  
                  let progressColor = 'bg-danger';
                  if (item.quantity > 0) {
                    progressColor = 'bg-warning';
                  }

                  return (
                    <div key={item.name}>
                      <div className="d-flex justify-content-between mb-1 small">
                        <span className="fw-semibold">{item.name}</span>
                        <span>
                          {item.quantity === 0 
                            ? <span className="text-danger fw-bold">Out of Stock (0 units)</span> 
                            : <span className="text-warning">{item.quantity} / {item.minimum_stock_level} units (Min: {item.minimum_stock_level})</span>
                          }
                        </span>
                      </div>
                      <div className="progress" style={{ height: '8px', backgroundColor: 'var(--border-color)' }}>
                        <div 
                          className={`progress-bar ${progressColor}`} 
                          role="progressbar" 
                          style={{ width: `${item.quantity === 0 ? 100 : percentage}%` }} 
                          aria-valuenow={item.quantity} 
                          aria-valuemin="0" 
                          aria-valuemax={item.minimum_stock_level}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
