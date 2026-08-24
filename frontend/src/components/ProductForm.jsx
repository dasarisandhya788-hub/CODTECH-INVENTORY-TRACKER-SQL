import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Save, X } from 'lucide-react';

function ProductForm({ product, onSave, onCancel, showAlert }) {
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingLookups, setLoadingLookups] = useState(true);

  // Form Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [quantity, setQuantity] = useState('0');
  const [minStock, setMinStock] = useState('5');
  const [price, setPrice] = useState('0.00');
  const [description, setDescription] = useState('');
  
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Load lookup lists
  useEffect(() => {
    const loadLookups = async () => {
      try {
        setLoadingLookups(true);
        const [cats, sups] = await Promise.all([
          api.getCategories(),
          api.getSuppliers()
        ]);
        setCategories(cats);
        setSuppliers(sups);
      } catch (err) {
        showAlert('Failed to load categories or suppliers dropdown. ' + err.message, 'danger');
      } finally {
        setLoadingLookups(false);
      }
    };
    loadLookups();
  }, []);

  // Set fields if editing
  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setSku(product.sku || '');
      setCategoryId(product.category_id || '');
      setSupplierId(product.supplier_id || '');
      setQuantity(product.quantity !== undefined ? String(product.quantity) : '0');
      setMinStock(product.minimum_stock_level !== undefined ? String(product.minimum_stock_level) : '5');
      setPrice(product.unit_price !== undefined ? String(product.unit_price) : '0.00');
      setDescription(product.description || '');
    }
  }, [product]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    // Validation checks
    if (!name || name.trim() === '') {
      return setFormError('Product Name is required');
    }
    if (!sku || sku.trim() === '') {
      return setFormError('SKU is required');
    }
    
    const qty = parseInt(quantity);
    const minS = parseInt(minStock);
    const prc = parseFloat(price);

    if (isNaN(qty) || qty < 0) {
      return setFormError('Quantity cannot be negative');
    }
    if (isNaN(minS) || minS < 0) {
      return setFormError('Minimum stock level cannot be negative');
    }
    if (isNaN(prc) || prc < 0) {
      return setFormError('Unit price cannot be negative');
    }

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category_id: categoryId ? parseInt(categoryId) : null,
        supplier_id: supplierId ? parseInt(supplierId) : null,
        quantity: qty,
        minimum_stock_level: minS,
        unit_price: prc,
        description: description ? description.trim() : null
      };

      if (product) {
        // Edit mode (note: product.quantity cannot be edited in the prompt except via stock modal or standard edit details, we will allow updating details)
        await api.updateProduct(product.id, payload);
        showAlert(`Product '${payload.name}' updated successfully!`);
      } else {
        // Create mode
        await api.createProduct(payload);
        showAlert(`Product '${payload.name}' added successfully!`);
      }
      onSave();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card-custom">
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary pb-3">
        <h3 className="m-0 fs-5">{product ? 'Edit Product Details' : 'Add New Inventory Product'}</h3>
        <button className="btn btn-dark p-1 border-0" onClick={onCancel}>
          <X size={20} />
        </button>
      </div>

      {formError && (
        <div className="alert alert-custom alert-custom-danger mb-4" role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          {/* Name */}
          <div className="col-12 col-md-6">
            <label className="form-label form-label-custom">Product Name *</label>
            <input 
              type="text" 
              className="form-control form-control-custom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dell Latitude Laptop"
              disabled={saving}
              required
            />
          </div>

          {/* SKU */}
          <div className="col-12 col-md-6">
            <label className="form-label form-label-custom">SKU *</label>
            <input 
              type="text" 
              className="form-control form-control-custom text-uppercase"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="e.g. COMP-LAP-021"
              disabled={saving}
              required
            />
          </div>

          {/* Category */}
          <div className="col-12 col-md-6">
            <label className="form-label form-label-custom">Category</label>
            <select 
              className="form-control form-control-custom"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={saving || loadingLookups}
            >
              <option value="">-- Select Category --</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Supplier */}
          <div className="col-12 col-md-6">
            <label className="form-label form-label-custom">Supplier</label>
            <select 
              className="form-control form-control-custom"
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              disabled={saving || loadingLookups}
            >
              <option value="">-- Select Supplier --</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="col-12 col-md-4">
            <label className="form-label form-label-custom">Initial Quantity</label>
            <input 
              type="number" 
              min="0" 
              className="form-control form-control-custom"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={saving}
            />
          </div>

          {/* Safety stock */}
          <div className="col-12 col-md-4">
            <label className="form-label form-label-custom">Min Stock Level</label>
            <input 
              type="number" 
              min="0" 
              className="form-control form-control-custom"
              value={minStock}
              onChange={(e) => setMinStock(e.target.value)}
              disabled={saving}
            />
          </div>

          {/* Price */}
          <div className="col-12 col-md-4">
            <label className="form-label form-label-custom">Unit Price ($)</label>
            <input 
              type="number" 
              step="0.01" 
              min="0" 
              className="form-control form-control-custom"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={saving}
            />
          </div>

          {/* Description */}
          <div className="col-12">
            <label className="form-label form-label-custom">Product Description (Optional)</label>
            <textarea 
              rows="3" 
              className="form-control form-control-custom"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a brief description of the product and its components..."
              disabled={saving}
            />
          </div>

          <div className="col-12 d-flex justify-content-end gap-2 mt-4">
            <button 
              type="button" 
              className="btn btn-custom-outline" 
              onClick={onCancel}
              disabled={saving}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-custom" 
              disabled={saving}
            >
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Product'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
