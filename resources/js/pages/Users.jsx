import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Users as UsersIcon, ShieldCheck } from 'lucide-react';
import { cardStyle, thStyle, tdStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, deleteBtn, badgeStyle, errorMessage, Modal } from '../components/ui';
import { can, getAuthUser } from '../auth';
import { formatIndianDate } from '../helpers';

// "participants.edit" -> group "participants", action "edit"
const groupPermissions = (permissions) =>
    permissions.reduce((groups, name) => {
        const [group] = name.split('.');
        (groups[group] = groups[group] || []).push(name);
        return groups;
    }, {});

/* ---------------- Users tab ---------------- */
const UsersTab = ({ roles, organizations }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(null); // null = modal closed
    const [saving, setSaving] = useState(false);
    const authUser = getAuthUser();

    const fetchUsers = async (term = search) => {
        setLoading(true);
        try {
            const res = await axios.get('/api/users', { params: { search: term || undefined } });
            setUsers(res.data.data);
        } catch (err) {
            alert(errorMessage(err, 'Failed to load users.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const t = setTimeout(() => fetchUsers(search), 400);
        return () => clearTimeout(t);
    }, [search]);

    const assignableRoles = roles.filter(r => r.name !== 'Client' && (r.name !== 'Super Admin' || authUser?.is_super_admin));

    const openCreate = () => setForm({ id: null, name: '', email: '', password: '', role: assignableRoles[0]?.name || '', organization_ids: [] });
    const openEdit = (u) => setForm({ id: u.id, name: u.name, email: u.email, password: '', role: u.roles[0]?.name || '', organization_ids: (u.organizations || []).map(o => o.id) });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (form.id) {
                await axios.put(`/api/users/${form.id}`, form);
            } else {
                await axios.post('/api/users', form);
            }
            setForm(null);
            fetchUsers();
        } catch (err) {
            alert(errorMessage(err, 'Failed to save user.'));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (u) => {
        if (!window.confirm(`Delete user "${u.name}"?`)) return;
        try {
            await axios.delete(`/api/users/${u.id}`);
            fetchUsers();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete user.'));
        }
    };

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <input type="text" placeholder="Search by name or email" value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, maxWidth: '320px' }} />
                {can('users.create') && (
                    <button style={primaryBtn} onClick={openCreate}><Plus size={16} /> Add User</button>
                )}
            </div>

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>User Type</th>
                                <th style={thStyle}>Organizations</th>
                                <th style={thStyle}>Created</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>Loading users...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={6} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>No users found.</td></tr>
                            ) : users.map(u => (
                                <tr key={u.id} className="tanstack-table-row">
                                    <td style={{ ...tdStyle, fontWeight: '600', color: '#0f172a' }}>{u.name}</td>
                                    <td style={tdStyle}>{u.email}</td>
                                    <td style={tdStyle}>
                                        {u.roles.length ? u.roles.map(r => (
                                            <span key={r.id} style={r.name === 'Super Admin' ? { ...badgeStyle, backgroundColor: '#fef3c7', color: '#b45309' } : badgeStyle}>{r.name}</span>
                                        )) : <span style={{ color: '#94a3b8' }}>No type</span>}
                                    </td>
                                    <td style={{ ...tdStyle, fontSize: '0.85rem' }}>
                                        {u.roles.some(r => r.name === 'Super Admin')
                                            ? <span style={{ color: '#b45309' }}>All</span>
                                            : (u.organizations?.length ? u.organizations.map(o => o.name).join(', ') : <span style={{ color: '#94a3b8' }}>None</span>)}
                                    </td>
                                    <td style={tdStyle}>{formatIndianDate(u.created_at)}</td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {can('users.edit') && <button style={editBtn} onClick={() => openEdit(u)}><Edit2 size={14} /> Edit</button>}
                                            {can('users.delete') && u.id !== authUser?.id && <button style={deleteBtn} onClick={() => remove(u)}><Trash2 size={14} /> Delete</button>}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {form && (
                <Modal title={form.id ? 'Edit User' : 'Add User'} onClose={() => setForm(null)}>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Name</label>
                            <input style={inputStyle} required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div>
                            <label style={labelStyle}>Email</label>
                            <input style={inputStyle} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div>
                            <label style={labelStyle}>Password {form.id && <span style={{ fontWeight: 400, color: '#94a3b8' }}>(blank = no change)</span>}</label>
                            <input style={inputStyle} type="password" minLength={8} required={!form.id} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                        </div>
                        <div>
                            <label style={labelStyle}>User Type</label>
                            <select style={inputStyle} required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                <option value="" disabled>Select user type</option>
                                {assignableRoles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                            </select>
                        </div>
                        {form.role !== 'Super Admin' && organizations.length > 0 && (
                            <div>
                                <label style={labelStyle}>Connected Organizations <span style={{ fontWeight: 400, color: '#94a3b8' }}>(user will see their data on the dashboard)</span></label>
                                <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.75rem 1rem', maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                    {organizations.map(o => (
                                        <label key={o.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                checked={form.organization_ids.includes(o.id)}
                                                onChange={() => setForm({ ...form, organization_ids: form.organization_ids.includes(o.id) ? form.organization_ids.filter(x => x !== o.id) : [...form.organization_ids, o.id] })}
                                            />
                                            {o.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                        {form.role === 'Super Admin' && (
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>Super Admin can see all organizations automatically.</p>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={secondaryBtn} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
};

/* ---------------- User Types (roles) tab ---------------- */
const RolesTab = ({ roles, reloadRoles, organizations }) => {
    const [permissions, setPermissions] = useState([]);
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        axios.get('/api/permissions').then(res => setPermissions(res.data.data)).catch(() => {});
    }, []);

    const grouped = groupPermissions(permissions);

    const togglePermission = (name) => {
        setForm(f => ({
            ...f,
            permissions: f.permissions.includes(name) ? f.permissions.filter(p => p !== name) : [...f.permissions, name],
        }));
    };

    const toggleGroup = (names) => {
        setForm(f => {
            const allSelected = names.every(n => f.permissions.includes(n));
            return {
                ...f,
                permissions: allSelected
                    ? f.permissions.filter(p => !names.includes(p))
                    : [...new Set([...f.permissions, ...names])],
            };
        });
    };

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (form.id) {
                await axios.put(`/api/roles/${form.id}`, form);
            } else {
                await axios.post('/api/roles', form);
            }
            setForm(null);
            reloadRoles();
        } catch (err) {
            alert(errorMessage(err, 'Failed to save user type.'));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (role) => {
        if (!window.confirm(`Delete user type "${role.name}"?`)) return;
        try {
            await axios.delete(`/api/roles/${role.id}`);
            reloadRoles();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete user type.'));
        }
    };

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                {can('roles.create') && (
                    <button style={primaryBtn} onClick={() => setForm({ id: null, name: '', permissions: [] })}><Plus size={16} /> Add User Type</button>
                )}
            </div>

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>User Type</th>
                                <th style={thStyle}>Permissions</th>
                                <th style={thStyle}>Users</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {roles.length === 0 ? (
                                <tr><td colSpan={4} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>No user types found.</td></tr>
                            ) : roles.map(role => {
                                const isSuper = role.name === 'Super Admin';
                                return (
                                    <tr key={role.id} className="tanstack-table-row">
                                        <td style={{ ...tdStyle, fontWeight: '600', color: '#0f172a', whiteSpace: 'nowrap' }}>{role.name}</td>
                                        <td style={tdStyle}>
                                            {isSuper ? (
                                                <span style={{ ...badgeStyle, backgroundColor: '#fef3c7', color: '#b45309' }}>All permissions</span>
                                            ) : role.permissions.length ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                    {role.permissions.map(p => <span key={p.id} style={{ ...badgeStyle, backgroundColor: '#f1f5f9', color: '#475569' }}>{p.name}</span>)}
                                                </div>
                                            ) : <span style={{ color: '#94a3b8' }}>None</span>}
                                        </td>
                                        <td style={tdStyle}>{role.users_count}</td>
                                        <td style={tdStyle}>
                                            {!isSuper && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    {can('roles.edit') && <button style={editBtn} onClick={() => setForm({ id: role.id, name: role.name, permissions: role.permissions.map(p => p.name) })}><Edit2 size={14} /> Edit</button>}
                                                    {can('roles.delete') && <button style={deleteBtn} onClick={() => remove(role)}><Trash2 size={14} /> Delete</button>}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {form && (
                <Modal title={form.id ? 'Edit User Type' : 'Add User Type'} onClose={() => setForm(null)}>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>User Type Name</label>
                            <input style={inputStyle} required placeholder="e.g. Manager, Staff" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div>
                            <label style={labelStyle}>Permissions</label>
                            <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', overflow: 'hidden' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                    <thead style={{ backgroundColor: '#F8FAFC' }}>
                                        <tr>
                                            <th style={{ ...thStyle, borderBottom: '1px solid #E2E8F0', textTransform: 'capitalize' }}>Module</th>
                                            <th style={{ ...thStyle, borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>View</th>
                                            <th style={{ ...thStyle, borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>Create</th>
                                            <th style={{ ...thStyle, borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>Edit</th>
                                            <th style={{ ...thStyle, borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>Delete</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {['dashboard', 'users', 'roles', 'participants', 'organizations', 'companies', 'documents', 'settings', 'sidebar'].map(group => {
                                            if (!grouped[group]) return null;
                                            return (
                                                <tr key={group} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                                    <td style={{ ...tdStyle, fontWeight: '600', color: '#334155', textTransform: 'capitalize' }}>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                            <input type="checkbox" checked={grouped[group].every(n => form.permissions.includes(n))} onChange={() => toggleGroup(grouped[group])} />
                                                            {group}
                                                        </label>
                                                    </td>
                                                    {['view', 'create', 'edit', 'delete'].map(action => {
                                                        const permName = `${group}.${action}`;
                                                        const exists = grouped[group].includes(permName);
                                                        return (
                                                            <td key={action} style={{ ...tdStyle, textAlign: 'center' }}>
                                                                {exists ? (
                                                                    <input 
                                                                        type="checkbox" 
                                                                        checked={form.permissions.includes(permName)} 
                                                                        onChange={() => togglePermission(permName)}
                                                                        style={{ cursor: 'pointer' }}
                                                                    />
                                                                ) : '-'}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                        {/* Other miscellaneous permissions */}
                                        {Object.entries(grouped).filter(([g]) => !['dashboard', 'users', 'roles', 'participants', 'organizations', 'companies', 'documents', 'settings'].includes(g)).map(([group, names]) => {
                                            if (group.startsWith('organization_') || group === 'organizations.org_' || group === 'participants.main' || group === 'dashboard.overview') return null; // handled separately
                                            return (
                                            <tr key={group} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                                <td style={{ ...tdStyle, fontWeight: '600', color: '#334155', textTransform: 'capitalize' }}>
                                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                        <input type="checkbox" checked={names.every(n => form.permissions.includes(n))} onChange={() => toggleGroup(names)} />
                                                        {group}
                                                    </label>
                                                </td>
                                                <td colSpan={4} style={tdStyle}>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem' }}>
                                                        {names.map(name => (
                                                            <label key={name} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#4A5568', cursor: 'pointer' }}>
                                                                <input type="checkbox" checked={form.permissions.includes(name)} onChange={() => togglePermission(name)} />
                                                                {name.split('.')[1] || name}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        )})}
                                    </tbody>
                                </table>
                            </div>
                            
                            {/* Organizations Access Section */}
                            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#0f172a' }}>Sources (Organizations) Access</h4>
                                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem', marginTop: 0 }}>Select which organization data users with this role can see in Dashboard and Participants views.</p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', fontSize: '0.9rem', cursor: 'pointer' }}>
                                        <input 
                                            type="checkbox" 
                                            checked={form.permissions.includes('dashboard.overview.view')} 
                                            onChange={() => togglePermission('dashboard.overview.view')} 
                                        />
                                        <strong>Overview</strong>
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', fontSize: '0.9rem', cursor: 'pointer' }}>
                                        <input 
                                            type="checkbox" 
                                            checked={form.permissions.includes('participants.main.view')} 
                                            onChange={() => togglePermission('participants.main.view')} 
                                        />
                                        <strong>via 24 september 2026 (Main)</strong>
                                    </label>
                                    {organizations.map(org => {
                                        const perm = `organizations.org_${org.id}.view`;
                                        return (
                                            <label key={org.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', fontSize: '0.9rem', cursor: 'pointer' }}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={form.permissions.includes(perm)} 
                                                    onChange={() => togglePermission(perm)} 
                                                />
                                                <strong>{org.name}</strong>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                            
                            {grouped['participants']?.includes('participants.view.all') && (
                                <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#0f172a' }}>Special Permissions</h4>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', fontSize: '0.9rem', cursor: 'pointer' }}>
                                        <input type="checkbox" checked={form.permissions.includes('participants.view.all')} onChange={() => togglePermission('participants.view.all')} />
                                        <strong>View All Participants</strong> (Can see participants of all organizations, regardless of assignment)
                                    </label>
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={secondaryBtn} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
};

/* ---------------- Page ---------------- */
const Users = () => {
    const showUsers = can('users.view');
    const showRoles = can('roles.view');
    const [tab, setTab] = useState(showUsers ? 'users' : 'roles');
    const [roles, setRoles] = useState([]);

    const reloadRoles = () => {
        axios.get('/api/roles').then(res => setRoles(res.data.data)).catch(() => {});
    };

    useEffect(reloadRoles, []);

    const [organizations, setOrganizations] = useState([]);
    useEffect(() => {
        axios.get('/api/organizations').then(res => setOrganizations(res.data.data)).catch(() => {});
    }, []);

    const tabBtn = (key, label, Icon) => (
        <button
            onClick={() => setTab(key)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.6rem 1.25rem', border: 'none', borderBottom: tab === key ? '3px solid #0f172a' : '3px solid transparent', background: 'none', cursor: 'pointer', fontWeight: '600', color: tab === key ? '#0f172a' : '#64748b', fontSize: '0.95rem' }}
        >
            <Icon size={18} /> {label}
        </button>
    );

    if (!showUsers && !showRoles) {
        return <p style={{ color: '#64748b' }}>You do not have permission to view this page.</p>;
    }

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <h1 style={{ margin: '0 0 1.25rem 0', color: '#0f172a', fontSize: '1.8rem', fontWeight: '700', letterSpacing: '-0.02em' }}>User Management</h1>

            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
                {showUsers && tabBtn('users', 'Users', UsersIcon)}
                {showRoles && tabBtn('roles', 'User Types', ShieldCheck)}
            </div>

            {tab === 'users' && showUsers && <UsersTab roles={roles} organizations={organizations} />}
            {tab === 'roles' && showRoles && <RolesTab roles={roles} reloadRoles={reloadRoles} organizations={organizations} />}
        </div>
    );
};

export default Users;
