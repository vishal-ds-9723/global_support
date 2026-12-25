import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Folder, FolderOpen, Edit2, Trash2, Search, Eye, EyeOff, Phone, UserRound, Calendar, X, Check, Ban, Loader2 } from 'lucide-react';
import { cardStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, errorMessage, Modal } from '../components/ui';
import { PaginationBar } from '../components/ClientDocHelpers';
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

const FilledFolderSvg = ({ count = 0, compact = false, disabled = false }) => {
    const sheets = count >= 10 ? 3 : count >= 4 ? 2 : count >= 1 ? 1 : 0;
    const backFill = disabled ? '#94a3b8' : '#FDE047';
    const frontFill = disabled ? '#CBD5E1' : '#FEF08A';
    const folderStroke = disabled ? '#64748B' : '#CA8A04';

    return (
        <svg
            width={compact ? 38 : 46}
            height={compact ? 34 : 40}
            viewBox="0 -6 44 40"
            fill="none"
            aria-hidden="true"
            style={{ overflow: 'visible' }}
        >
            {/* Back folder wall */}
            <path
                d="M2 5C2 3.34315 3.34315 2 5 2H15L18.5 6H37C38.6569 6 40 7.34315 40 9V29C40 30.6569 38.6569 32 37 32H5C3.34315 32 2 30.6569 2 29V5Z"
                fill={backFill}
                stroke={folderStroke}
                strokeWidth="1.4"
            />

            {/* Back/stacked sheets */}
            {sheets >= 3 && (
                <g className="client-folder-sheet-3">
                    <rect x="11" y="2.5" width="23" height="16" rx="1.6" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1" />
                </g>
            )}
            {sheets >= 2 && (
                <g className="client-folder-sheet-2">
                    <rect x="8.5" y="4" width="24" height="16" rx="1.6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
                </g>
            )}
            {sheets >= 1 && (
                <g className="client-folder-sheet-1">
                    <rect x="6.5" y="5.5" width="25" height="17" rx="1.8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.1" />
                    <line x1="10" y1="9" x2="22" y2="9" stroke="#CBD5E1" strokeWidth="1.2" strokeLinecap="round" />
                </g>
            )}

            {/* Front hinged pocket */}
            <path
                className="client-folder-front"
                d="M2 11H40V29C40 30.6569 38.6569 32 37 32H5C3.34315 32 2 30.6569 2 29V11Z"
                fill={frontFill}
                stroke={folderStroke}
                strokeWidth="1.4"
            />
        </svg>
    );
};

const Clients = () => {
    const authUser = getAuthUser();
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [activeMonths, setActiveMonths] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ name: '', contact: '', phone: '', status: 'all' });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [viewStyle, setViewStyle] = useState(() => {
        try {
            return localStorage.getItem('clients_folder_style_v2') || 'dark';
        } catch {
            return 'dark';
        }
    });
    const [form, setForm] = useState(null);
    const [createdAlert, setCreatedAlert] = useState(null);

    const changeViewStyle = (mode) => {
        setViewStyle(mode);
        try {
            localStorage.setItem('clients_folder_style_v2', mode);
        } catch {}
    };
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);
    const [togglingId, setTogglingId] = useState(null);
    const [statusToast, setStatusToast] = useState(null);

    const fetchClients = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await axios.get('/api/clients');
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
        fetchClients(false);
        const interval = setInterval(() => {
            if (document.visibilityState === 'visible') {
                fetchClients(true);
            }
        }, 8000);
        const onFocus = () => {
            if (document.visibilityState === 'visible') {
                fetchClients(true);
            }
        };
        window.addEventListener('focus', onFocus);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', onFocus);
        };
    }, []);

    const filteredClients = useMemo(() => {
        const nameQ = filters.name.trim().toLowerCase();
        const contactQ = filters.contact.trim().toLowerCase();
        const phoneQ = filters.phone.trim().toLowerCase();

        return clients.filter((c) => {
            if (nameQ && !(c.name || '').toLowerCase().includes(nameQ) && !(c.folder_slug || '').toLowerCase().includes(nameQ)) {
                return false;
            }
            if (contactQ && !(c.contact_person || '').toLowerCase().includes(contactQ) && !(c.email || '').toLowerCase().includes(contactQ)) {
                return false;
            }
            if (phoneQ && !(c.phone || '').toLowerCase().includes(phoneQ)) {
                return false;
            }
            if (filters.status === 'enabled' && !c.is_active) {
                return false;
            }
            if (filters.status === 'disabled' && c.is_active) {
                return false;
            }
            return true;
        });
    }, [clients, filters]);

    const statusCounts = useMemo(() => {
        let enabled = 0;
        let disabled = 0;
        for (const c of clients) {
            if (c.is_active) enabled += 1;
            else disabled += 1;
        }
        return { all: clients.length, enabled, disabled };
    }, [clients]);

    const hasActiveFilter = Boolean(filters.name || filters.contact || filters.phone || filters.status !== 'all');

    useEffect(() => {
        setCurrentPage(1);
    }, [filters.name, filters.contact, filters.phone, filters.status, pageSize]);

    const totalPages = Math.max(1, Math.ceil(filteredClients.length / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedClients = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return filteredClients.slice(start, start + pageSize);
    }, [filteredClients, safePage, pageSize]);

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
            if (form.id) {
                const passwordChanged = Boolean(payload.password);
                if (!passwordChanged) {
                    delete payload.password;
                }
                const res = await axios.put(`/api/clients/${form.id}`, payload);
                const updatedClient = res.data?.data || { name: payload.name, email: payload.email };
                setForm(null);
                fetchClients(true);
                setCreatedAlert({
                    mode: 'updated',
                    name: updatedClient.name,
                    email: updatedClient.email,
                    passwordChanged,
                });
            } else {
                delete payload.password;
                const res = await axios.post('/api/clients', payload);
                const createdClient = res.data?.data || { name: payload.name, email: payload.email };
                setForm(null);
                fetchClients(true);
                setCreatedAlert({
                    mode: 'created',
                    name: createdClient.name,
                    email: createdClient.email,
                    passwordChanged: true,
                });
            }
        } catch (err) {
            alert(errorMessage(err, 'Failed to save client.'));
        } finally {
            setSaving(false);
        }
    };

    const toggleClientStatus = async (client) => {
        if (togglingId === client.id) return;
        const nextActive = !Boolean(client.is_active);
        setTogglingId(client.id);
        try {
            const res = await axios.patch(`/api/clients/${client.id}/toggle-status`, {
                is_active: nextActive,
            });
            const updated = res.data?.data;
            setClients((prev) =>
                prev.map((item) => (item.id === client.id ? { ...item, is_active: updated ? Boolean(updated.is_active) : nextActive } : item))
            );
            setStatusToast({
                text: res.data?.message || (nextActive ? `Client login enabled for ${client.name}.` : `Client login disabled for ${client.name}.`),
                active: nextActive,
            });
        } catch (err) {
            alert(errorMessage(err, 'Failed to update client login status.'));
        } finally {
            setTogglingId(null);
        }
    };

    useEffect(() => {
        if (!statusToast) return undefined;
        const timer = setTimeout(() => setStatusToast(null), 3200);
        return () => clearTimeout(timer);
    }, [statusToast]);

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.35rem', flexWrap: 'wrap', padding: '0.85rem 1rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '180px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Filter by client name..."
                        value={filters.name}
                        onChange={(e) => setFilters(f => ({ ...f, name: e.target.value }))}
                        style={{ ...inputStyle, paddingLeft: '2.1rem', paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.85rem' }}
                    />
                </div>
                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '180px' }}>
                    <UserRound size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Filter by contact person..."
                        value={filters.contact}
                        onChange={(e) => setFilters(f => ({ ...f, contact: e.target.value }))}
                        style={{ ...inputStyle, paddingLeft: '2.1rem', paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.85rem' }}
                    />
                </div>
                <div style={{ position: 'relative', flex: '1 1 180px', minWidth: '160px' }}>
                    <Phone size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Filter by phone..."
                        value={filters.phone}
                        onChange={(e) => setFilters(f => ({ ...f, phone: e.target.value }))}
                        style={{ ...inputStyle, paddingLeft: '2.1rem', paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.85rem' }}
                    />
                </div>
                <div style={{ flex: '0 1 185px', minWidth: '160px' }}>
                    <select
                        aria-label="Filter by login status"
                        value={filters.status}
                        onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
                        style={{ ...inputStyle, paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.85rem', cursor: 'pointer' }}
                    >
                        <option value="all">All Status ({statusCounts.all})</option>
                        <option value="enabled">Enabled ({statusCounts.enabled})</option>
                        <option value="disabled">Disabled ({statusCounts.disabled})</option>
                    </select>
                </div>
                {hasActiveFilter && (
                    <button
                        type="button"
                        onClick={() => setFilters({ name: '', contact: '', phone: '', status: 'all' })}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '0.48rem 0.8rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#475569',
                            fontSize: '0.82rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        <X size={14} /> Clear
                    </button>
                )}
                <div style={{ display: 'inline-flex', border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', marginLeft: 'auto' }}>
                    {[
                        { key: 'dark', label: 'Dark' },
                        { key: 'white', label: 'White' },
                        { key: 'ivory', label: 'Ivory' },
                        { key: 'tiles', label: 'Compact Tiles' },
                    ].map((opt, idx) => {
                        const active = viewStyle === opt.key;
                        return (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => changeViewStyle(opt.key)}
                                style={{
                                    padding: '0.45rem 0.75rem',
                                    border: 'none',
                                    borderLeft: idx > 0 ? '1px solid #cbd5e1' : 'none',
                                    backgroundColor: active ? '#0f172a' : '#ffffff',
                                    color: active ? '#ffffff' : '#475569',
                                    fontSize: '0.78rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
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
            ) : filteredClients.length === 0 ? (
                <div style={{ ...cardStyle, padding: '3rem 1.5rem', textAlign: 'center', color: '#64748b' }}>
                    <Folder size={34} style={{ margin: '0 auto 0.65rem', color: '#94a3b8' }} />
                    <div style={{ fontSize: '0.96rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>No matching client folders</div>
                    <p style={{ margin: 0, fontSize: '0.85rem' }}>Try adjusting the name, contact person, phone, or login status filter.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: viewStyle === 'tiles' ? 'repeat(auto-fill, minmax(260px, 1fr))' : 'repeat(auto-fill, minmax(290px, 1fr))', gap: viewStyle === 'tiles' ? '0.85rem' : '1.15rem' }}>
                    {paginatedClients.map((client) => {
                        const isDark = viewStyle === 'dark';
                        const isIvory = viewStyle === 'ivory';
                        const isTiles = viewStyle === 'tiles';
                        const isLoginActive = Boolean(client.is_active);
                        const isToggling = togglingId === client.id;

                        const theme = !isLoginActive
                            ? (isDark
                                ? {
                                    tabBg: '#9ca3af',
                                    tabHoverBg: '#a1a1aa',
                                    bodyBg: '#6b7280',
                                    bodyHoverBg: '#71717a',
                                    border: '#9ca3af',
                                    hoverBorder: '#d1d5db',
                                    divider: '#9ca3af',
                                    titleColor: '#ffffff',
                                    subColor: '#f3f4f6',
                                    metaColor: '#f3f4f6',
                                    mutedColor: '#e5e7eb',
                                    iconColor: '#e5e7eb',
                                    shadow: '0 6px 14px rgba(15, 23, 42, 0.20), 0 2px 5px rgba(15, 23, 42, 0.12)',
                                    hoverShadow: '0 14px 26px rgba(15, 23, 42, 0.26), 0 4px 10px rgba(15, 23, 42, 0.16)',
                                }
                                : {
                                    tabBg: '#94a3b8',
                                    tabHoverBg: '#cbd5e1',
                                    bodyBg: '#cbd5e1',
                                    bodyHoverBg: '#d8dee8',
                                    border: '#64748b',
                                    hoverBorder: '#475569',
                                    divider: '#94a3b8',
                                    titleColor: '#1e293b',
                                    subColor: '#334155',
                                    metaColor: '#334155',
                                    mutedColor: '#475569',
                                    iconColor: '#475569',
                                    shadow: '0 4px 10px rgba(15, 23, 42, 0.10), 0 1px 3px rgba(15, 23, 42, 0.06)',
                                    hoverShadow: '0 12px 22px rgba(15, 23, 42, 0.14), 0 4px 8px rgba(15, 23, 42, 0.08)',
                                })
                            : isDark
                                ? {
                                    tabBg: '#4b5563',
                                    tabHoverBg: '#64748b',
                                    bodyBg: '#0f172a',
                                    bodyHoverBg: '#1e293b',
                                    border: '#1e293b',
                                    hoverBorder: '#475569',
                                    divider: '#1e293b',
                                    titleColor: '#ffffff',
                                    subColor: '#cbd5e1',
                                    metaColor: '#e2e8f0',
                                    mutedColor: '#94a3b8',
                                    iconColor: '#94a3b8',
                                    shadow: '0 8px 18px rgba(15, 23, 42, 0.28), 0 2px 6px rgba(15, 23, 42, 0.18)',
                                    hoverShadow: '0 18px 34px rgba(15, 23, 42, 0.38), 0 6px 14px rgba(15, 23, 42, 0.24)',
                                }
                                : isIvory
                                    ? {
                                        tabBg: '#faf5e4',
                                        tabHoverBg: '#f3ebd0',
                                        bodyBg: '#fffdf7',
                                        bodyHoverBg: '#fefaf0',
                                        border: '#dfd6ba',
                                        hoverBorder: '#c5b892',
                                        divider: '#efe8d5',
                                        titleColor: '#0f172a',
                                        subColor: '#64748b',
                                        metaColor: '#475569',
                                        mutedColor: '#64748b',
                                        iconColor: '#94a3b8',
                                        shadow: '0 4px 10px rgba(120, 100, 50, 0.10), 0 2px 3px rgba(120, 100, 50, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                                        hoverShadow: '0 14px 26px rgba(120, 100, 50, 0.16), 0 4px 10px rgba(120, 100, 50, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                                    }
                                    : {
                                        tabBg: '#f8fafc',
                                        tabHoverBg: '#f1f5f9',
                                        bodyBg: '#ffffff',
                                        bodyHoverBg: isTiles ? '#f8fafc' : '#ffffff',
                                        border: '#cbd5e1',
                                        hoverBorder: '#94a3b8',
                                        divider: '#f1f5f9',
                                        titleColor: '#0f172a',
                                        subColor: '#64748b',
                                        metaColor: '#475569',
                                        mutedColor: '#64748b',
                                        iconColor: '#94a3b8',
                                        shadow: '0 4px 10px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                                        hoverShadow: '0 14px 26px rgba(15, 23, 42, 0.14), 0 4px 10px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
                                    };

                        return (
                            <div
                                key={client.id}
                                className="client-folder-card"
                                role="button"
                                tabIndex={0}
                                onClick={() => navigate(`/clients/${client.id}`)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        navigate(`/clients/${client.id}`);
                                    }
                                }}
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-3px)';
                                    const body = e.currentTarget.querySelector('[data-folder-body]');
                                    const tab = e.currentTarget.querySelector('[data-folder-tab]');
                                    if (body) {
                                        body.style.borderColor = theme.hoverBorder;
                                        body.style.backgroundColor = theme.bodyHoverBg;
                                        body.style.boxShadow = theme.hoverShadow;
                                    }
                                    if (tab) {
                                        tab.style.borderColor = theme.hoverBorder;
                                        tab.style.backgroundColor = theme.tabHoverBg;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    const body = e.currentTarget.querySelector('[data-folder-body]');
                                    const tab = e.currentTarget.querySelector('[data-folder-tab]');
                                    if (body) {
                                        body.style.borderColor = theme.border;
                                        body.style.backgroundColor = theme.bodyBg;
                                        body.style.boxShadow = theme.shadow;
                                    }
                                    if (tab) {
                                        tab.style.borderColor = theme.border;
                                        tab.style.backgroundColor = theme.tabBg;
                                    }
                                }}
                            >
                                {!isTiles && (
                                    <div
                                        data-folder-tab
                                        style={{
                                            width: '122px',
                                            height: '15px',
                                            backgroundColor: theme.tabBg,
                                            borderTop: `1px solid ${theme.border}`,
                                            borderLeft: `1px solid ${theme.border}`,
                                            borderRight: `1px solid ${theme.border}`,
                                            borderTopLeftRadius: '7px',
                                            borderTopRightRadius: '7px',
                                            marginLeft: '10px',
                                            marginBottom: '-1px',
                                            zIndex: 1,
                                            transition: 'background-color 150ms ease, border-color 150ms ease',
                                        }}
                                    />
                                )}

                                <div
                                    data-folder-body
                                    style={{
                                        backgroundColor: theme.bodyBg,
                                        border: `1px solid ${theme.border}`,
                                        borderRadius: isTiles ? '6px' : '8px',
                                        padding: isTiles ? '0.85rem 1rem' : '1.05rem 1.15rem',
                                        boxShadow: theme.shadow,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: isTiles ? '0.55rem' : '0.8rem',
                                        flex: 1,
                                        transition: 'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.65rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: isTiles ? '0.6rem' : '0.7rem', minWidth: 0 }}>
                                            <div style={{ position: 'relative', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <FilledFolderSvg count={client.documents_count ?? 0} compact={isTiles} disabled={!isLoginActive} />
                                                {!isLoginActive && (
                                                    <span
                                                        title="Client login blocked / disabled"
                                                        style={{
                                                            position: 'absolute',
                                                            right: '-5px',
                                                            bottom: '-4px',
                                                            width: isTiles ? '18px' : '20px',
                                                            height: isTiles ? '18px' : '20px',
                                                            borderRadius: '9999px',
                                                            backgroundColor: '#dc2626',
                                                            color: '#ffffff',
                                                            border: `2px solid ${theme.bodyBg}`,
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.25)',
                                                        }}
                                                    >
                                                        <Ban size={isTiles ? 10 : 11} strokeWidth={2.7} />
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ minWidth: 0 }}>
                                                <h3 style={{ margin: 0, fontSize: isTiles ? '0.92rem' : '0.98rem', fontWeight: 600, color: theme.titleColor, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {client.name}
                                                </h3>
                                                <div style={{ fontSize: '0.75rem', color: theme.subColor, marginTop: '2px' }}>
                                                    {client.documents_count ?? 0} {(client.documents_count ?? 0) === 1 ? 'file' : 'files'}
                                                    {client.total_size ? ` · ${client.total_size}` : ''}
                                                </div>
                                            </div>
                                        </div>

                                        <div
                                            style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            {can('clients.edit') && (
                                                <button
                                                    type="button"
                                                    title="Edit client"
                                                    onClick={() => openEdit(client)}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = '#ffffff';
                                                        e.currentTarget.style.color = '#0f172a';
                                                        e.currentTarget.style.borderColor = '#cbd5e1';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = isDark ? '#1e293b' : '#ffffff';
                                                        e.currentTarget.style.color = isDark ? '#ffffff' : '#475569';
                                                        e.currentTarget.style.borderColor = isDark ? '#334155' : '#e2e8f0';
                                                    }}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '5px',
                                                        border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                                                        backgroundColor: isDark ? '#1e293b' : '#ffffff',
                                                        color: isDark ? '#ffffff' : '#475569',
                                                        cursor: 'pointer',
                                                        transition: 'background-color 140ms ease, color 140ms ease, border-color 140ms ease',
                                                    }}
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                            )}
                                            {authUser?.is_super_admin && (
                                                <button
                                                    type="button"
                                                    title="Delete client"
                                                    onClick={() => remove(client)}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.backgroundColor = '#ffffff';
                                                        e.currentTarget.style.color = '#dc2626';
                                                        e.currentTarget.style.borderColor = '#fca5a5';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.backgroundColor = isDark ? '#1e293b' : '#ffffff';
                                                        e.currentTarget.style.color = isDark ? '#ef4444' : '#dc2626';
                                                        e.currentTarget.style.borderColor = isDark ? '#7f1d1d' : '#fecaca';
                                                    }}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '5px',
                                                        border: isDark ? '1px solid #7f1d1d' : '1px solid #fecaca',
                                                        backgroundColor: isDark ? '#1e293b' : '#ffffff',
                                                        color: isDark ? '#ef4444' : '#dc2626',
                                                        cursor: 'pointer',
                                                        transition: 'background-color 140ms ease, color 140ms ease, border-color 140ms ease',
                                                    }}
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {isTiles ? (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: theme.metaColor, paddingTop: '0.45rem', borderTop: `1px solid ${theme.divider}` }}>
                                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {client.contact_person || client.email}
                                            </span>
                                            <span style={{ color: theme.mutedColor, flexShrink: 0 }}>
                                                {client.phone || '-'}
                                            </span>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', color: theme.metaColor, paddingTop: '0.55rem', borderTop: `1px solid ${theme.divider}` }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <UserRound size={13} color={theme.iconColor} style={{ flexShrink: 0 }} />
                                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {client.contact_person || client.email}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Phone size={13} color={theme.iconColor} style={{ flexShrink: 0 }} />
                                                <span>{client.phone || '-'}</span>
                                            </div>
                                            {client.last_uploaded_at && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: theme.mutedColor, fontSize: '0.76rem' }}>
                                                    <Calendar size={12} color={theme.iconColor} style={{ flexShrink: 0 }} />
                                                    <span>Updated: {formatIndianDate(client.last_uploaded_at)}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        style={{
                                            marginTop: 'auto',
                                            paddingTop: isTiles ? '0.45rem' : '0.55rem',
                                            borderTop: `1px solid ${theme.divider}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '0.5rem',
                                        }}
                                    >
                                        <span style={{ fontSize: '0.74rem', fontWeight: 500, color: theme.mutedColor }}>
                                            Client Login
                                        </span>

                                        {can('clients.edit') ? (
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={isLoginActive}
                                                disabled={isToggling}
                                                title={isLoginActive ? 'Click to disable client login' : 'Click to enable client login'}
                                                onClick={() => toggleClientStatus(client)}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '7px',
                                                    padding: '3px 9px 3px 5px',
                                                    borderRadius: '9999px',
                                                    border: isLoginActive
                                                        ? `1px solid ${isDark ? '#166534' : '#bbf7d0'}`
                                                        : '1px solid #fecaca',
                                                    backgroundColor: isLoginActive
                                                        ? (isDark ? 'rgba(22, 163, 74, 0.16)' : '#f0fdf4')
                                                        : '#fef2f2',
                                                    color: isLoginActive
                                                        ? (isDark ? '#86efac' : '#15803d')
                                                        : '#b91c1c',
                                                    fontSize: '0.73rem',
                                                    fontWeight: 600,
                                                    cursor: isToggling ? 'wait' : 'pointer',
                                                    opacity: isToggling ? 0.65 : 1,
                                                    transition: 'all 150ms ease',
                                                }}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    style={{
                                                        position: 'relative',
                                                        display: 'inline-block',
                                                        width: '28px',
                                                        height: '16px',
                                                        borderRadius: '9999px',
                                                        backgroundColor: isLoginActive ? '#16a34a' : '#dc2626',
                                                        transition: 'background-color 150ms ease',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            position: 'absolute',
                                                            top: '2px',
                                                            left: isLoginActive ? '14px' : '2px',
                                                            width: '12px',
                                                            height: '12px',
                                                            borderRadius: '9999px',
                                                            backgroundColor: '#ffffff',
                                                            boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                                                            transition: 'left 150ms ease',
                                                        }}
                                                    />
                                                </span>
                                                <span>{isToggling ? 'Updating...' : (isLoginActive ? 'Enabled' : 'Disabled')}</span>
                                            </button>
                                        ) : (
                                            <span
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    padding: '2px 8px',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.72rem',
                                                    fontWeight: 600,
                                                    backgroundColor: isLoginActive
                                                        ? (isDark ? 'rgba(22, 163, 74, 0.16)' : '#f0fdf4')
                                                        : '#fef2f2',
                                                    color: isLoginActive
                                                        ? (isDark ? '#86efac' : '#15803d')
                                                        : '#b91c1c',
                                                }}
                                            >
                                                <span style={{ width: '6px', height: '6px', borderRadius: '9999px', backgroundColor: isLoginActive ? '#16a34a' : '#dc2626' }} />
                                                {isLoginActive ? 'Enabled' : 'Disabled'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {!loading && filteredClients.length > 0 && (
                <div style={{ marginTop: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden', backgroundColor: '#ffffff' }}>
                    <PaginationBar
                        totalItems={filteredClients.length}
                        currentPage={safePage}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={(size) => {
                            setPageSize(size);
                            setCurrentPage(1);
                        }}
                        itemLabel="clients"
                    />
                </div>
            )}

            {form && (
                <Modal title={form.id ? 'Edit Client' : 'Create Client'} onClose={() => { if (!saving) setForm(null); }}>
                    <div style={{ position: 'relative' }}>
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
                        <div
                            style={{
                                backgroundColor: '#0f172a',
                                border: '1px solid #1e293b',
                                borderRadius: '10px',
                                padding: '1rem 1.15rem 1.1rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.85rem',
                            }}
                        >
                            <div>
                                <label style={{ ...labelStyle, color: '#ffffff' }}>Login Email *</label>
                                <input
                                    style={{ ...inputStyle, color: '#000000', borderColor: '#334155' }}
                                    type="email"
                                    required
                                    placeholder="client@company.com"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                            </div>
                            {form.id && (
                                <div>
                                    <label style={{ ...labelStyle, color: '#ffffff' }}>
                                        Change Password <span style={{ fontWeight: 400, color: '#cbd5e1' }}>(optional)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            style={{ ...inputStyle, paddingRight: '2.5rem', color: '#000000', borderColor: '#334155' }}
                                            type={showPassword ? 'text' : 'password'}
                                            minLength={8}
                                            placeholder="Enter new password to change (min 8 chars)"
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
                                    <div style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '4px' }}>
                                        Leave blank to keep unchanged. Changing it notifies the client by email with your name and IST time.
                                    </div>
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={{ ...secondaryBtn, opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }} disabled={saving} onClick={() => setForm(null)}>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                style={{
                                    ...primaryBtn,
                                    opacity: saving ? 0.85 : 1,
                                    cursor: saving ? 'wait' : 'pointer',
                                    minWidth: '132px',
                                    justifyContent: 'center',
                                }}
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <Loader2 size={15} className="gs-spin" />
                                        <span>{form.id ? 'Updating...' : 'Saving...'}</span>
                                    </>
                                ) : (
                                    <span>{form.id ? 'Update Client' : 'Save Client'}</span>
                                )}
                            </button>
                        </div>
                    </form>
                    {saving && (
                        <div
                            role="status"
                            aria-live="polite"
                            style={{
                                position: 'absolute',
                                inset: '-1.5rem',
                                backgroundColor: 'rgba(255, 255, 255, 0.84)',
                                backdropFilter: 'blur(2px)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.75rem',
                                borderRadius: '0 0 16px 16px',
                                zIndex: 20,
                            }}
                        >
                            <div
                                style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '9999px',
                                    backgroundColor: '#eff6ff',
                                    border: '1px solid #bfdbfe',
                                    color: '#003B70',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 6px 16px rgba(15, 23, 42, 0.08)',
                                }}
                            >
                                <Loader2 size={24} className="gs-spin" />
                            </div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#0f172a' }}>
                                {form.id ? 'Updating client details...' : 'Creating client & folder...'}
                            </div>
                        </div>
                    )}
                    </div>
                </Modal>
            )}

            {createdAlert && (
                <div
                    role="dialog"
                    aria-modal="true"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1100,
                        padding: '1rem',
                    }}
                >
                    <div
                        className="gs-dialog-pop"
                        style={{
                            background: '#ffffff',
                            borderRadius: '14px',
                            width: '100%',
                            maxWidth: '420px',
                            padding: '2rem 1.75rem 1.65rem',
                            textAlign: 'center',
                            boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
                            border: '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            className="gs-tick-circle"
                            style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '9999px',
                                backgroundColor: '#dcfce7',
                                border: '2px solid #86efac',
                                color: '#16a34a',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1rem',
                            }}
                        >
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                    className="gs-tick-path"
                                    d="M5 13l4 4L19 7"
                                    stroke="#16a34a"
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.22rem', fontWeight: 600, color: '#0f172a' }}>
                            {createdAlert.name} {createdAlert.mode === 'updated' ? 'Updated' : 'Created'}
                        </h3>
                        <p style={{ margin: '0 0 1.4rem', fontSize: '0.88rem', lineHeight: 1.55, color: '#475569' }}>
                            {createdAlert.mode === 'updated'
                                ? (createdAlert.passwordChanged
                                    ? <>Client details updated and notification sent to <strong>{createdAlert.email}</strong>.</>
                                    : 'Client details have been updated successfully.')
                                : <>Client folder created and password setup link sent to <strong>{createdAlert.email}</strong>.</>}
                        </p>
                        <button
                            type="button"
                            autoFocus
                            onClick={() => setCreatedAlert(null)}
                            style={{ ...primaryBtn, margin: '0 auto', minWidth: '110px', justifyContent: 'center' }}
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {statusToast && (
                <div
                    role="status"
                    style={{
                        position: 'fixed',
                        right: '24px',
                        bottom: '24px',
                        zIndex: 1150,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0.68rem 1rem',
                        borderRadius: '8px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        border: `1px solid ${statusToast.active ? '#16a34a' : '#dc2626'}`,
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.24)',
                        fontSize: '0.84rem',
                        fontWeight: 500,
                    }}
                >
                    <span
                        style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '9999px',
                            backgroundColor: statusToast.active ? '#22c55e' : '#ef4444',
                            flexShrink: 0,
                        }}
                    />
                    <span>{statusToast.text}</span>
                </div>
            )}
        </div>
    );
};

export default Clients;
