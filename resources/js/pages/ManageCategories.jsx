import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Tags, Plus, Edit2, Trash2, Check, X, Loader2 } from 'lucide-react';
import { inputStyle, primaryBtn, errorMessage } from '../components/ui';

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newName, setNewName] = useState('');
    const [creating, setCreating] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [busyId, setBusyId] = useState(null);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState('');

    const fetchCategories = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await axios.get('/api/client-document-categories');
            setCategories(res.data.data || []);
        } catch (err) {
            setError(errorMessage(err, 'Failed to load document categories.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const showSuccess = (msg) => {
        setNotice(msg);
        setTimeout(() => {
            setNotice(prev => (prev === msg ? '' : prev));
        }, 3500);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const trimmed = newName.trim();
        if (!trimmed) {
            setError('Please write a category name.');
            return;
        }
        setCreating(true);
        setError(null);
        try {
            await axios.post('/api/client-document-categories', { name: trimmed, is_active: true });
            setNewName('');
            showSuccess(`Added "${trimmed}" to document categories.`);
            await fetchCategories(true);
        } catch (err) {
            setError(errorMessage(err, 'Failed to create category.'));
        } finally {
            setCreating(false);
        }
    };

    const startEdit = (cat) => {
        setError(null);
        setEditingId(cat.id);
        setEditingName(cat.name);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingName('');
    };

    const handleSaveEdit = async (cat) => {
        const trimmed = editingName.trim();
        if (!trimmed) {
            setError('Category name cannot be empty.');
            return;
        }
        setBusyId(cat.id);
        setError(null);
        try {
            await axios.put(`/api/client-document-categories/${cat.id}`, {
                name: trimmed,
                is_active: cat.is_active,
            });
            setEditingId(null);
            setEditingName('');
            showSuccess(`Updated category to "${trimmed}".`);
            await fetchCategories(true);
        } catch (err) {
            setError(errorMessage(err, 'Failed to update category.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleToggleActive = async (cat) => {
        setBusyId(cat.id);
        setError(null);
        try {
            await axios.put(`/api/client-document-categories/${cat.id}`, {
                name: cat.name,
                is_active: !cat.is_active,
            });
            showSuccess(`"${cat.name}" is now ${!cat.is_active ? 'Active' : 'Inactive'}.`);
            await fetchCategories(true);
        } catch (err) {
            setError(errorMessage(err, 'Failed to update category status.'));
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (cat) => {
        if (!window.confirm(`Delete category "${cat.name}"?`)) return;
        setBusyId(cat.id);
        setError(null);
        try {
            await axios.delete(`/api/client-document-categories/${cat.id}`);
            showSuccess(`Deleted category "${cat.name}".`);
            await fetchCategories(true);
        } catch (err) {
            setError(errorMessage(err, 'Failed to delete category.'));
        } finally {
            setBusyId(null);
        }
    };

    const activeCount = categories.filter(c => c.is_active).length;

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <Link
                to="/settings"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', textDecoration: 'none', fontSize: '0.86rem', fontWeight: 500, marginBottom: '0.9rem' }}
            >
                <ArrowLeft size={15} /> Back to Settings
            </Link>

            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)', overflow: 'hidden' }}>
                <div style={{ padding: '1.15rem 1.35rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Tags size={19} />
                        </div>
                        <div>
                            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: '#0f172a' }}>Manage Categories</h1>
                            <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                                Active categories appear in the Client upload dropdown and Super Admin folder filters.
                            </div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 500, color: '#475569', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.35rem 0.75rem' }}>
                        {activeCount} active · {categories.length} total
                    </div>
                </div>

                <div style={{ padding: '1.15rem 1.35rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                    <form onSubmit={handleCreate} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                            type="text"
                            value={newName}
                            maxLength={80}
                            disabled={creating}
                            onChange={(e) => {
                                setNewName(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder="Write category name (e.g. ESIC Challan, Bonus Register)"
                            style={{ ...inputStyle, flex: '1 1 280px', maxWidth: '460px' }}
                        />
                        <button
                            type="submit"
                            disabled={creating}
                            style={{ ...primaryBtn, opacity: creating ? 0.8 : 1, cursor: creating ? 'wait' : 'pointer' }}
                        >
                            {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={16} />}
                            <span>{creating ? 'Adding...' : 'Add Category'}</span>
                        </button>
                    </form>

                    {error && (
                        <div role="alert" style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.83rem' }}>
                            {error}
                        </div>
                    )}
                    {notice && (
                        <div role="status" style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', borderRadius: '8px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '0.83rem', fontWeight: 500 }}>
                            {notice}
                        </div>
                    )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{ padding: '0.75rem 1.25rem', color: '#64748b', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0', textAlign: 'left', backgroundColor: '#f8fafc', width: '70px' }}>
                                    Sr. No.
                                </th>
                                <th style={{ padding: '0.75rem 1.25rem', color: '#64748b', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0', textAlign: 'left', backgroundColor: '#f8fafc' }}>
                                    Category Name
                                </th>
                                <th style={{ padding: '0.75rem 1.25rem', color: '#64748b', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0', textAlign: 'left', backgroundColor: '#f8fafc' }}>
                                    Uploaded Docs
                                </th>
                                <th style={{ padding: '0.75rem 1.25rem', color: '#64748b', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0', textAlign: 'left', backgroundColor: '#f8fafc' }}>
                                    Status
                                </th>
                                <th style={{ padding: '0.75rem 1.25rem', color: '#64748b', fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0', textAlign: 'right', backgroundColor: '#f8fafc' }}>
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                                        Loading categories...
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                                        No categories added yet. Write a category name above to create one.
                                    </td>
                                </tr>
                            ) : categories.map((cat, index) => {
                                const isEditing = editingId === cat.id;
                                const isBusy = busyId === cat.id;
                                return (
                                    <tr key={cat.id} className="clean-table-row">
                                        <td style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem', fontWeight: 500 }}>
                                            {index + 1}
                                        </td>
                                        <td style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #f1f5f9', color: '#0f172a', fontSize: '0.88rem', fontWeight: 500 }}>
                                            {isEditing ? (
                                                <input
                                                    type="text"
                                                    value={editingName}
                                                    maxLength={80}
                                                    onChange={(e) => setEditingName(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleSaveEdit(cat);
                                                        } else if (e.key === 'Escape') {
                                                            cancelEdit();
                                                        }
                                                    }}
                                                    autoFocus
                                                    style={{ ...inputStyle, padding: '0.4rem 0.65rem', fontSize: '0.85rem', maxWidth: '320px' }}
                                                />
                                            ) : (
                                                <span>{cat.name}</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #f1f5f9', color: '#475569', fontSize: '0.84rem' }}>
                                            {cat.documents_count || 0} {cat.documents_count === 1 ? 'document' : 'documents'}
                                        </td>
                                        <td style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleToggleActive(cat)}
                                                title={cat.is_active ? 'Click to set Inactive' : 'Click to set Active'}
                                                style={{
                                                    padding: '3px 10px',
                                                    borderRadius: '6px',
                                                    fontSize: '0.76rem',
                                                    fontWeight: 600,
                                                    border: cat.is_active ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                                                    backgroundColor: cat.is_active ? '#dcfce7' : '#f1f5f9',
                                                    color: cat.is_active ? '#166534' : '#64748b',
                                                    cursor: isBusy ? 'wait' : 'pointer',
                                                }}
                                            >
                                                {cat.is_active ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                                {isEditing ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => handleSaveEdit(cat)}
                                                            title="Save"
                                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '7px', border: '1px solid #bbf7d0', backgroundColor: '#dcfce7', color: '#166534', cursor: 'pointer' }}
                                                        >
                                                            {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Check size={15} />}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={cancelEdit}
                                                            title="Cancel"
                                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '7px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#64748b', cursor: 'pointer' }}
                                                        >
                                                            <X size={15} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => startEdit(cat)}
                                                            title="Rename category"
                                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '7px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer' }}
                                                        >
                                                            <Edit2 size={14} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => handleDelete(cat)}
                                                            title="Delete category"
                                                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '30px', height: '30px', borderRadius: '7px', border: '1px solid #fecaca', backgroundColor: '#ffffff', color: '#dc2626', cursor: 'pointer' }}
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageCategories;
