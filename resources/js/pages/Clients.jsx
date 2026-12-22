import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Plus, FolderOpen, Edit2, Trash2, Search, Eye, EyeOff, Mail, Phone, UserRound, Calendar, ArrowRight } from 'lucide-react';
import { cardStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, deleteBtn, badgeStyle, errorMessage, Modal } from '../components/ui';
import { can, getAuthUser } from '../auth';
import { formatIndianDate } from '../helpers';

const emptyForm = {
    id: null,
    name: '',
    contact_person: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    notes: '',
    is_active: true,
};

const Clients = () => {
    const authUser = getAuthUser();
    const [clients, setClients] = useState([]);
    const [activeMonths, setActiveMonths] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchClients = async (term = search, silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await axios.get('/api/clients', { params: { search: term || undefined } });
            setClients(res.data.data || []);
            setActiveMonths(res.data.active_months || []);
        } catch (err) {
            if (!silent) {
                alert(errorMessage(err, 'Failed to load clients.'));
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchClients(search, false), 350);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const interval = setInterval(() => {
            if (document.visibilityState === 'visible') {
                fetchClients(search, true);
            }
        }, 8000);
        const onFocus = () => {
            if (document.visibilityState === 'visible') {
                fetchClients(search, true);
            }
        };
        window.addEventListener('focus', onFocus);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', onFocus);
        };
    }, [search]);

    const openCreate = () => {
        setShowPassword(false);
        setForm({ ...emptyForm });
    };

    const openEdit = (client) => {
        setShowPassword(false);
        setForm({
            id: client.id,
            name: client.name || '',
            contact_person: client.contact_person || '',
            email: client.email || '',
            password: '',
            phone: client.phone || '',
            address: client.address || '',
            notes: client.notes || '',
            is_active: Boolean(client.is_active),
        });
    };

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form };
            if (form.id && !payload.password) {
                delete payload.password;
            }
            if (form.id) {
                await axios.put(`/api/clients/${form.id}`, payload);
            } else {
                await axios.post('/api/clients', payload);
            }
            setForm(null);
            fetchClients();
        } catch (err) {
            alert(errorMessage(err, 'Failed to save client.'));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (client) => {
        if (!window.confirm(`Delete "${client.name}" and all ${client.documents_count} stored documents permanently?`)) {
            return;
        }
        try {
            await axios.delete(`/api/clients/${client.id}`);
            fetchClients();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete client.'));
        }
    };

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div>
                    <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.65rem', fontWeight: 600 }}>Clients</h1>
                    <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                        Manage client accounts and browse month-wise compliance document folders
                        {activeMonths.length > 0 && (
                            <> · Active window: <strong style={{ fontWeight: 600, color: '#334155' }}>{activeMonths.map(m => m.label).join(' & ')}</strong></>
                        )}
                    </p>
                </div>
                {can('clients.create') && (
                    <button style={primaryBtn} onClick={openCreate}>
                        <Plus size={16} /> Add Client
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '380px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Search by client name, contact, email or phone"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ ...inputStyle, paddingLeft: '2.25rem' }}
                    />
                </div>
            </div>

            {loading ? (
                <div style={{ ...cardStyle, padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                    Loading client folders...
                </div>
            ) : clients.length === 0 ? (
                <div style={{ ...cardStyle, padding: '3.5rem 1.5rem', textAlign: 'center', color: '#64748b' }}>
                    <FolderOpen size={38} style={{ margin: '0 auto 0.75rem', color: '#94a3b8' }} />
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>No clients yet</div>
                    <p style={{ margin: 0, fontSize: '0.88rem' }}>Click "Add Client" to create a client login and monthly document folder.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1rem' }}>
                    {clients.map((client) => (
                        <div
                            key={client.id}
                            style={{
                                ...cardStyle,
                                border: '1px solid #e2e8f0',
                                padding: '1.25rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.85rem',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: '10px', background: '#eff6ff', border: '1px solid #dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <FolderOpen size={20} />
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {client.name}
                                        </h3>
                                        <div style={{ fontSize: '0.76rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            Folder: {client.folder_slug}
                                        </div>
                                    </div>
                                </div>
                                <span style={{
                                    ...badgeStyle,
                                    backgroundColor: client.is_active ? '#dcfce7' : '#fee2e2',
                                    color: client.is_active ? '#166534' : '#991b1b',
                                    flexShrink: 0,
                                }}>
                                    {client.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.84rem', color: '#475569' }}>
                                {client.contact_person && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <UserRound size={14} color="#94a3b8" />
                                        <span>{client.contact_person}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                                    <Mail size={14} color="#94a3b8" style={{ flexShrink: 0 }} />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.email}</span>
                                </div>
                                {client.phone && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Phone size={14} color="#94a3b8" />
                                        <span>{client.phone}</span>
                                    </div>
                                )}
                                {client.last_uploaded_at && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.78rem' }}>
                                        <Calendar size={13} color="#94a3b8" />
                                        <span>Last upload: {formatIndianDate(client.last_uploaded_at)}</span>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.8rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                                <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.03em' }}>
                                    All Documents
                                </span>
                                <span style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>
                                    {client.documents_count ?? 0}
                                </span>
                            </div>

                            <div style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <Link
                                    to={`/clients/${client.id}`}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        color: '#1d4ed8',
                                        fontSize: '0.84rem',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                    }}
                                >
                                    Open Folders <ArrowRight size={14} />
                                </Link>
                                <div style={{ display: 'flex', gap: '0.45rem' }}>
                                    {can('clients.edit') && (
                                        <button type="button" style={editBtn} onClick={() => openEdit(client)}>
                                            <Edit2 size={13} /> Edit
                                        </button>
                                    )}
                                    {authUser?.is_super_admin && (
                                        <button type="button" style={deleteBtn} onClick={() => remove(client)}>
                                            <Trash2 size={13} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {form && (
                <Modal title={form.id ? 'Edit Client' : 'Create Client'} onClose={() => setForm(null)}>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                        <div>
                            <label style={labelStyle}>Client / Company Name *</label>
                            <input
                                style={inputStyle}
                                required
                                placeholder="e.g. Acme Manufacturing Pvt Ltd"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <div>
                                <label style={labelStyle}>Contact Person</label>
                                <input
                                    style={inputStyle}
                                    placeholder="e.g. Rajesh Patel"
                                    value={form.contact_person}
                                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Phone</label>
                                <input
                                    style={inputStyle}
                                    placeholder="e.g. 9876543210"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Login Email *</label>
                            <input
                                style={inputStyle}
                                type="email"
                                required
                                placeholder="client@company.com"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>
                                Login Password {form.id ? <span style={{ fontWeight: 400, color: '#94a3b8' }}>(leave blank to keep unchanged)</span> : '*'}
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    style={{ ...inputStyle, paddingRight: '2.5rem' }}
                                    type={showPassword ? 'text' : 'password'}
                                    minLength={8}
                                    required={!form.id}
                                    placeholder="Minimum 8 characters"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '10px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#64748b',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                    }}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Address</label>
                            <input
                                style={inputStyle}
                                placeholder="GIDC, Vapi, Gujarat"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Compliance Notes</label>
                            <textarea
                                style={{ ...inputStyle, minHeight: '70px', resize: 'vertical' }}
                                placeholder="GSTIN, PF/ESIC code, or internal notes"
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={secondaryBtn} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Client'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default Clients;
