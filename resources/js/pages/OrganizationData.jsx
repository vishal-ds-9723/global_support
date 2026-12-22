import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Eye, Edit2, Trash2, Download, Columns3, Settings, ExternalLink, ArrowUp, ArrowDown } from 'lucide-react';
import { cardStyle, thStyle, tdStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, deleteBtn, errorMessage, Modal } from '../components/ui';
import { can } from '../auth';

const OPTION_TYPES = ['select', 'radio', 'checkbox'];
const DEFAULT_COLUMN_COUNT = 5;

import { formatIndianDate as formatDate } from '../helpers';

const formatValue = (value) => (Array.isArray(value) ? value.join(', ') : (value ?? ''));

const StatCard = ({ label, value, color }) => (
    <div style={{ background: '#fff', padding: '1.25rem 1.5rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
        <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
        <div style={{ marginTop: '0.4rem', fontSize: '2rem', fontWeight: '700', color }}>{value ?? '-'}</div>
    </div>
);

/* Table me kaunse columns dikhane hain, ye user se poochta hai */
const ColumnChooser = ({ fields, selected, firstTime, onClose, onSave }) => {
    const [chosen, setChosen] = useState(selected);
    const [saving, setSaving] = useState(false);

    const toggle = (name) => setChosen(c => (c.includes(name) ? c.filter(x => x !== name) : [...c, name]));
    const move = (index, dir) => {
        const next = [...chosen];
        const target = index + dir;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        setChosen(next);
    };
    const labelOf = (name) => fields.find(f => f.name === name)?.label || name;

    const save = async () => {
        setSaving(true);
        try {
            await onSave(chosen);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal title="Choose table columns" onClose={onClose} width="600px">
            {firstTime && (
                <p style={{ marginTop: 0, color: '#475569', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                    Which fields do you want to see in the data table? You can change this later from the <b>Columns</b> button.
                </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                <div>
                    <label style={labelStyle}>All fields</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {fields.map(f => (
                            <label key={f.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155', cursor: 'pointer' }}>
                                <input type="checkbox" checked={chosen.includes(f.name)} onChange={() => toggle(f.name)} />
                                {f.label}
                            </label>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                        <button type="button" style={{ ...secondaryBtn, padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} onClick={() => setChosen(fields.map(f => f.name))}>Select all</button>
                        <button type="button" style={{ ...secondaryBtn, padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} onClick={() => setChosen([])}>Clear</button>
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Column order</label>
                    {chosen.length === 0 ? (
                        <p style={{ color: '#94a3b8', margin: 0 }}>No columns selected.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            {chosen.map((name, i) => (
                                <div key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.3rem 0.5rem' }}>
                                    <span style={{ color: '#334155', fontSize: '0.9rem' }}>{i + 1}. {labelOf(name)}</span>
                                    <span style={{ display: 'flex', gap: '2px' }}>
                                        <button type="button" disabled={i === 0} onClick={() => move(i, -1)} style={{ ...secondaryBtn, padding: '0.15rem 0.3rem' }}><ArrowUp size={13} /></button>
                                        <button type="button" disabled={i === chosen.length - 1} onClick={() => move(i, 1)} style={{ ...secondaryBtn, padding: '0.15rem 0.3rem' }}><ArrowDown size={13} /></button>
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" style={secondaryBtn} onClick={onClose}>Cancel</button>
                <button type="button" style={primaryBtn} disabled={saving} onClick={save}>{saving ? 'Saving...' : 'Save Columns'}</button>
            </div>
        </Modal>
    );
};

/**
 * Organization ki entries: stats, filters, chosen columns wali table, view/delete aur CSV export.
 */
export const SubmissionsBrowser = ({ organization, fields, onColumnsSaved }) => {
    const [rows, setRows] = useState([]);
    const [stats, setStats] = useState(null);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [search, setSearch] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [filters, setFilters] = useState({});
    const [sortBy, setSortBy] = useState('newest');
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState(null);
    const [edit, setEdit] = useState(null);
    const [editData, setEditData] = useState({});
    const [saving, setSaving] = useState(false);
    const [chooser, setChooser] = useState(organization.table_columns === null && fields.length > 0 ? 'first' : null);
    const base = `/api/organizations/${organization.id}/submissions`;

    const filterFields = fields.filter(f => OPTION_TYPES.includes(f.type) && f.options?.length);
    const tableColumns = (organization.table_columns ?? fields.slice(0, DEFAULT_COLUMN_COUNT).map(f => f.name))
        .map(name => fields.find(f => f.name === name))
        .filter(Boolean);

    // Current fields + purane submissions me bache hue (deleted fields) keys
    const allColumns = (dataRows) => {
        const cols = fields.map(f => ({ key: f.name, label: f.label }));
        dataRows.forEach(r => Object.keys(r.data || {}).forEach(k => {
            if (!cols.some(c => c.key === k)) cols.push({ key: k, label: k });
        }));
        return cols;
    };

    const params = useCallback((extra = {}) => ({
        search: search || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        sort: sortBy || undefined,
        filters: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
        ...extra,
    }), [search, dateFrom, dateTo, filters, sortBy]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(base, { params: params({ page, per_page: perPage }) });
            const p = res.data.data;
            setRows(p.data);
            setStats(res.data.stats);
            setMeta({ current_page: p.current_page, last_page: p.last_page, total: p.total });
        } catch (err) {
            alert(errorMessage(err, 'Failed to load data.'));
        } finally {
            setLoading(false);
        }
    }, [base, params, page, perPage]);

    useEffect(() => {
        const t = setTimeout(load, 350);
        return () => clearTimeout(t);
    }, [load]);

    useEffect(() => { setPage(1); }, [search, dateFrom, dateTo, filters, sortBy, perPage]);

    const clearFilters = () => {
        setSearch('');
        setDateFrom('');
        setDateTo('');
        setFilters({});
    };

    const remove = async (row) => {
        if (!window.confirm('Delete this entry?')) return;
        try {
            await axios.delete(`${base}/${row.id}`);
            load();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete entry.'));
        }
    };

    const submitEdit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axios.put(`${base}/${edit.id}`, { data: editData });
            setEdit(null);
            load();
        } catch (err) {
            alert(errorMessage(err, 'Failed to update entry.'));
        } finally {
            setSaving(false);
        }
    };

    const saveColumns = async (columns) => {
        try {
            const res = await axios.put(`/api/organizations/${organization.id}/table-columns`, { columns });
            onColumnsSaved(res.data.data);
            setChooser(null);
        } catch (err) {
            alert(errorMessage(err, 'Failed to save columns.'));
        }
    };

    const exportCsv = async (onlyTableColumns) => {
        try {
            const res = await axios.get(base, { params: params({ per_page: 100000 }) });
            const all = res.data.data.data;
            if (!all.length) return alert('No data to export for the current filters.');

            const cols = onlyTableColumns ? tableColumns.map(f => ({ key: f.name, label: f.label })) : allColumns(all);
            const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const lines = [['S.No.', ...cols.map(c => c.label), 'Submitted At'].map(esc).join(',')];
            all.forEach((r, i) => lines.push([i + 1, ...cols.map(c => formatValue(r.data?.[c.key])), formatDate(r.created_at)].map(esc).join(',')));

            const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `${organization.slug}_data_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
        } catch (err) {
            alert(errorMessage(err, 'Failed to export.'));
        }
    };

    const hasFilters = search || dateFrom || dateTo || Object.values(filters).some(Boolean);
    const colSpan = tableColumns.length + 3;

    return (
        <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <StatCard label="Total Entries" value={stats?.total} color="#0f172a" />
                <StatCard label="Today" value={stats?.today} color="#10b981" />
                <StatCard label="This Week" value={stats?.this_week} color="#3b82f6" />
                <StatCard label="This Month" value={stats?.this_month} color="#8b5cf6" />
            </div>

            {/* Filters */}
            <div style={{ ...cardStyle, overflow: 'visible', padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: '1 1 220px' }}>
                    <label style={labelStyle}>Search</label>
                    <input style={inputStyle} placeholder="Search any value" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                {filterFields.map(f => (
                    <div key={f.name} style={{ flex: '1 1 160px' }}>
                        <label style={labelStyle}>{f.label}</label>
                        <select style={inputStyle} value={filters[f.name] || ''} onChange={e => setFilters({ ...filters, [f.name]: e.target.value })}>
                            <option value="">All</option>
                            {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                ))}
                <div style={{ flex: '1 1 150px' }}>
                    <label style={labelStyle}>From Date</label>
                    <input type="date" style={inputStyle} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                </div>
                <div style={{ flex: '1 1 150px' }}>
                    <label style={labelStyle}>To Date</label>
                    <input type="date" style={inputStyle} value={dateTo} onChange={e => setDateTo(e.target.value)} />
                </div>
                <div style={{ flex: '1 1 160px' }}>
                    <label style={labelStyle}>Sort By</label>
                    <select style={inputStyle} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="az">A-Z</option>
                        <option value="za">Z-A</option>
                        <option value="id_asc">ID (1-9)</option>
                        <option value="id_desc">ID (9-1)</option>
                    </select>
                </div>
                <button style={secondaryBtn} onClick={clearFilters} disabled={!hasFilters}>Clear Filters</button>
            </div>

            {/* Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span style={{ color: '#64748b' }}>
                    {hasFilters ? 'Filtered results' : 'Showing'}: <b style={{ color: '#0f172a' }}>{meta.total}</b>
                </span>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button style={{ ...secondaryBtn, display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => setChooser('edit')}><Columns3 size={16} /> Columns</button>
                    <button style={{ ...secondaryBtn, display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => exportCsv(true)}><Download size={16} /> Export (table columns)</button>
                    <button style={primaryBtn} onClick={() => exportCsv(false)}><Download size={16} /> Export (all fields)</button>
                </div>
            </div>

            {/* Table */}
            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>#</th>
                                <th style={{ ...thStyle, width: '100%' }}>Participant Details</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={3} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>Loading...</td></tr>
                            ) : rows.length === 0 ? (
                                <tr><td colSpan={3} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>{hasFilters ? 'No entries match these filters.' : 'No entries yet.'}</td></tr>
                            ) : rows.map((r, i) => (
                                <tr key={r.id} className="tanstack-table-row" style={{ borderBottom: '1px solid #E2E8F0' }}>
                                    <td style={{ ...tdStyle, color: '#94a3b8', verticalAlign: 'top' }}>{(meta.current_page - 1) * perPage + i + 1}</td>
                                    <td style={{ padding: '1rem 1.5rem', color: '#4A5568' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%', padding: '0.25rem 0' }}>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                                                {allColumns([r]).filter(c => r.data && c.key in r.data).map(c => (
                                                    <div key={c.key}>
                                                        <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>{c.label}</span><br/>
                                                        <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>{formatValue(r.data[c.key]) || '-'}</span>
                                                    </div>
                                                ))}
                                                <div>
                                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Registered On</span><br/>
                                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>{formatDate(r.created_at)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ ...tdStyle, verticalAlign: 'top' }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                                            <button 
                                                onClick={() => setView(r)}
                                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.5rem 1rem', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#e2e8f0'; e.currentTarget.style.color = '#0f172a'; }}
                                                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
                                            >
                                                <Eye size={16} /> View
                                            </button>
                                            {can('organizations.edit') && (
                                                <button 
                                                    onClick={() => { setEdit(r); setEditData(r.data || {}); }}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.5rem 1rem', backgroundColor: '#e0e7ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#c7d2fe'; e.currentTarget.style.color = '#4338ca'; }}
                                                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#e0e7ff'; e.currentTarget.style.color = '#4f46e5'; }}
                                                >
                                                    <Edit2 size={16} /> Edit
                                                </button>
                                            )}
                                            {can('organizations.delete') && (
                                                <button 
                                                    onClick={() => remove(r)}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.5rem 1rem', backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#fecaca'; e.currentTarget.style.color = '#b91c1c'; }}
                                                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; }}
                                                >
                                                    <Trash2 size={16} /> Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', padding: '1rem 1.5rem', borderTop: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button style={secondaryBtn} disabled={meta.current_page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
                        <button style={secondaryBtn} disabled={meta.current_page >= meta.last_page} onClick={() => setPage(p => p + 1)}>Next</button>
                    </div>
                    <span style={{ color: '#64748b' }}>Page {meta.current_page} of {meta.last_page}</span>
                    <select style={{ ...inputStyle, width: 'auto' }} value={perPage} onChange={e => setPerPage(Number(e.target.value))}>
                        {[10, 25, 50, 100].map(n => <option key={n} value={n}>Show {n}</option>)}
                    </select>
                </div>
            </div>

            {view && (
                <Modal title={`Entry #${view.id}`} onClose={() => setView(null)}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        {allColumns([view]).filter(c => view.data && c.key in view.data).map(c => (
                            <div key={c.key}>
                                <div style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>{c.label}</div>
                                <div style={{ color: '#0f172a', whiteSpace: 'pre-wrap' }}>{formatValue(view.data[c.key]) || '-'}</div>
                            </div>
                        ))}
                        <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Submitted on {formatDate(view.created_at)}</div>
                    </div>
                </Modal>
            )}

            {edit && (
                <Modal title={`Edit Entry #${edit.id}`} onClose={() => setEdit(null)}>
                    <form onSubmit={submitEdit}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '10px' }}>
                            {fields.map(f => (
                                <div key={f.name}>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>{f.label}</label>
                                    {f.type === 'textarea' ? (
                                        <textarea
                                            value={editData[f.name] || ''}
                                            onChange={e => setEditData({ ...editData, [f.name]: e.target.value })}
                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box', minHeight: '80px' }}
                                        />
                                    ) : f.type === 'select' ? (
                                        <select
                                            value={editData[f.name] || ''}
                                            onChange={e => setEditData({ ...editData, [f.name]: e.target.value })}
                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                                        >
                                            <option value="">Select...</option>
                                            {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                                        </select>
                                    ) : f.type === 'radio' ? (
                                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                            {f.options?.map(o => (
                                                <label key={o} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <input 
                                                        type="radio" 
                                                        name={f.name} 
                                                        value={o} 
                                                        checked={editData[f.name] === o} 
                                                        onChange={e => setEditData({ ...editData, [f.name]: e.target.value })} 
                                                    /> {o}
                                                </label>
                                            ))}
                                        </div>
                                    ) : f.type === 'checkbox' ? (
                                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                            {f.options?.map(o => (
                                                <label key={o} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <input 
                                                        type="checkbox" 
                                                        value={o} 
                                                        checked={(editData[f.name] || []).includes(o)} 
                                                        onChange={e => {
                                                            const arr = Array.isArray(editData[f.name]) ? [...editData[f.name]] : [];
                                                            if (e.target.checked) arr.push(o);
                                                            else {
                                                                const idx = arr.indexOf(o);
                                                                if (idx > -1) arr.splice(idx, 1);
                                                            }
                                                            setEditData({ ...editData, [f.name]: arr });
                                                        }} 
                                                    /> {o}
                                                </label>
                                            ))}
                                        </div>
                                    ) : (
                                        <input
                                            type={f.type || 'text'}
                                            value={editData[f.name] || ''}
                                            onChange={e => setEditData({ ...editData, [f.name]: e.target.value })}
                                            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #E2E8F0' }}>
                            <button type="button" onClick={() => setEdit(null)} style={{ padding: '0.5rem 1.5rem', backgroundColor: 'white', color: '#4A5568', border: '1px solid #CBD5E0', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                            <button type="submit" disabled={saving} style={{ padding: '0.5rem 1.5rem', backgroundColor: '#8CC63F', color: '#002B52', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {chooser && (
                <ColumnChooser
                    fields={fields}
                    selected={tableColumns.map(f => f.name)}
                    firstTime={chooser === 'first'}
                    onClose={() => setChooser(null)}
                    onSave={saveColumns}
                />
            )}
        </>
    );
};

/* ---------------- Page: /organizations/:id/data ---------------- */
const OrganizationData = () => {
    const { id } = useParams();
    const [organization, setOrganization] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        axios.get(`/api/organizations/${id}`)
            .then(res => setOrganization(res.data.data))
            .catch(err => setError(errorMessage(err, 'Organization not found.')));
    }, [id]);

    if (error) return <p style={{ color: '#dc2626' }}>{error}</p>;
    if (!organization) return <p style={{ color: '#64748b' }}>Loading...</p>;

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748b', textDecoration: 'none', marginBottom: '0.75rem' }}>
                <ArrowLeft size={16} /> Dashboard
            </Link>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <img src={organization.logo_url || '/logo/logos.png'} alt="" style={{ width: '52px', height: '52px', objectFit: 'contain', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#fff' }} />
                    <div>
                        <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.7rem', fontWeight: '700', letterSpacing: '-0.02em' }}>{organization.name}</h1>
                        <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Registration entries</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={`/organizations/${organization.id}`} style={{ ...secondaryBtn, display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}><Settings size={15} /> Manage Form</Link>
                    <a href={`/form/${organization.slug}`} target="_blank" rel="noreferrer" style={{ ...primaryBtn, textDecoration: 'none' }}><ExternalLink size={16} /> Open Form</a>
                </div>
            </div>

            <SubmissionsBrowser
                organization={organization}
                fields={organization.fields}
                onColumnsSaved={(columns) => setOrganization(o => ({ ...o, table_columns: columns }))}
            />
        </div>
    );
};

export default OrganizationData;
