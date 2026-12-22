import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Settings, Trash2, ExternalLink, Copy } from 'lucide-react';
import { cardStyle, thStyle, tdStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, deleteBtn, badgeStyle, errorMessage, Modal } from '../components/ui';
import { can } from '../auth';

export const publicFormUrl = (slug) => `${window.location.origin}/form/${slug}`;

export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        alert('Link copied!');
    } catch {
        window.prompt('Copy this link:', text);
    }
};

const Organizations = () => {
    const navigate = useNavigate();
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);

    const fetchOrganizations = async (term = search) => {
        setLoading(true);
        try {
            const res = await axios.get('/api/organizations', { params: { search: term || undefined } });
            setOrganizations(res.data.data);
        } catch (err) {
            alert(errorMessage(err, 'Failed to load organizations.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const t = setTimeout(() => fetchOrganizations(search), 400);
        return () => clearTimeout(t);
    }, [search]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await axios.post('/api/organizations', form);
            navigate(`/organizations/${res.data.data.id}`);
        } catch (err) {
            alert(errorMessage(err, 'Failed to create organization.'));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (org) => {
        if (!window.confirm(`Delete "${org.name}"? Its form and all ${org.submissions_count} submissions will be deleted permanently.`)) return;
        try {
            await axios.delete(`/api/organizations/${org.id}`);
            fetchOrganizations();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete organization.'));
        }
    };

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem', fontWeight: '700', letterSpacing: '-0.02em' }}>Organizations</h1>
                {can('organizations.create') && (
                    <button style={primaryBtn} onClick={() => setForm({ name: '', slug: '', with_default_fields: true })}><Plus size={16} /> Add Organization</button>
                )}
            </div>

            <input type="text" placeholder="Search organization" value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, maxWidth: '320px', marginBottom: '1rem' }} />

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>Organization</th>
                                <th style={thStyle}>Form Link</th>
                                <th style={thStyle}>Fields</th>
                                <th style={thStyle}>Submissions</th>
                                <th style={thStyle}>Admins</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>Loading organizations...</td></tr>
                            ) : organizations.length === 0 ? (
                                <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>No organizations yet. Click "Add Organization" to create one.</td></tr>
                            ) : organizations.map(org => (
                                <tr key={org.id} className="tanstack-table-row">
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <img src={org.logo_url || '/logo/logos.png'} alt="" style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#fff' }} />
                                            <Link to={`/organizations/${org.id}`} style={{ fontWeight: '600', color: '#0f172a', textDecoration: 'none' }}>{org.name}</Link>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>/form/{org.slug}</span>
                                            <button title="Copy link" onClick={() => copyToClipboard(publicFormUrl(org.slug))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Copy size={15} /></button>
                                            <a title="Open form" href={`/form/${org.slug}`} target="_blank" rel="noreferrer" style={{ color: '#64748b' }}><ExternalLink size={15} /></a>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>{org.fields_count}</td>
                                    <td style={tdStyle}>{org.submissions_count}</td>
                                    <td style={tdStyle}>{org.users_count}</td>
                                    <td style={tdStyle}>
                                        <span style={org.is_active ? { ...badgeStyle, backgroundColor: '#d1fae5', color: '#047857' } : { ...badgeStyle, backgroundColor: '#f1f5f9', color: '#64748b' }}>
                                            {org.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {can('organizations.edit') && <button style={editBtn} onClick={() => navigate(`/organizations/${org.id}`)}><Settings size={14} /> Manage</button>}
                                            {can('organizations.delete') && <button style={deleteBtn} onClick={() => remove(org)}><Trash2 size={14} /> Delete</button>}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {form && (
                <Modal title="Add Organization" onClose={() => setForm(null)}>
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Organization Name</label>
                            <input style={inputStyle} required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div>
                            <label style={labelStyle}>Form URL <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional, auto from name)</span></label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <span style={{ color: '#64748b', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>/form/</span>
                                <input style={inputStyle} placeholder="my-organization" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} />
                            </div>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', cursor: 'pointer' }}>
                            <input type="checkbox" checked={form.with_default_fields} onChange={e => setForm({ ...form, with_default_fields: e.target.checked })} />
                            Start with the default registration fields (Name, Contact, Email, Address...)
                        </label>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={secondaryBtn} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Creating...' : 'Create & Set Up'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default Organizations;
