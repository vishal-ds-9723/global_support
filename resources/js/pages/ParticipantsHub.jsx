import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FileText, Building2, Layers, Eye, Download, Settings, ExternalLink } from 'lucide-react';
import Participants from './Participants';
import { SubmissionsBrowser } from './OrganizationData';
import { cardStyle, thStyle, tdStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, editBtn, badgeStyle, errorMessage, Modal } from '../components/ui';
import { getAuthUser, getTenant, can } from '../auth';

const formatValue = (v) => (Array.isArray(v) ? v.join(', ') : (v ?? ''));
import { formatIndianDate as formatDate } from '../helpers';

// Har organization ko ek pehchaan ka rang (combined table me badge)
const ORG_COLORS = [
    ['#e0e7ff', '#4338ca'], ['#d1fae5', '#047857'], ['#fef3c7', '#b45309'], ['#fce7f3', '#be185d'],
    ['#e0f2fe', '#0369a1'], ['#ede9fe', '#6d28d9'], ['#fee2e2', '#b91c1c'], ['#ecfccb', '#4d7c0f'],
];
const orgColor = (id) => ORG_COLORS[id % ORG_COLORS.length];

/* ---------------- Source tab card ---------------- */
const SourceCard = ({ active, icon, title, count, today, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        style={{
            flex: '0 0 auto', minWidth: '170px', maxWidth: '240px', textAlign: 'left', cursor: 'pointer', padding: '0.85rem 1rem', borderRadius: '14px',
            border: active ? '2px solid #0f172a' : '1px solid #e2e8f0', background: active ? '#0f172a' : '#fff', color: active ? '#fff' : '#0f172a',
            boxShadow: active ? '0 10px 25px -10px rgba(15,23,42,0.5)' : '0 2px 6px -3px rgba(15,23,42,0.1)', transition: 'all 0.15s',
        }}
    >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden' }}>
            {icon}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={title}>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem', marginTop: '0.35rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>{count ?? '-'}</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>entries</span>
            {today > 0 && <span style={{ marginLeft: 'auto', fontSize: '0.7rem', fontWeight: 700, color: active ? '#86efac' : '#047857' }}>+{today} today</span>}
        </div>
    </button>
);

/* ---------------- Ek organization ka data ---------------- */
const OrganizationSource = ({ orgId }) => {
    const [organization, setOrganization] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        setOrganization(null);
        setError(null);
        axios.get(`/api/organizations/${orgId}`)
            .then(res => setOrganization(res.data.data))
            .catch(err => setError(errorMessage(err, 'Failed to load organization.')));
    }, [orgId]);

    if (error) return <p style={{ color: '#dc2626' }}>{error}</p>;
    if (!organization) return <p style={{ color: '#64748b' }}>Loading...</p>;

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img src={organization.logo_url || '/logo/logos.png'} alt="" style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#fff' }} />
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#0f172a' }}>{organization.name}</h2>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{organization.fields.length} form fields{!organization.is_active && ' · form inactive'}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {getAuthUser()?.is_super_admin && !getTenant() && (
                        <Link to={`/organizations/${organization.id}`} style={{ ...secondaryBtn, display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}><Settings size={15} /> Manage Form</Link>
                    )}
                    <a href={`/form/${organization.slug}`} target="_blank" rel="noreferrer" style={{ ...secondaryBtn, display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}><ExternalLink size={15} /> Open Form</a>
                </div>
            </div>

            <SubmissionsBrowser
                key={organization.id}
                organization={organization}
                fields={organization.fields}
                onColumnsSaved={(columns) => setOrganization(o => ({ ...o, table_columns: columns }))}
            />
        </>
    );
};

/* ---------------- Saare organizations ek table me ---------------- */
const AllOrganizationsSource = ({ onOpenOrganization }) => {
    const [rows, setRows] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [stats, setStats] = useState(null);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [search, setSearch] = useState('');
    const [orgFilter, setOrgFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState(null);

    const params = useCallback((extra = {}) => ({
        search: search || undefined,
        organization_id: orgFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        ...extra,
    }), [search, orgFilter, dateFrom, dateTo]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/organization-submissions', { params: params({ page, per_page: perPage }) });
            const p = res.data.data;
            setRows(p.data);
            setOrganizations(res.data.organizations);
            setStats(res.data.stats);
            setMeta({ current_page: p.current_page, last_page: p.last_page, total: p.total });
        } catch (err) {
            alert(errorMessage(err, 'Failed to load entries.'));
        } finally {
            setLoading(false);
        }
    }, [params, page, perPage]);

    useEffect(() => {
        const t = setTimeout(load, 350);
        return () => clearTimeout(t);
    }, [load]);

    useEffect(() => { setPage(1); }, [search, orgFilter, dateFrom, dateTo, perPage]);

    const orgOf = (id) => organizations.find(o => o.id === id);
    const hasFilters = search || orgFilter || dateFrom || dateTo;

    const exportCsv = async () => {
        try {
            const res = await axios.get('/api/organization-submissions', { params: params({ per_page: 100000 }) });
            const all = res.data.data.data;
            if (!all.length) return alert('No data to export for the current filters.');
            const orgs = res.data.organizations;
            const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const lines = [['S.No.', 'Organization', 'Name', 'Email', 'Phone', 'Submitted At'].map(esc).join(',')];
            all.forEach((r, i) => lines.push([i + 1, orgs.find(o => o.id === r.organization_id)?.name, r.name, r.email, r.phone, formatDate(r.created_at)].map(esc).join(',')));
            const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `all_organizations_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
        } catch (err) {
            alert(errorMessage(err, 'Failed to export.'));
        }
    };

    const stat = (label, value, color) => (
        <div style={{ background: '#fff', padding: '1.1rem 1.4rem', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <div style={{ color: '#64748b', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
            <div style={{ marginTop: '0.3rem', fontSize: '1.9rem', fontWeight: 700, color }}>{value ?? '-'}</div>
        </div>
    );

    return (
        <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {stat('Total Entries', stats?.total, '#0f172a')}
                {stat('Today', stats?.today, '#10b981')}
                {stat('This Week', stats?.this_week, '#3b82f6')}
                {stat('This Month', stats?.this_month, '#8b5cf6')}
            </div>

            <div style={{ ...cardStyle, overflow: 'visible', padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: '1 1 220px' }}>
                    <label style={labelStyle}>Search</label>
                    <input style={inputStyle} placeholder="Name, email, phone or any value" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{ flex: '1 1 180px' }}>
                    <label style={labelStyle}>Organization</label>
                    <select style={inputStyle} value={orgFilter} onChange={e => setOrgFilter(e.target.value)}>
                        <option value="">All organizations</option>
                        {organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                </div>
                <div style={{ flex: '1 1 150px' }}>
                    <label style={labelStyle}>From Date</label>
                    <input type="date" style={inputStyle} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                </div>
                <div style={{ flex: '1 1 150px' }}>
                    <label style={labelStyle}>To Date</label>
                    <input type="date" style={inputStyle} value={dateTo} onChange={e => setDateTo(e.target.value)} />
                </div>
                <button style={secondaryBtn} disabled={!hasFilters} onClick={() => { setSearch(''); setOrgFilter(''); setDateFrom(''); setDateTo(''); }}>Clear Filters</button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span style={{ color: '#64748b' }}>{hasFilters ? 'Filtered results' : 'Showing'}: <b style={{ color: '#0f172a' }}>{meta.total}</b></span>
                <button style={primaryBtn} onClick={exportCsv}><Download size={16} /> Export CSV</button>
            </div>

            <div style={cardStyle}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            <tr>
                                <th style={thStyle}>#</th>
                                <th style={thStyle}>Organization</th>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>Phone</th>
                                <th style={thStyle}>Submitted</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>Loading...</td></tr>
                            ) : rows.length === 0 ? (
                                <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: '3rem' }}>{hasFilters ? 'No entries match these filters.' : 'No entries yet.'}</td></tr>
                            ) : rows.map((r, i) => {
                                const org = orgOf(r.organization_id);
                                const [bg, fg] = orgColor(r.organization_id);
                                return (
                                    <tr key={r.id} className="tanstack-table-row">
                                        <td style={{ ...tdStyle, color: '#94a3b8' }}>{(meta.current_page - 1) * perPage + i + 1}</td>
                                        <td style={tdStyle}>
                                            <button type="button" onClick={() => onOpenOrganization(r.organization_id)} title="Open this organization's full data" style={{ ...badgeStyle, backgroundColor: bg, color: fg, border: 'none', cursor: 'pointer' }}>
                                                {org?.name || '—'}
                                            </button>
                                        </td>
                                        <td style={{ ...tdStyle, fontWeight: 600, color: '#0f172a' }}>{r.name || <span style={{ color: '#cbd5e1' }}>-</span>}</td>
                                        <td style={tdStyle}>{r.email || <span style={{ color: '#cbd5e1' }}>-</span>}</td>
                                        <td style={tdStyle}>{r.phone || <span style={{ color: '#cbd5e1' }}>-</span>}</td>
                                        <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{formatDate(r.created_at)}</td>
                                        <td style={tdStyle}><button style={editBtn} onClick={() => setView(r)}><Eye size={14} /> View</button></td>
                                    </tr>
                                );
                            })}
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

            {view && (() => {
                const org = orgOf(view.organization_id);
                const labels = Object.fromEntries((org?.fields || []).map(f => [f.name, f.label]));
                return (
                    <Modal title={`${org?.name || 'Entry'} · #${view.id}`} onClose={() => setView(null)}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                            {Object.entries(view.data || {}).map(([key, value]) => (
                                <div key={key}>
                                    <div style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{labels[key] || key}</div>
                                    <div style={{ color: '#0f172a', whiteSpace: 'pre-wrap' }}>{formatValue(value) || '-'}</div>
                                </div>
                            ))}
                            <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Submitted on {formatDate(view.created_at)}</div>
                            <button style={{ ...secondaryBtn, alignSelf: 'flex-start' }} onClick={() => { setView(null); onOpenOrganization(view.organization_id); }}>Open {org?.name} data →</button>
                        </div>
                    </Modal>
                );
            })()}
        </>
    );
};

/* ---------------- Page ---------------- */
const ParticipantsHub = () => {
    const authUser = getAuthUser();
    const canViewMain = can('participants.view', authUser);
    const showMain = can('participants.main.view', authUser) && !getTenant();
    const [searchParams, setSearchParams] = useSearchParams();
    const [organizations, setOrganizations] = useState(null);
    const [mainStats, setMainStats] = useState(null);

    useEffect(() => {
        axios.get('/api/organizations-summary').then(res => setOrganizations(res.data.data)).catch(() => setOrganizations([]));
        if (showMain) {
            axios.get('/api/dashboard/statistics').then(res => setMainStats(res.data.data)).catch(() => {});
        }
    }, []);

    if (organizations === null) return <p style={{ color: '#64748b' }}>Loading...</p>;

    const showAll = organizations.length > 1 && can('participants.view.all', authUser);
    
    let defaultSource = null;
    if (organizations.length > 0) {
        const latestOrg = [...organizations].sort((a, b) => b.id - a.id)[0];
        defaultSource = `org-${latestOrg.id}`;
    } else if (showMain) {
        defaultSource = 'main';
    }

    let source = searchParams.get('source');
    if (!source) source = defaultSource;

    // URL me aisa source ho jo is user ke liye nahi hai to default par
    const valid = source === 'main' ? showMain
        : source === 'all' ? showAll
        : organizations.some(o => `org-${o.id}` === source);
    if (!valid) source = defaultSource;

    const select = (value) => setSearchParams({ source: value });

    if (!source) {
        return <p style={{ color: '#64748b' }}>No organization is connected to your account yet. Please contact the Super Admin.</p>;
    }

    const totalOrgEntries = organizations.reduce((sum, o) => sum + o.submissions_count, 0);
    const todayOrgEntries = organizations.reduce((sum, o) => sum + o.today_count, 0);

    return (
        <div style={{ width: '100%', maxWidth: '100%', minWidth: 0, boxSizing: 'border-box', paddingBottom: '2rem' }}>
            <h1 style={{ margin: '0 0 1rem', color: '#0f172a', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Participants</h1>

            {/* Source tabs */}
            <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                {showMain && (
                    <SourceCard active={source === 'main'} icon={<FileText size={16} />} title="via 24 september 2026" count={mainStats?.total_participants} today={mainStats?.today_total} onClick={() => select('main')} />
                )}
                {showAll && (
                    <SourceCard active={source === 'all'} icon={<Layers size={16} />} title="All Organizations" count={totalOrgEntries} today={todayOrgEntries} onClick={() => select('all')} />
                )}
                {organizations.map(o => (
                    <SourceCard key={o.id} active={source === `org-${o.id}`} icon={<Building2 size={16} />} title={o.name} count={o.submissions_count} today={o.today_count} onClick={() => select(`org-${o.id}`)} />
                ))}
            </div>

            {source === 'main' && <Participants />}
            {source === 'all' && <AllOrganizationsSource onOpenOrganization={(id) => select(`org-${id}`)} />}
            {source.startsWith('org-') && <OrganizationSource key={source} orgId={Number(source.slice(4))} />}
        </div>
    );
};

export default ParticipantsHub;
