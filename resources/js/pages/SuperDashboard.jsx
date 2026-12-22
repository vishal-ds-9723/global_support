import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Layers, FileText, Building2, Activity, LayoutDashboard, ExternalLink, Users, Clock, TrendingUp, ArrowRightLeft } from 'lucide-react';
import OrganizationFolders from '../components/OrganizationFolders';
import OrgDashboardView from '../components/OrgDashboardView';
import { getAuthUser, can } from '../auth';

const COLORS = ['#4f46e5', '#059669', '#f59e0b', '#ec4899', '#06b6d4', '#94a3b8'];
const RANGES = [
    { value: 'hours', label: 'Past 48 Hours' },
    { value: 'days', label: 'Last 7 Days' },
    { value: 'weeks', label: 'Last 4 Weeks' },
];

const card = { background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.03)' };
import { formatIndianDate as formatDate } from '../helpers';

const Kpi = ({ label, value, color, sub, icon, onClick, className = '' }) => (
    <div
        onClick={onClick}
        className={className}
        style={{
            ...card,
            padding: 'clamp(0.85rem, 2vw, 1.25rem)',
            cursor: onClick ? 'pointer' : 'default',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minWidth: 0,
            transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative'
        }}
    >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.4rem' }}>
            <div style={{ color: '#64748b', fontSize: '0.74rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {label}
            </div>
            {icon && (
                <div style={{ width: 28, height: 28, borderRadius: '8px', background: `${color || '#4f46e5'}14`, color: color || '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {icon}
                </div>
            )}
        </div>
        <div>
            <div style={{ fontSize: 'clamp(1.4rem, 4vw, 1.95rem)', fontWeight: 700, color: color || '#0f172a', fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 }}>
                {value ?? '-'}
            </div>
            {sub && <div style={{ color: '#64748b', fontSize: '0.7rem', marginTop: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>}
        </div>
    </div>
);

/* ---------------- Overview: sab sources milake ---------------- */
const Overview = ({ onOpenSource }) => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [range, setRange] = useState('days');

    useEffect(() => {
        let alive = true;
        const load = () => axios.get('/api/dashboard/overview').then(res => alive && setData(res.data.data)).catch(() => { });
        load();
        const interval = setInterval(load, 15000);
        return () => { alive = false; clearInterval(interval); };
    }, []);

    if (!data) return (
        <div style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748b' }}>
            <div className="w-8 h-8 border-3 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
            Loading dashboard data...
        </div>
    );

    const { stats, sources, series, timeline, recent } = data;
    const colorOf = (key) => COLORS[Math.max(0, series.findIndex(s => s.key === key)) % COLORS.length];
    const withEntries = sources.filter(s => s.total > 0);
    const orgSources = sources.filter(s => s.key !== 'main');
    const topSource = [...sources].sort((a, b) => b.total - a.total)[0];

    return (
        <>
            <div className="sd-kpi-grid">
                <Kpi label="Total Entries" value={stats.total} color="#0f172a" sub="All forms" icon={<Users size={15} />} onClick={() => navigate('/participants?source=all')} />
                <Kpi label="Today" value={stats.today} color="#f59e0b" sub={`${sources.filter(s => s.today > 0).length} active forms`} icon={<Clock size={15} />} />
                <Kpi label="This Week" value={stats.this_week} color="#2563eb" icon={<TrendingUp size={15} />} />
                <Kpi label="This Month" value={stats.this_month} color="#059669" icon={<Activity size={15} />} />
                <Kpi className="sd-kpi-span-full" label="Active Forms" value={stats.active_forms} color="#8b5cf6" sub={`Main + ${orgSources.length} organizations`} icon={<Building2 size={15} />} onClick={() => navigate('/organizations')} />
            </div>

            <div className="sd-grid" style={{ marginBottom: '1.25rem' }}>
                {/* Timeline, har source alag rang */}
                <div className="sd-wide" style={{ ...card, padding: 'clamp(1rem, 2.5vw, 1.5rem)', minWidth: 0, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a' }}>Registrations by form</h2>
                            <p style={{ margin: '3px 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>Each color represents a form</p>
                        </div>
                        <select value={range} onChange={e => setRange(e.target.value)} style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, color: '#334155', fontSize: '0.82rem', cursor: 'pointer' }}>
                            {RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                    </div>
                    <div style={{ width: '100%', height: 'clamp(240px, 36vw, 320px)' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={timeline[range]} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} minTickGap={35} axisLine={false} tickLine={false} tickFormatter={(v) => (range === 'hours' ? v.split(' ')[1] : v)} />
                                <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '6px' }} />
                                {series.map((s, i) => (
                                    <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stackId="1" stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.35} strokeWidth={2} />
                                ))}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Source share */}
                <div style={{ ...card, padding: 'clamp(1rem, 2.5vw, 1.5rem)', minWidth: 0, overflow: 'hidden' }}>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a' }}>Share by form</h2>
                    <p style={{ margin: '3px 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                        {topSource?.total ? <>Most entries: <b style={{ color: '#334155' }}>{topSource.name}</b></> : 'No entries yet'}
                    </p>
                    {withEntries.length === 0 ? (
                        <p style={{ color: '#94a3b8', textAlign: 'center', padding: '4rem 0' }}>No data yet.</p>
                    ) : (
                        <div style={{ width: '100%', height: 'clamp(230px, 32vw, 300px)' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={withEntries} dataKey="total" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={3}>
                                        {withEntries.map(s => <Cell key={s.key} fill={series.some(x => x.key === s.key) ? colorOf(s.key) : COLORS[5]} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                    <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            <div className="sd-grid" style={{ marginBottom: '1.75rem' }}>
                {/* Ranking */}
                <div style={{ ...card, padding: 'clamp(1rem, 2.5vw, 1.5rem)', minWidth: 0, overflow: 'hidden' }}>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a' }}>Forms ranking</h2>
                    <p style={{ margin: '3px 0 0.75rem', color: '#94a3b8', fontSize: '0.8rem' }}>Total entries per form · tap a bar to open</p>
                    <div style={{ width: '100%', height: Math.max(160, sources.length * 38) }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[...sources].sort((a, b) => b.total - a.total)} layout="vertical" margin={{ top: 0, right: 15, left: -10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#334155', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v.length > 12 ? v.slice(0, 11) + '…' : v} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="total" name="Entries" radius={[0, 6, 6, 0]} cursor="pointer" onClick={(d) => onOpenSource(d.key)}>
                                    {[...sources].sort((a, b) => b.total - a.total).map(s => <Cell key={s.key} fill={series.some(x => x.key === s.key) ? colorOf(s.key) : COLORS[5]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Latest entries */}
                {getAuthUser()?.is_super_admin && (
                    <div className="sd-wide" style={{ ...card, padding: 'clamp(1rem, 2.5vw, 1.5rem)', minWidth: 0, overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#0f172a' }}>Latest entries</h2>
                                <p style={{ margin: '2px 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>From all active forms</p>
                            </div>
                            <Link to="/participants?source=all" style={{ color: '#4f46e5', fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                View all <ExternalLink size={13} />
                            </Link>
                        </div>

                        <div className="sm:hidden text-right text-[11px] text-slate-400 mb-2 flex items-center justify-end gap-1">
                            <ArrowRightLeft size={11} /> Swipe table to view all
                        </div>

                        {recent.length === 0 ? (
                            <p style={{ color: '#94a3b8', textAlign: 'center', padding: '3rem 0' }}>No entries yet.</p>
                        ) : (
                            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                                <table style={{ width: '100%', minWidth: '480px', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                    <thead>
                                        <tr style={{ background: '#f8fafc' }}>
                                            {['Form', 'Name', 'Email', 'Phone', 'When'].map(h => (
                                                <th key={h} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', color: '#64748b', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap', fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent.map((r, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                <td style={{ padding: '0.6rem 0.75rem' }}>
                                                    <button type="button" onClick={() => onOpenSource(r.source)} style={{ border: 'none', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', background: `${series.some(x => x.key === r.source) ? colorOf(r.source) : COLORS[5]}18`, color: series.some(x => x.key === r.source) ? colorOf(r.source) : '#475569', whiteSpace: 'nowrap' }}>
                                                        {r.source_name}
                                                    </button>
                                                </td>
                                                <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>{r.name || '-'}</td>
                                                <td style={{ padding: '0.6rem 0.75rem', color: '#334155' }}>{r.email || '-'}</td>
                                                <td style={{ padding: '0.6rem 0.75rem', color: '#334155', whiteSpace: 'nowrap' }}>{r.phone || '-'}</td>
                                                <td style={{ padding: '0.6rem 0.75rem', color: '#64748b', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>{formatDate(r.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <OrganizationFolders />
        </>
    );
};

/* ---------------- Ek organization: wahi dashboard jo uske admin dekhte hain ---------------- */
const OrganizationView = ({ orgId }) => {
    const [data, setData] = useState(null);

    useEffect(() => {
        let alive = true;
        setData(null);
        const load = () => axios.get(`/api/organizations/${orgId}/analytics`).then(res => alive && setData(res.data.data)).catch(() => { });
        load();
        const interval = setInterval(load, 15000);
        return () => { alive = false; clearInterval(interval); };
    }, [orgId]);

    if (!data) return <p style={{ color: '#64748b' }}>Loading...</p>;

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'flex-start', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <Link to={`/organizations/${orgId}`} style={linkBtn}><LayoutDashboard size={15} /> Edit dashboard layout</Link>
                <Link to={`/participants?source=org-${orgId}`} style={linkBtn}><ExternalLink size={15} /> Open data</Link>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
                This is exactly what the admins connected to this organization see. Change it from Organization → Admin Dashboard.
            </div>
            <OrgDashboardView config={data.config} data={data} />
        </>
    );
};

const linkBtn = { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.45rem 0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#fff', color: '#334155', fontWeight: 600, fontSize: '0.82rem', textDecoration: 'none' };

/* ---------------- Page ---------------- */
const SuperDashboard = ({ mainView }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [organizations, setOrganizations] = useState([]);

    useEffect(() => {
        axios.get('/api/organizations-summary').then(res => setOrganizations(res.data.data)).catch(() => { });
    }, []);

    let view = searchParams.get('view');
    const hasOverview = can('dashboard.overview.view', getAuthUser());
    const hasMain = can('participants.main.view', getAuthUser());

    let defaultView = organizations.length > 0
        ? `org-${[...organizations].sort((a, b) => b.id - a.id)[0].id}`
        : (hasOverview ? 'overview' : (hasMain ? 'main' : null));

    if (!view) {
        view = defaultView;
    }

    if (view === 'overview' && !hasOverview) view = defaultView;
    if (view === 'main' && !hasMain) view = defaultView;
    if (view?.startsWith('org-') && organizations.length && !organizations.some(o => `org-${o.id}` === view)) {
        view = defaultView;
    }

    const select = (v) => setSearchParams({ view: v });

    const chip = (key, label, icon, count) => (
        <button
            key={key}
            type="button"
            onClick={() => select(key)}
            style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.45rem 0.85rem', borderRadius: '999px', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                fontWeight: 500, fontSize: '0.82rem', border: view === key ? '1px solid #0f172a' : '1px solid #e2e8f0',
                background: view === key ? '#0f172a' : '#fff', color: view === key ? '#fff' : '#334155',
                transition: 'all 0.15s ease'
            }}
        >
            {icon} {label}
            {count !== undefined && <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '999px', background: view === key ? 'rgba(255,255,255,0.2)' : '#f1f5f9' }}>{count}</span>}
        </button>
    );

    const title = view === 'overview' ? 'All forms overview' : view === 'main' ? 'Main registration form' : organizations.find(o => `org-${o.id}` === view)?.name;

    return (
        <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', minHeight: 'calc(100vh - 70px)', padding: 'clamp(0.75rem, 2vw, 2rem)', borderRadius: '12px' }}>
            <style>{`
                .sd-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }
                .sd-grid .sd-wide { grid-column: span 2; }
                @media (max-width: 1024px) {
                    .sd-grid { grid-template-columns: minmax(0, 1fr); }
                    .sd-grid .sd-wide { grid-column: auto; }
                }
                @media (max-width: 640px) {
                    .sd-grid { gap: 1rem; }
                }
                .sd-kpi-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 0.75rem;
                    margin-bottom: 1.25rem;
                }
                @media (min-width: 640px) {
                    .sd-kpi-grid {
                        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                        gap: 1.25rem;
                        margin-bottom: 1.75rem;
                    }
                }
                @media (max-width: 639px) {
                    .sd-kpi-span-full { grid-column: 1 / -1; }
                }
                .sd-chip-bar {
                    display: flex;
                    gap: 0.5rem;
                    overflow-x: auto;
                    padding-bottom: 0.5rem;
                    margin-bottom: 1.25rem;
                    -webkit-overflow-scrolling: touch;
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .sd-chip-bar::-webkit-scrollbar {
                    display: none;
                }
                @keyframes pulseGlow {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
                }
                .live-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #10b981;
                    display: inline-block;
                    animation: pulseGlow 2s infinite ease-in-out;
                }
            `}</style>

            <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                            <span className="live-dot" />
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#059669' }}>Live · updates every 15s</span>
                        </div>
                        <h1 style={{ margin: 0, fontSize: 'clamp(1.4rem, 3vw, 1.85rem)', fontWeight: 600, color: '#0f172a', letterSpacing: '-0.02em', textTransform: 'capitalize' }}>Overview</h1>
                        <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '0.85rem' }}>{title}</p>
                    </div>
                    <div style={{ ...card, padding: '0.55rem 0.95rem', display: 'flex', alignItems: 'center', gap: '0.65rem', alignSelf: 'flex-start' }}>
                        <Activity size={18} color="#4f46e5" />
                        <div>
                            <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>Forms</div>
                            <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.85rem' }}>1 main + {organizations.length} orgs</div>
                        </div>
                    </div>
                </div>

                {/* Kiska data dekhna hai */}
                <div className="sd-chip-bar">
                    {hasOverview && chip('overview', 'Overview', <Layers size={14} />)}
                    {can('participants.main.view', getAuthUser()) && chip('main', 'via 24 september 2026', <FileText size={14} />)}
                    {organizations.map(o => chip(`org-${o.id}`, o.name, <Building2 size={14} />, o.submissions_count))}
                </div>

                {view === 'overview' && <Overview onOpenSource={select} />}
                {view === 'main' && mainView}
                {view?.startsWith('org-') && <OrganizationView key={view} orgId={Number(view.slice(4))} />}
            </div>
        </div>
    );
};

export default SuperDashboard;
