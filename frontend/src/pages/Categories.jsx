import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Edit3, Trash2, Tags, RefreshCw, X, FolderKanban } from 'lucide-react';

function Categories({ showAlert }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form inputs
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null); // ID of category being edited, null for create mode
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message);
      showAlert(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!name || name.trim() === '') {
      setFormError('Category name is required.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        description: description ? description.trim() : null
      };

      if (editingId) {
        await api.updateCategory(editingId, payload);
        showAlert(`Category "${payload.name}" updated successfully.`);
      } else {
        await api.createCategory(payload);
        showAlert(`Category "${payload.name}" added successfully.`);
      }

      // Reset Form and Reload
      handleReset();
      fetchCategories();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditInit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description || '');
    setFormError(null);
  };

  const handleReset = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setFormError(null);
  };

  const handleDelete = async (id, catName) => {
    if (window.confirm(`Are you sure you want to delete category "${catName}"?\nProducts associated with this category will remain, but their category fields will be set to Unassigned.`)) {
      try {
        setLoading(true);
        await api.deleteCategory(id);
        showAlert(`Category "${catName}" deleted successfully.`);
        if (editingId === id) {
          handleReset();
        }
        fetchCategories();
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
          <h1 className="page-title">Category Management</h1>
          <p className="page-subtitle">Define classification labels to group and organize warehouse products.</p>
        </div>
        <button className="btn btn-custom-outline" onClick={fetchCategories}>
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="row g-4">
        {/* Left Side: Create/Edit Form */}
        <div className="col-12 col-lg-4">
          <div className="card-custom">
            <h3 className="card-custom-title">
              <Tags size={18} color="#6366f1" />
              <span>{editingId ? 'Edit Category' : 'Create Category'}</span>
            </h3>

            {formError && (
              <div className="alert alert-custom alert-custom-danger small mb-3">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label form-label-custom">Category Name *</label>
                <input
                  type="text"
                  className="form-control form-control-custom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Computer Accessories"
                  disabled={saving}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label form-label-custom">Description (Optional)</label>
                <textarea
                  rows="3"
                  className="form-control form-control-custom"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter details about this classification tier..."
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
                  <span>{saving ? 'Saving...' : editingId ? 'Update' : 'Add Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Side: Category List */}
        <div className="col-12 col-lg-8">
          {loading && categories.length === 0 ? (
            <div className="d-flex justify-content-center align-items-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading categories...</span>
              </div>
            </div>
          ) : error && categories.length === 0 ? (
            <div className="alert alert-custom alert-custom-danger">
              {error}
            </div>
          ) : categories.length === 0 ? (
            <div className="card-custom text-center py-5">
              <FolderKanban size={48} className="text-secondary mx-auto mb-3" />
              <h5>No categories registered</h5>
              <p className="text-secondary small">Define classification segments using the form on the left.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-custom align-middle">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>ID</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th className="text-center" style={{ width: '120px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id} className={editingId === c.id ? 'table-active' : ''}>
                      <td className="font-monospace text-secondary">{c.id}</td>
                      <td>
                        <strong className="text-white">{c.name}</strong>
                      </td>
                      <td>
                        <span className="small text-secondary">{c.description || <em className="text-muted">No description</em>}</span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-1">
                          <button
                            className="btn btn-sm btn-dark border-secondary p-1"
                            onClick={() => handleEditInit(c)}
                            title="Edit Category"
                          >
                            <Edit3 size={16} className="text-primary" />
                          </button>
                          <button
                            className="btn btn-sm btn-dark border-secondary p-1"
                            onClick={() => handleDelete(c.id, c.name)}
                            title="Delete Category"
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

export default Categories;
