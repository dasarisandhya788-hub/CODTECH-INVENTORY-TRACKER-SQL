import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Boxes, 
  FolderPlus,
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import ProductForm from '../components/ProductForm';
import StockModal from '../components/StockModal';

function Inventory({ showAlert }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  // Form & Adjustment States
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingProduct, setEditingProduct] = useState(null);
  const [adjustingProduct, setAdjustingProduct] = useState(null); // Product object when stock modal is active

  // Fetch Categories and Suppliers for filter dropdowns
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [cats, sups] = await Promise.all([
          api.getCategories(),
          api.getSuppliers()
        ]);
        setCategories(cats);
        setSuppliers(sups);
      } catch (err) {
        console.error('Failed to load filters:', err.message);
      }
    };
    loadFilters();
  }, []);

  // Fetch Products based on search, filter, and sort states
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        search: searchTerm,
        category: selectedCategory,
        supplier: selectedSupplier,
        status: selectedStatus,
        sort: sortBy,
        order: sortOrder
      };
      
      const data = await api.getProducts(params);
      setProducts(data);
    } catch (err) {
      setError(err.message);
      showAlert(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Trigger search on state changes
  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, selectedSupplier, selectedStatus, sortBy, sortOrder]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedSupplier('');
    setSelectedStatus('');
    setSortBy('created_at');
    setSortOrder('desc');
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?\nThis action will permanently remove it from the SQL database and write a 'Product Deleted' history log.`)) {
      try {
        setLoading(true);
        await api.deleteProduct(id);
        showAlert(`Product "${name}" deleted successfully.`);
        fetchProducts();
      } catch (err) {
        showAlert(err.message, 'danger');
        setLoading(false);
      }
    }
  };

  const getStockStatusBadge = (qty, minStock) => {
    if (qty === 0) {
      return <span className="badge-status out-of-stock">Out of Stock</span>;
    }
    if (qty <= minStock) {
      return <span className="badge-status low-stock">Low Stock</span>;
    }
    return <span className="badge-status in-stock">In Stock</span>;
  };

  const handleSortToggle = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Form Callbacks
  const handleFormSave = () => {
    setViewMode('list');
    setEditingProduct(null);
    fetchProducts();
  };

  const handleFormCancel = () => {
    setViewMode('list');
    setEditingProduct(null);
  };

  // Stock Adjustment Callback
  const handleStockSave = () => {
    setAdjustingProduct(null);
    fetchProducts();
  };

  if (viewMode === 'add') {
    return (
      <ProductForm 
        product={null} 
        onSave={handleFormSave} 
        onCancel={handleFormCancel} 
        showAlert={showAlert} 
      />
    );
  }

  if (viewMode === 'edit') {
    return (
      <ProductForm 
        product={editingProduct} 
        onSave={handleFormSave} 
        onCancel={handleFormCancel} 
        showAlert={showAlert} 
      />
    );
  }

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h1 className="page-title">Inventory Directory</h1>
          <p className="page-subtitle">Add, edit, adjust quantities, and monitor stock values.</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-custom" onClick={() => setViewMode('add')}>
            <Plus size={18} />
            <span>Add Product</span>
          </button>
          <button className="btn btn-custom-outline" onClick={fetchProducts}>
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card-custom mb-4">
        <div className="row g-3">
          {/* Search bar */}
          <div className="col-12 col-md-4 col-lg-3">
            <div className="input-group">
              <span className="input-group-text border-secondary bg-dark text-secondary"><Search size={16} /></span>
              <input 
                type="text" 
                className="form-control form-control-custom"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, SKU, categories..."
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="col-12 col-sm-6 col-md-2">
            <select 
              className="form-control form-control-custom"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Supplier Filter */}
          <div className="col-12 col-sm-6 col-md-2">
            <select 
              className="form-control form-control-custom"
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
            >
              <option value="">All Suppliers</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-12 col-sm-6 col-md-2">
            <select 
              className="form-control form-control-custom"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Stock Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          {/* Clear Filters */}
          <div className="col-12 col-sm-6 col-md-2 col-lg-3 d-grid">
            <button className="btn btn-custom-outline text-nowrap" onClick={handleClearFilters}>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Table */}
      {loading && products.length === 0 ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading inventory...</span>
          </div>
        </div>
      ) : error && products.length === 0 ? (
        <div className="alert alert-custom alert-custom-danger text-center py-4">
          <Info size={24} className="mb-2" />
          <h6>Error loading products</h6>
          <p className="small mb-0">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="card-custom text-center py-5">
          <Boxes size={48} className="text-secondary mx-auto mb-3" />
          <h5>No products match your search</h5>
          <p className="text-secondary small mb-3">Try adjusting your filters or add a new product to seed the SQL database.</p>
          <button className="btn btn-custom mt-2" onClick={() => setViewMode('add')}>
            <Plus size={16} />
            <span>Add New Product</span>
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-custom align-middle">
            <thead>
              <tr>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSortToggle('name')}>
                  Product Name {sortBy === 'name' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                </th>
                <th>SKU</th>
                <th>Category</th>
                <th>Supplier</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSortToggle('quantity')} className="text-center">
                  Qty {sortBy === 'quantity' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                </th>
                <th className="text-center">Min Lvl</th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSortToggle('unit_price')} className="text-end">
                  Price {sortBy === 'unit_price' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => handleSortToggle('total_value')} className="text-end">
                  Total Value {sortBy === 'total_value' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                </th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="fw-semibold text-white">{p.name}</div>
                    {p.description && (
                      <div className="text-secondary small text-truncate" style={{ maxWidth: '200px' }} title={p.description}>
                        {p.description}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="text-uppercase font-monospace text-secondary small bg-dark p-1 rounded border border-secondary">{p.sku}</span>
                  </td>
                  <td><span className="text-white small">{p.category_name || <em className="text-secondary">Unassigned</em>}</span></td>
                  <td><span className="text-white small">{p.supplier_name || <em className="text-secondary">Unassigned</em>}</span></td>
                  <td className="text-center font-monospace text-white">{p.quantity}</td>
                  <td className="text-center font-monospace text-secondary">{p.minimum_stock_level}</td>
                  <td className="text-end font-monospace text-white">${p.unit_price}</td>
                  <td className="text-end font-monospace fw-bold text-glow-accent">${parseFloat(p.total_value || '0').toFixed(2)}</td>
                  <td>{getStockStatusBadge(p.quantity, p.minimum_stock_level)}</td>
                  <td>
                    <div className="d-flex justify-content-center gap-1">
                      {/* Adjust Stock Button */}
                      <button 
                        className="btn btn-sm btn-dark border-secondary p-1" 
                        onClick={() => setAdjustingProduct(p)}
                        title="Adjust Stock"
                      >
                        <Plus size={16} className="text-success" />
                      </button>
                      
                      {/* Edit Button */}
                      <button 
                        className="btn btn-sm btn-dark border-secondary p-1" 
                        onClick={() => {
                          setEditingProduct(p);
                          setViewMode('edit');
                        }}
                        title="Edit Details"
                      >
                        <Edit3 size={16} className="text-primary" />
                      </button>
                      
                      {/* Delete Button */}
                      <button 
                        className="btn btn-sm btn-dark border-secondary p-1" 
                        onClick={() => handleDelete(p.id, p.name)}
                        title="Delete Product"
                      >
                        <Trash2 size={16} className="text-danger" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {adjustingProduct && (
        <StockModal 
          product={adjustingProduct} 
          onSave={handleStockSave} 
          onCancel={() => setAdjustingProduct(null)} 
          showAlert={showAlert}
        />
      )}
    </div>
  );
}

export default Inventory;
