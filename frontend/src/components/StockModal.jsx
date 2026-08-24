import React, { useState } from 'react';
import { api } from '../services/api';
import { Plus, Minus, X } from 'lucide-react';

function StockModal({ product, onSave, onCancel, showAlert }) {
  const [action, setAction] = useState('add'); // 'add' or 'remove'
  const [quantity, setQuantity] = useState('10');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      setError('Adjustment quantity must be a positive number greater than zero.');
      return;
    }

    if (action === 'remove' && qty > product.quantity) {
      setError(`Cannot remove ${qty} units. Only ${product.quantity} units are currently in stock.`);
      return;
    }

    try {
      setProcessing(true);
      await api.adjustStock(product.id, action, qty);
      showAlert(`Successfully ${action === 'add' ? 'added' : 'removed'} ${qty} units for '${product.name}'.`);
      onSave();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content modal-custom-content">
          <div className="modal-header modal-custom-header d-flex justify-content-between align-items-center">
            <h5 className="modal-title m-0">Quick Stock Adjustment</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onCancel} disabled={processing}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body modal-custom-body">
              <div className="mb-4">
                <span className="text-secondary small">Product Name</span>
                <h6 className="m-0 text-white">{product.name}</h6>
                <div className="d-flex justify-content-between align-items-center mt-2 p-3 bg-dark rounded border border-secondary">
                  <div>
                    <span className="text-secondary small d-block">SKU Code</span>
                    <strong className="text-white text-uppercase">{product.sku}</strong>
                  </div>
                  <div className="text-end">
                    <span className="text-secondary small d-block">Current Stock</span>
                    <span className={`badge badge-status ${product.quantity === 0 ? 'out-of-stock' : product.quantity <= product.minimum_stock_level ? 'low-stock' : 'in-stock'}`}>
                      {product.quantity} Units
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="alert alert-custom alert-custom-danger mb-4 small" role="alert">
                  {error}
                </div>
              )}

              {/* Action Buttons Toggle */}
              <div className="mb-3">
                <label className="form-label form-label-custom">Adjustment Type</label>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className={`btn flex-fill d-flex align-items-center justify-content-center gap-2 py-2 border-0 ${action === 'add' ? 'btn-success' : 'btn-dark text-secondary'}`}
                    onClick={() => { setAction('add'); setError(null); }}
                    disabled={processing}
                  >
                    <Plus size={16} />
                    <span>Add Stock</span>
                  </button>
                  <button
                    type="button"
                    className={`btn flex-fill d-flex align-items-center justify-content-center gap-2 py-2 border-0 ${action === 'remove' ? 'btn-danger' : 'btn-dark text-secondary'}`}
                    onClick={() => { setAction('remove'); setError(null); }}
                    disabled={processing}
                  >
                    <Minus size={16} />
                    <span>Remove Stock</span>
                  </button>
                </div>
              </div>

              {/* Quantity Input */}
              <div className="mb-2">
                <label className="form-label form-label-custom">Quantity to Change</label>
                <input
                  type="number"
                  min="1"
                  className="form-control form-control-custom"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  disabled={processing}
                  required
                />
              </div>
            </div>

            <div className="modal-footer modal-custom-footer">
              <button 
                type="button" 
                className="btn btn-custom-outline border-secondary text-secondary" 
                onClick={onCancel}
                disabled={processing}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className={`btn btn-custom border-0 ${action === 'add' ? 'bg-success' : 'bg-danger'}`}
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Confirm Change'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default StockModal;
