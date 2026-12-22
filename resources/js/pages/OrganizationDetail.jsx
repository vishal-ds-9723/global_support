import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Settings, ListChecks, Eye, Plus, Edit2, Trash2, ArrowUp, ArrowDown, ExternalLink, Copy, Table2, UserCheck, LayoutDashboard } from 'lucide-react';
import { cardStyle, thStyle, tdStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, deleteBtn, badgeStyle, errorMessage, Modal } from '../components/ui';
import { SubmissionsBrowser } from './OrganizationData';
import DashboardBuilder from './DashboardBuilder';
import FormDesigner from '../components/FormDesigner';
import { publicFormUrl, copyToClipboard } from './Organizations';
import { can, getAuthUser } from '../auth';
import { formatIndianDate } from '../helpers';

const FIELD_TYPES = [
    { value: 'text', label: 'Text' },
    { value: 'email', label: 'Email' },
    { value: 'tel', label: 'Mobile Number (10 digit)' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'textarea', label: 'Long Text (Textarea)' },
    { value: 'select', label: 'Dropdown' },
    { value: 'radio', label: 'Radio Buttons (choose one)' },
    { value: 'checkbox', label: 'Checkboxes (choose many)' },
];
const OPTION_TYPES = ['select', 'radio', 'checkbox'];
const LENGTH_TYPES = ['text', 'email', 'tel', 'textarea'];
const typeLabel = (type) => FIELD_TYPES.find(t => t.value === type)?.label || type;

const cardBox = { ...cardStyle, padding: '1.5rem', overflow: 'visible' };
const grid2 = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' };
const hint = { fontWeight: 400, color: '#94a3b8' };

/* ---------------- Custom domain: DNS instructions + connection check ---------------- */
const DOMAIN_STATUS = {
    local: { color: '#047857', bg: '#ecfdf5', text: 'Local test domain: works on this computer without any DNS setup.' },
    pointing: { color: '#047857', bg: '#ecfdf5', text: 'Connected: the domain points to this server.' },
    wrong_ip: { color: '#b91c1c', bg: '#fef2f2', text: 'The domain points to a different server. Please fix the A record.' },
    not_found: { color: '#b45309', bg: '#fffbeb', text: 'No DNS record found yet. DNS changes can take a few minutes to a few hours.' },
    unknown_server_ip: { color: '#1d4ed8', bg: '#eff6ff', text: 'Set SERVER_IP in the .env file on the live server to verify the A record.' },
};

const DomainStatus = ({ organization }) => {
    const [status, setStatus] = useState(null);
    const [checking, setChecking] = useState(false);
    const domain = organization.custom_domain;
    const isLocal = domain.endsWith('.localhost');
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = isLocal ? 'http' : 'https';
    const formUrl = `${protocol}://${domain}${isLocal ? port : ''}`;
    // Subdomain (register.abc.com) ho to Name = "register", root domain (abc.com) ho to "@"
    const parts = domain.split('.');
    const recordName = parts.length > 2 ? parts.slice(0, -2).join('.') : '@';

    const check = async () => {
        setChecking(true);
        try {
            const res = await axios.get(`/api/organizations/${organization.id}/domain-status`);
            setStatus(res.data.data);
        } catch (err) {
            alert(errorMessage(err, 'Failed to check the domain.'));
        } finally {
            setChecking(false);
        }
    };

    useEffect(() => { check(); }, [domain]);

    const info = status && DOMAIN_STATUS[status.status];
    const serverIp = status?.server_ip || 'YOUR_SERVER_IP';

    return (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {info && (
                <div style={{ background: info.bg, color: info.color, borderRadius: '8px', padding: '0.6rem 0.8rem', fontSize: '0.85rem', fontWeight: 600 }}>
                    {info.text}
                    {status.ips?.length > 0 && <span style={{ fontWeight: 400 }}> (currently: {status.ips.join(', ')})</span>}
                    {status.verified_at && <span style={{ fontWeight: 400 }}> · first opened {formatIndianDate(status.verified_at)}</span>}
                </div>
            )}

            {!isLocal && (
                <div>
                    <div style={{ fontWeight: 600, color: '#334155', fontSize: '0.9rem', marginBottom: '0.4rem' }}>Ask the client to add this record in their domain's DNS settings:</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', background: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                        <thead>
                            <tr>{['Type', 'Name / Host', 'Value / Points to', 'TTL'].map(h => <th key={h} style={{ textAlign: 'left', padding: '0.45rem 0.6rem', background: '#f1f5f9', color: '#475569' }}>{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ padding: '0.45rem 0.6rem', fontFamily: 'monospace' }}>A</td>
                                <td style={{ padding: '0.45rem 0.6rem', fontFamily: 'monospace' }}>{recordName}</td>
                                <td style={{ padding: '0.45rem 0.6rem', fontFamily: 'monospace' }}>{serverIp}</td>
                                <td style={{ padding: '0.45rem 0.6rem', fontFamily: 'monospace' }}>Auto / 3600</td>
                            </tr>
                        </tbody>
                    </table>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.4rem' }}>
                        On the live server the domain must also be added to the hosting (e.g. Hostinger "Addon Domain" / "Parked Domain" pointing to this app) with SSL enabled.
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" style={secondaryBtn} onClick={check} disabled={checking}>{checking ? 'Checking...' : 'Check connection'}</button>
                <a href={formUrl} target="_blank" rel="noreferrer" style={{ ...secondaryBtn, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ExternalLink size={14} /> Form</a>
                <a href={`${formUrl}/login`} target="_blank" rel="noreferrer" style={{ ...secondaryBtn, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ExternalLink size={14} /> Admin panel</a>
            </div>
        </div>
    );
};

/* ---------------- Settings tab ---------------- */
const SettingsTab = ({ organization, onSaved }) => {
    const [form, setForm] = useState(() => ({
        name: organization.name,
        slug: organization.slug,
        banner_badge: organization.banner_badge || '',
        banner_title: organization.banner_title || '',
        banner_subtitle: organization.banner_subtitle || '',
        section_title: organization.section_title || '',
        submit_label: organization.submit_label || '',
        success_message: organization.success_message || '',
        theme_color: organization.theme_color || '#002B54',
        is_active: organization.is_active,
        custom_domain: organization.custom_domain || '',
    }));
    const [logo, setLogo] = useState(null);
    const [removeLogo, setRemoveLogo] = useState(false);
    const [saving, setSaving] = useState(false);
    const editable = can('organizations.edit');

    const set = (key) => (e) => setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = new FormData();
            Object.entries(form).forEach(([key, value]) => data.append(key, typeof value === 'boolean' ? (value ? 1 : 0) : value));
            if (logo) data.append('logo', logo);
            if (removeLogo) data.append('remove_logo', 1);

            const res = await axios.post(`/api/organizations/${organization.id}`, data);
            setLogo(null);
            setRemoveLogo(false);
            onSaved(res.data.data);
            alert('Settings saved.');
        } catch (err) {
            alert(errorMessage(err, 'Failed to save settings.'));
        } finally {
            setSaving(false);
        }
    };

    const logoPreview = logo ? URL.createObjectURL(logo) : (removeLogo ? null : organization.logo_url);

    return (
        <form onSubmit={submit} style={cardBox}>
            <fieldset disabled={!editable} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h3 style={{ margin: 0, color: '#0f172a' }}>Basic</h3>
                <div style={grid2}>
                    <div>
                        <label style={labelStyle}>Organization Name</label>
                        <input style={inputStyle} required value={form.name} onChange={set('name')} />
                    </div>
                    <div>
                        <label style={labelStyle}>Form URL</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <span style={{ color: '#64748b', fontSize: '0.9rem' }}>/form/</span>
                            <input style={inputStyle} required value={form.slug} onChange={set('slug')} />
                        </div>
                    </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
                    Form is active (people can open and submit it)
                </label>

                <h3 style={{ margin: '0.5rem 0 0', color: '#0f172a' }}>Custom Domain</h3>
                <div>
                    <label style={labelStyle}>Client's domain <span style={hint}>(optional, e.g. register.abc.com)</span></label>
                    <input style={inputStyle} placeholder="register.abc.com" value={form.custom_domain} onChange={set('custom_domain')} />
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
                        On this domain only this organization's form and its admin panel will open. All entries still come to this system.
                    </div>
                </div>
                {organization.custom_domain && <DomainStatus organization={organization} />}

                <h3 style={{ margin: '0.5rem 0 0', color: '#0f172a' }}>Logo & Banner</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <img src={logoPreview || '/logo/logos.png'} alt="" style={{ height: '70px', maxWidth: '260px', objectFit: 'contain', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '4px', background: '#fff' }} />
                    <div>
                        <input type="file" accept="image/*" onChange={e => { setLogo(e.target.files[0] || null); setRemoveLogo(false); }} />
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>PNG/JPG/SVG, max 2MB. Without a logo, the default logo is shown.</div>
                        {organization.logo_url && !removeLogo && !logo && (
                            <button type="button" onClick={() => setRemoveLogo(true)} style={{ ...deleteBtn, marginTop: '6px' }}><Trash2 size={13} /> Remove logo</button>
                        )}
                    </div>
                </div>
                <div style={grid2}>
                    <div>
                        <label style={labelStyle}>Banner Badge <span style={hint}>(small tag on top)</span></label>
                        <input style={inputStyle} placeholder="The New Code :" value={form.banner_badge} onChange={set('banner_badge')} />
                    </div>
                    <div>
                        <label style={labelStyle}>Banner Subtitle</label>
                        <input style={inputStyle} placeholder="A SAFER WORKPLACE | A HEALTHIER TOMORROW" value={form.banner_subtitle} onChange={set('banner_subtitle')} />
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Banner Title <span style={hint}>(Enter = new line)</span></label>
                    <textarea style={{ ...inputStyle, minHeight: '70px' }} value={form.banner_title} onChange={set('banner_title')} />
                </div>

                <h3 style={{ margin: '0.5rem 0 0', color: '#0f172a' }}>Form Text</h3>
                <div style={grid2}>
                    <div>
                        <label style={labelStyle}>Section Heading</label>
                        <input style={inputStyle} placeholder="Participant Details" value={form.section_title} onChange={set('section_title')} />
                    </div>
                    <div>
                        <label style={labelStyle}>Submit Button Text</label>
                        <input style={inputStyle} placeholder="Register" value={form.submit_label} onChange={set('submit_label')} />
                    </div>
                    <div>
                        <label style={labelStyle}>Success Message</label>
                        <input style={inputStyle} placeholder="Registration successful!" value={form.success_message} onChange={set('success_message')} />
                    </div>
                    <div>
                        <label style={labelStyle}>Theme Color <span style={hint}>(banner & button)</span></label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input type="color" value={form.theme_color} onChange={set('theme_color')} style={{ width: '48px', height: '38px', border: '1px solid #CBD5E0', borderRadius: '6px', padding: '2px' }} />
                            <input style={inputStyle} value={form.theme_color} onChange={set('theme_color')} />
                        </div>
                    </div>
                </div>

                {editable && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
                    </div>
                )}
            </fieldset>
        </form>
    );
};

/* ---------------- Fields tab ---------------- */
const emptyField = { id: null, label: '', name: '', type: 'text', placeholder: '', options: [], is_required: false, min_length: '', max_length: '', width: 'half', show_if_field: '', show_if_value: '' };

const FieldsTab = ({ organization, fields, setFields, onReload }) => {
    const [form, setForm] = useState(null);
    const [optionsText, setOptionsText] = useState('');
    const [saving, setSaving] = useState(false);
    const editable = can('organizations.edit');
    const base = `/api/organizations/${organization.id}/fields`;

    const columnsChosen = Array.isArray(organization.table_columns);
    const openCreate = () => { setForm({ ...emptyField, show_in_table: true }); setOptionsText(''); };
    const openEdit = (f) => {
        setForm({ ...emptyField, ...f, placeholder: f.placeholder || '', min_length: f.min_length ?? '', max_length: f.max_length ?? '', show_if_field: f.show_if_field || '', show_if_value: f.show_if_value || '', show_in_table: (organization.table_columns || []).includes(f.name) });
        setOptionsText((f.options || []).join('\n'));
    };

    // Conditional ke liye sirf option wale fields (dropdown/radio) sense banate hain
    const conditionFields = fields.filter(f => ['select', 'radio'].includes(f.type) && f.id !== form?.id);
    const conditionSource = fields.find(f => f.name === form?.show_if_field);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const payload = {
            ...form,
            options: OPTION_TYPES.includes(form.type) ? optionsText.split('\n').map(o => o.trim()).filter(Boolean) : null,
            min_length: LENGTH_TYPES.includes(form.type) && form.min_length !== '' ? Number(form.min_length) : null,
            max_length: LENGTH_TYPES.includes(form.type) && form.max_length !== '' ? Number(form.max_length) : null,
            show_if_field: form.show_if_field || null,
            show_if_value: form.show_if_field ? form.show_if_value : null,
        };
        if (!columnsChosen) delete payload.show_in_table;
        try {
            if (form.id) {
                await axios.put(`${base}/${form.id}`, payload);
            } else {
                await axios.post(base, payload);
            }
            const res = await axios.get(`/api/organizations/${organization.id}`);
            onReload(res.data.data);
            setForm(null);
        } catch (err) {
            alert(errorMessage(err, 'Failed to save field.'));
        } finally {
            setSaving(false);
        }
    };

    const remove = async (f) => {
        if (!window.confirm(`Delete field "${f.label}"? Old submissions keep their saved value.`)) return;
        try {
            await axios.delete(`${base}/${f.id}`);
            const res = await axios.get(`/api/organizations/${organization.id}`);
            onReload(res.data.data);
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete field.'));
        }
    };

    const move = async (index, dir) => {
        const next = [...fields];
        const target = index + dir;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        setFields(next);
        try {
            const res = await axios.put(`${base}/reorder`, { ids: next.map(f => f.id) });
            setFields(res.data.data);
        } catch (err) {
            alert(errorMessage(err, 'Failed to reorder fields.'));
        }
    };

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <p style={{ margin: 0, color: '#64748b' }}>Add, edit, reorder or remove the fields shown on this form.</p>
                {editable && <button style={primaryBtn} onClick={openCreate}><Plus size={16} /> Add Field</button>}
            </div>

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>Order</th>
                                <th style={thStyle}>Label</th>
                                <th style={thStyle}>Type</th>
                                <th style={thStyle}>Required</th>
                                <th style={thStyle}>Width</th>
                                <th style={thStyle}>Shown When</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fields.length === 0 ? (
                                <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>No fields yet. Click "Add Field".</td></tr>
                            ) : fields.map((f, i) => (
                                <tr key={f.id} className="tanstack-table-row">
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', gap: '2px' }}>
                                            <button disabled={!editable || i === 0} onClick={() => move(i, -1)} style={{ ...secondaryBtn, padding: '0.25rem 0.4rem' }}><ArrowUp size={14} /></button>
                                            <button disabled={!editable || i === fields.length - 1} onClick={() => move(i, 1)} style={{ ...secondaryBtn, padding: '0.25rem 0.4rem' }}><ArrowDown size={14} /></button>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{f.label}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{f.name}</div>
                                    </td>
                                    <td style={tdStyle}>
                                        {typeLabel(f.type)}
                                        {f.options?.length > 0 && <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{f.options.join(', ')}</div>}
                                    </td>
                                    <td style={tdStyle}>{f.is_required ? <span style={{ ...badgeStyle, backgroundColor: '#fee2e2', color: '#dc2626' }}>Required</span> : 'Optional'}</td>
                                    <td style={tdStyle}>{f.width === 'full' ? 'Full' : 'Half'}</td>
                                    <td style={tdStyle}>{f.show_if_field ? <span style={{ fontSize: '0.85rem' }}>{fields.find(x => x.name === f.show_if_field)?.label || f.show_if_field} = <b>{f.show_if_value}</b></span> : <span style={{ color: '#94a3b8' }}>Always</span>}</td>
                                    <td style={tdStyle}>
                                        {editable && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button style={editBtn} onClick={() => openEdit(f)}><Edit2 size={14} /> Edit</button>
                                                <button style={deleteBtn} onClick={() => remove(f)}><Trash2 size={14} /></button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {form && (
                <Modal title={form.id ? 'Edit Field' : 'Add Field'} onClose={() => setForm(null)} width="640px">
                    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={grid2}>
                            <div>
                                <label style={labelStyle}>Label</label>
                                <input style={inputStyle} required placeholder="e.g. Full Name" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} />
                            </div>
                            <div>
                                <label style={labelStyle}>Field Type</label>
                                <select style={inputStyle} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                                    {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </select>
                            </div>
                        </div>

                        {OPTION_TYPES.includes(form.type) && (
                            <div>
                                <label style={labelStyle}>Options <span style={hint}>(one per line)</span></label>
                                <textarea style={{ ...inputStyle, minHeight: '100px' }} required placeholder={'Company\nIndividual'} value={optionsText} onChange={e => setOptionsText(e.target.value)} />
                            </div>
                        )}

                        {!['radio', 'checkbox'].includes(form.type) && (
                            <div>
                                <label style={labelStyle}>Placeholder</label>
                                <input style={inputStyle} placeholder="e.g. Enter your full name" value={form.placeholder} onChange={e => setForm({ ...form, placeholder: e.target.value })} />
                            </div>
                        )}

                        <div style={grid2}>
                            <div>
                                <label style={labelStyle}>Width</label>
                                <select style={inputStyle} value={form.width} onChange={e => setForm({ ...form, width: e.target.value })}>
                                    <option value="half">Half (2 fields in a row)</option>
                                    <option value="full">Full row</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Field Key <span style={hint}>(auto from label)</span></label>
                                <input style={inputStyle} placeholder="full_name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                            </div>
                        </div>

                        {LENGTH_TYPES.includes(form.type) && (
                            <div style={grid2}>
                                <div>
                                    <label style={labelStyle}>Min Length</label>
                                    <input style={inputStyle} type="number" min="0" value={form.min_length} onChange={e => setForm({ ...form, min_length: e.target.value })} />
                                </div>
                                <div>
                                    <label style={labelStyle}>Max Length</label>
                                    <input style={inputStyle} type="number" min="1" value={form.max_length} onChange={e => setForm({ ...form, max_length: e.target.value })} />
                                </div>
                            </div>
                        )}

                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', cursor: 'pointer', fontWeight: 600 }}>
                            <input type="checkbox" checked={form.is_required} onChange={e => setForm({ ...form, is_required: e.target.checked })} />
                            Required field
                        </label>

                        {columnsChosen ? (
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4A5568', cursor: 'pointer', fontWeight: 600 }}>
                                <input type="checkbox" checked={!!form.show_in_table} onChange={e => setForm({ ...form, show_in_table: e.target.checked })} />
                                Show this field as a column in the data table
                            </label>
                        ) : (
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>You will be asked which fields to show in the data table when you first open the Data tab.</p>
                        )}

                        <div style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '1rem' }}>
                            <label style={labelStyle}>Show this field only when <span style={hint}>(optional)</span></label>
                            <div style={grid2}>
                                <select style={inputStyle} value={form.show_if_field} onChange={e => setForm({ ...form, show_if_field: e.target.value, show_if_value: '' })}>
                                    <option value="">Always show</option>
                                    {conditionFields.map(f => <option key={f.id} value={f.name}>{f.label}</option>)}
                                </select>
                                {form.show_if_field && (
                                    <select style={inputStyle} required value={form.show_if_value} onChange={e => setForm({ ...form, show_if_value: e.target.value })}>
                                        <option value="" disabled>is equal to...</option>
                                        {(conditionSource?.options || []).map(o => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                )}
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={secondaryBtn} onClick={() => setForm(null)}>Cancel</button>
                            <button type="submit" style={primaryBtn} disabled={saving}>{saving ? 'Saving...' : 'Save Field'}</button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
};

/* ---------------- Admins tab ---------------- */
const AdminsTab = ({ organization }) => {
    const [users, setUsers] = useState(null);
    const [selected, setSelected] = useState([]);
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);
    const base = `/api/organizations/${organization.id}/users`;

    useEffect(() => {
        axios.get(base)
            .then(res => {
                setUsers(res.data.data);
                setSelected(res.data.data.filter(u => u.connected).map(u => u.id));
            })
            .catch(err => alert(errorMessage(err, 'Failed to load admins.')));
    }, [base]);

    const toggle = (id) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

    const save = async () => {
        setSaving(true);
        try {
            await axios.put(base, { user_ids: selected });
            const res = await axios.get(base);
            setUsers(res.data.data);
            setSelected(res.data.data.filter(u => u.connected).map(u => u.id));
            alert('Admins updated.');
        } catch (err) {
            alert(errorMessage(err, 'Failed to update admins.'));
        } finally {
            setSaving(false);
        }
    };

    if (!users) return <p style={{ color: '#64748b' }}>Loading...</p>;

    const term = search.toLowerCase();
    const list = users.filter(u => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));
    const dirty = JSON.stringify([...selected].sort()) !== JSON.stringify(users.filter(u => u.connected).map(u => u.id).sort());

    return (
        <>
            <div style={{ ...cardBox, marginBottom: '1rem', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '1rem 1.25rem' }}>
                <p style={{ margin: 0, color: '#1e3a8a' }}>
                    Connected admins can see this organization on their dashboard, with all its data, filters and export.
                    What else they can do (edit form, delete entries) depends on their <b>User Type</b> permissions.
                    Super Admins always see every organization.
                </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <input type="text" placeholder="Search users" value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, maxWidth: '320px' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ color: '#64748b' }}>Connected: <b style={{ color: '#0f172a' }}>{selected.length}</b></span>
                    <button style={primaryBtn} disabled={saving || !dirty} onClick={save}>{saving ? 'Saving...' : 'Save Admins'}</button>
                </div>
            </div>

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={{ ...thStyle, width: '60px' }}>Connect</th>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>User Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.length === 0 ? (
                                <tr><td colSpan={4} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>No users found. Create users from the Users page.</td></tr>
                            ) : list.map(u => (
                                <tr key={u.id} className="tanstack-table-row" onClick={() => !u.is_super_admin && toggle(u.id)} style={{ cursor: u.is_super_admin ? 'default' : 'pointer' }}>
                                    <td style={tdStyle}>
                                        <input type="checkbox" disabled={u.is_super_admin} checked={u.is_super_admin || selected.includes(u.id)} onChange={() => toggle(u.id)} onClick={e => e.stopPropagation()} />
                                    </td>
                                    <td style={{ ...tdStyle, fontWeight: 600, color: '#0f172a' }}>{u.name}</td>
                                    <td style={tdStyle}>{u.email}</td>
                                    <td style={tdStyle}>
                                        {u.is_super_admin
                                            ? <span style={{ ...badgeStyle, backgroundColor: '#fef3c7', color: '#b45309' }}>Super Admin (sees all)</span>
                                            : (u.roles.length ? u.roles.map(r => <span key={r} style={badgeStyle}>{r}</span>) : <span style={{ color: '#94a3b8' }}>No type</span>)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

/* ---------------- Preview tab ---------------- */
const PreviewTab = ({ organization, fields, onSaved, onFields }) => (
    <div style={{ ...cardStyle, background: '#f4f7f6', overflow: 'visible' }}>
        <FormDesigner organization={organization} fields={fields} onSaved={onSaved} onFields={onFields} canDesign={can('organizations.edit')} />
    </div>
);

/* ---------------- Page ---------------- */
const OrganizationDetail = () => {
    const { id } = useParams();
    const [organization, setOrganization] = useState(null);
    const [fields, setFields] = useState([]);
    const [tab, setTab] = useState('fields');
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get(`/api/organizations/${id}`)
            .then(res => { setOrganization(res.data.data); setFields(res.data.data.fields); })
            .catch(err => setError(errorMessage(err, 'Organization not found.')));
    }, [id]);

    if (error) return <p style={{ color: '#dc2626' }}>{error}</p>;
    if (!organization) return <p style={{ color: '#64748b' }}>Loading...</p>;

    const tabBtn = (key, label, Icon) => (
        <button
            onClick={() => setTab(key)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.6rem 1.1rem', border: 'none', borderBottom: tab === key ? '3px solid #0f172a' : '3px solid transparent', background: 'none', cursor: 'pointer', fontWeight: '600', color: tab === key ? '#0f172a' : '#64748b', fontSize: '0.95rem', whiteSpace: 'nowrap' }}
        >
            <Icon size={18} /> {label}
        </button>
    );

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <Link to="/organizations" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748b', textDecoration: 'none', marginBottom: '0.75rem' }}>
                <ArrowLeft size={16} /> All Organizations
            </Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div>
                    <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem', fontWeight: '700', letterSpacing: '-0.02em' }}>{organization.name}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '4px', color: '#64748b', fontSize: '0.9rem' }}>
                        {publicFormUrl(organization.slug)}
                        {!organization.is_active && <span style={{ ...badgeStyle, backgroundColor: '#f1f5f9', color: '#64748b' }}>Inactive</span>}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button style={secondaryBtn} onClick={() => copyToClipboard(publicFormUrl(organization.slug))}><Copy size={14} /> Copy Link</button>
                    <a href={`/form/${organization.slug}`} target="_blank" rel="noreferrer" style={{ ...primaryBtn, textDecoration: 'none' }}><ExternalLink size={16} /> Open Form</a>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '0.25rem', borderBottom: '1px solid #E2E8F0', marginBottom: '1.5rem', overflowX: 'auto' }}>
                {tabBtn('fields', 'Form Fields', ListChecks)}
                {tabBtn('settings', 'Settings', Settings)}
                {tabBtn('submissions', 'Data', Table2)}
                {tabBtn('preview', 'Preview', Eye)}
                {can('users.edit') && tabBtn('admins', 'Admins', UserCheck)}
                {getAuthUser()?.is_super_admin && tabBtn('dashboard', 'Admin Dashboard', LayoutDashboard)}
            </div>

            {tab === 'fields' && <FieldsTab organization={organization} fields={fields} setFields={setFields} onReload={(org) => { setOrganization(org); setFields(org.fields); }} />}
            {tab === 'settings' && <SettingsTab organization={organization} onSaved={(org) => { setOrganization(org); setFields(org.fields); }} />}
            {tab === 'submissions' && (
                <SubmissionsBrowser
                    organization={organization}
                    fields={fields}
                    onColumnsSaved={(columns) => setOrganization(o => ({ ...o, table_columns: columns }))}
                />
            )}
            {tab === 'preview' && <PreviewTab organization={organization} fields={fields} onSaved={setOrganization} onFields={setFields} />}
            {tab === 'admins' && <AdminsTab organization={organization} />}
            {tab === 'dashboard' && <DashboardBuilder organization={organization} />}
        </div>
    );
};

export default OrganizationDetail;
