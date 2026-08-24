import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { History, RefreshCw, Info, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

function Transactions({ showAlert }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTransactions();
      setTransactions(data);
    } catch (err) {
      setError(err.message);
      showAlert(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const getTransactionBadge = (type) => {
    let badgeClass = 'bg-secondary';
    
    if (type === 'Product Created') badgeClass = 'bg-info text-dark';
    else if (type === 'Product Updated') badgeClass = 'bg-primary';
    else if (type === 'Stock Added') badgeClass = 'bg-success';
    else if (type === 'Stock Removed') badgeClass = 'bg-warning text-dark';
    else if (type === 'Product Deleted') badgeClass = 'bg-danger';

    return <span className={`badge ${badgeClass} text-uppercase px-2 py-1`} style={{ fontSize: '0.7rem' }}>{type}</span>;
  };

  const getQtyChangedDisplay = (qty, type) => {
    if (qty > 0) {
      return (
        <span className="text-success fw-bold d-flex align-items-center gap-1 font-monospace">
          <ArrowUpRight size={14} />
          <span>+{qty}</span>
        </span>
      );
    }
    if (qty < 0) {
      return (
        <span className="text-danger fw-bold d-flex align-items-center gap-1 font-monospace">
          <ArrowDownLeft size={14} />
          <span>{qty}</span>
        </span>
      );
    }
    // 0 change (e.g. metadata update)
    return <span className="text-secondary font-monospace">0</span>;
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title">Transaction Audit Log</h1>
          <p className="page-subtitle">Historical registry of all creations, deletions, and quantity alterations.</p>
        </div>
        <button className="btn btn-custom-outline" onClick={fetchTransactions}>
          <RefreshCw size={16} />
        </button>
      </div>

      {loading && transactions.length === 0 ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading transactions...</span>
          </div>
        </div>
      ) : error && transactions.length === 0 ? (
        <div className="alert alert-custom alert-custom-danger">
          {error}
        </div>
      ) : transactions.length === 0 ? (
        <div className="card-custom text-center py-5">
          <History size={48} className="text-secondary mx-auto mb-3" />
          <h5>No transactions logged yet</h5>
          <p className="text-secondary small">Perform a stock level change or register a new product to seed audit events in SQL.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-custom align-middle">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>T-ID</th>
                <th>Product Name</th>
                <th>SKU Code</th>
                <th>Operation Type</th>
                <th className="text-center">Stock Shift</th>
                <th className="text-center">Previous Qty</th>
                <th className="text-center">Resulting Qty</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="font-monospace text-secondary">#{t.id}</td>
                  <td>
                    <span className="fw-semibold text-white">{t.product_name}</span>
                    {t.product_id === null && (
                      <span className="badge bg-dark text-danger border border-danger ms-2 small" style={{ fontSize: '0.65rem' }}>DELETED</span>
                    )}
                  </td>
                  <td>
                    {t.product_sku ? (
                      <span className="font-monospace text-secondary small bg-dark p-1 rounded border border-secondary text-uppercase">{t.product_sku}</span>
                    ) : (
                      <em className="text-muted small">N/A</em>
                    )}
                  </td>
                  <td>{getTransactionBadge(t.transaction_type)}</td>
                  <td className="text-center">{getQtyChangedDisplay(t.quantity_changed, t.transaction_type)}</td>
                  <td className="text-center font-monospace text-secondary">{t.previous_quantity}</td>
                  <td className="text-center font-monospace text-white">{t.new_quantity}</td>
                  <td>
                    <span className="small text-secondary">{new Date(t.created_at).toLocaleString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Transactions;
