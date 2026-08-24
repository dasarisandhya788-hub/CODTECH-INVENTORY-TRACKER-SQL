import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Edit3, Trash2, Truck, RefreshCw, X, Users } from 'lucide-react';

function Suppliers({ showAlert }) {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form inputs
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [editingId, setEditingId] = useState(null); // ID of supplier being edited, null for create mode
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getSuppliers();
      setSuppliers(data);
    } catch (err) {
      setError(err.message);
      showAlert(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!name || name.trim() === '') {
      setFormError('Supplier name is required.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        contact_person: contactPerson ? contactPerson.trim() : null,
        email: email ? email.trim() : null,
        phone: phone ? phone.trim() : null,
        address: address ? address.trim() : null
      };

      if (editingId) {
        await api.updateSupplier(editingId, payload);
        showAlert(`Supplier "${payload.name}" updated successfully.`);
      } else {
        await api.createSupplier(payload);
        showAlert(`Supplier "${payload.name}" added successfully.`);
      }

      // Reset Form and Reload
      handleReset();
      fetchSuppliers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditInit = (supplier) => {
    setEditingId(supplier.id);
    setName(supplier.name);
    setContactPerson(supplier.contact_person || '');
    setEmail(supplier.email || '');
    setPhone(supplier.phone || '');
    setAddress(supplier.address || '');
    setFormError(null);
  };

  const handleReset = () => {
    setEditingId(null);
    setName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setAddress('');
    setFormError(null);
  };

  const handleDelete = async (id, supName) => {
    if (window.confirm(`Are you sure you want to delete supplier "${supName}"?\nProducts associated with this supplier will remain, but their supplier fields will be set to Unassigned.`)) {
      try {
        setLoading(true);
        await api.deleteSupplier(id);
        showAlert(`Supplier "${supName}" deleted successfully.`);
        if (editingId === id) {
          handleReset();
        }
        fetchSuppliers();
      } catch (err) {
        showAlert(err.message, 'danger');
        setLoading(false);
      }
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="page-title">Supplier Directory</h1>
          <p className="page-subtitle">Add and edit wholesale sourcing partners for stock replenishments.</p>
        </div>
        <button className="btn btn-custom-outline" onClick={fetchSuppliers}>
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="row g-4">
        {/* Left Side: Create/Edit Form */}
        <div className="col-12 col-lg-4">
          <div className="card-custom">
            <h3 className="card-custom-title">
              <Truck size={18} color="#6366f1" />
              <span>{editingId ? 'Edit Supplier' : 'Register Supplier'}</span>
            </h3>

            {formError && (
              <div className="alert alert-custom alert-custom-danger small mb-3">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label form-label-custom">Supplier Name *</label>
                <input
                  type="text"
                  className="form-control form-control-custom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Acer Logistics Co."
                  disabled={saving}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label form-label-custom">Contact Person</label>
                <input
                  type="text"
                  className="form-control form-control-custom"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="e.g. Robert Jackson"
                  disabled={saving}
                />
              </div>

              <div className="mb-3">
                <label className="form-label form-label-custom">Email Address</label>
                <input
                  type="email"
                  className="form-control form-control-custom"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. support@supplier.com"
                  disabled={saving}
                />
              </div>

              <div className="mb-3">
                <label className="form-label form-label-custom">Phone Number</label>
                <input
                  type="text"
                  className="form-control form-control-custom"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 0192"
                  disabled={saving}
                />
              </div>

              <div className="mb-4">
                <label className="form-label form-label-custom">Office Address</label>
                <textarea
                  rows="2"
                  className="form-control form-control-custom"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, Zip Code..."
                  disabled={saving}
                />
              </div>

              <div className="d-flex gap-2">
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-custom-outline flex-fill"
                    onClick={handleReset}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn-custom flex-fill justify-content-center"
                  disabled={saving}
                >
                  <Plus size={16} />
                  <span>{saving ? 'Saving...' : editingId ? 'Update' : 'Add Supplier'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Side: Supplier List */}
        <div className="col-12 col-lg-8">
          {loading && suppliers.length === 0 ? (
            <div className="d-flex justify-content-center align-items-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading suppliers...</span>
              </div>
            </div>
          ) : error && suppliers.length === 0 ? (
            <div className="alert alert-custom alert-custom-danger">
              {error}
            </div>
          ) : suppliers.length === 0 ? (
            <div className="card-custom text-center py-5">
              <Users size={48} className="text-secondary mx-auto mb-3" />
              <h5>No suppliers registered</h5>
              <p className="text-secondary small">Add wholesaling suppliers using the form on the left.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>ID</th>
                    <th>Supplier / Contact</th>
                    <th>Contact Details</th>
                    <th>Address</th>
                    <th className="text-center" style={{ width: '120px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id} className={editingId === s.id ? 'table-active' : ''}>
                      <td className="font-monospace text-secondary">{s.id}</td>
                      <td>
                        <strong className="text-white">{s.name}</strong>
                        {s.contact_person && (
                          <div className="text-secondary small mt-1">Contact: {s.contact_person}</div>
                        )}
                      </td>
                      <td>
                        {s.email && <div className="small text-white">{s.email}</div>}
                        {s.phone && <div className="small text-secondary">{s.phone}</div>}
                        {!s.email && !s.phone && <em className="small text-muted">No contacts provided</em>}
                      </td>
                      <td>
                        <span className="small text-secondary text-truncate d-inline-block" style={{ maxWidth: '180px' }} title={s.address}>
                          {s.address || <em className="text-muted">No address</em>}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-1">
                          <button
                            className="btn btn-sm btn-dark border-secondary p-1"
                            onClick={() => handleEditInit(s)}
                            title="Edit Supplier"
                          >
                            <Edit3 size={16} className="text-primary" />
                          </button>
                          <button
                            className="btn btn-sm btn-dark border-secondary p-1"
                            onClick={() => handleDelete(s.id, s.name)}
                            title="Delete Supplier"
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
        </div>
      </div>
    </div>
  );
}

export default Suppliers;
