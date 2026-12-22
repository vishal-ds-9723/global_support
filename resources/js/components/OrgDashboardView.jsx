import React, { useState } from 'react';
import {
    AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
} from 'recharts';
import { formatIndianDate } from '../helpers';

export const PALETTE = ['#4f46e5', '#059669', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#84cc16', '#0f172a', '#f97316'];

export const METRICS = [
    { value: 'total', label: 'Total entries' },
    { value: 'today', label: 'Entries today' },
    { value: 'this_week', label: 'Entries this week' },
    { value: 'this_month', label: 'Entries this month' },
];

export const RANGES = [
    { value: 'hours', label: 'Past 48 Hours' },
    { value: 'days', label: 'Last 7 Days' },
    { value: 'weeks', label: 'Last 4 Weeks' },
];

const cardBase = { background: '#fff', borderRadius: '20px', border: '1px solid #f1f5f9', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.06)' };
const formatValue = (v) => (Array.isArray(v) ? v.join(', ') : (v ?? ''));

// Card ka number: total/today/... ya "option:field:value" (us field me wo value kitni baar aayi)
export const metricValue = (metric, data) => {
    if (!data) return null;
    if (metric.startsWith('option:')) {
        const [, field, ...rest] = metric.split(':');
        const option = rest.join(':');
        return data.distributions?.[field]?.find(d => d.name === option)?.value ?? 0;
    }
    return data.stats?.[metric] ?? 0;
};

const Empty = ({ text = 'No data yet.' }) => (
    <div style={{ height: '100%', minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>{text}</div>
);

const TimeChart = ({ chart, data, color, range }) => {
    const tick = { fill: '#64748b', fontSize: 11 };
    const common = [
        <CartesianGrid key="g" strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />,
        <XAxis key="x" dataKey="time" tick={tick} minTickGap={35} axisLine={false} tickLine={false} tickFormatter={(v) => (range === 'hours' ? v.split(' ')[1] : v)} />,
        <YAxis key="y" tick={tick} allowDecimals={false} axisLine={false} tickLine={false} />,
        <Tooltip key="t" contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />,
    ];
    const margin = { top: 10, right: 10, left: -25, bottom: 0 };

    if (chart === 'bar') {
        return <BarChart data={data} margin={margin}>{common}<Bar dataKey="count" name="Entries" fill={color} radius={[6, 6, 0, 0]} /></BarChart>;
    }
    if (chart === 'line') {
        return <LineChart data={data} margin={margin}>{common}<Line type="monotone" dataKey="count" name="Entries" stroke={color} strokeWidth={3} dot={{ r: 3 }} /></LineChart>;
    }
    const gid = `grad-${color.replace('#', '')}`;
    return (
        <AreaChart data={data} margin={margin}>
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
            </defs>
            {common}
            <Area type="monotone" dataKey="count" name="Entries" stroke={color} strokeWidth={3} fill={`url(#${gid})`} />
        </AreaChart>
    );
};

const BreakdownChart = ({ chart, data }) => {
    if (chart === 'bar' || chart === 'hbar') {
        const horizontal = chart === 'hbar';
        return (
            <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 10, right: 15, left: horizontal ? -10 : -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={!horizontal} vertical={horizontal} />
                {horizontal ? (
                    <>
                        <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="name" width={85} tick={{ fill: '#334155', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v.length > 11 ? v.slice(0, 10) + '…' : v} />
                    </>
                ) : (
                    <>
                        <XAxis dataKey="name" tick={{ fill: '#334155', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => v.length > 10 ? v.slice(0, 9) + '…' : v} />
                        <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                    </>
                )}
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" name="Entries" radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}>
                    {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Bar>
            </BarChart>
        );
    }

    return (
        <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={chart === 'donut' ? '55%' : 0} outerRadius="80%" paddingAngle={chart === 'donut' ? 3 : 0}>
                {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
            <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
        </PieChart>
    );
};

const RecentTable = ({ rows, columns }) => {
    if (!rows.length) return <Empty text="No entries yet." />;
    return (
        <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', margin: '0 -0.5rem', padding: '0 0.5rem' }}>
            <table style={{ width: '100%', minWidth: '450px', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                    <tr>
                        {columns.map(c => <th key={c.name} style={{ textAlign: 'left', padding: '0.5rem 0.65rem', color: '#64748b', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>{c.label}</th>)}
                        <th style={{ textAlign: 'left', padding: '0.5rem 0.65rem', color: '#64748b', borderBottom: '1px solid #e2e8f0', fontSize: '0.78rem' }}>Submitted</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(r => (
                        <tr key={r.id}>
                            {columns.map(c => <td key={c.name} style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #f1f5f9', color: '#334155' }}>{formatValue(r.data?.[c.name]) || '-'}</td>)}
                            <td style={{ padding: '0.5rem 0.65rem', borderBottom: '1px solid #f1f5f9', color: '#64748b', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>
                                {formatIndianDate(r.created_at)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const Widget = ({ widget, data, index }) => {
    const [range, setRange] = useState(widget.range || 'days');
    const color = PALETTE[index % PALETTE.length];
    const fields = data?.fields || [];
    const field = fields.find(f => f.name === widget.field);

    let body;
    let subtitle = '';

    if (widget.type === 'timeline') {
        subtitle = 'Entries received over time';
        const points = data?.chart_data?.[range] || [];
        body = (
            <div style={{ width: '100%', height: 'clamp(230px, 34vw, 300px)' }}>
                <ResponsiveContainer width="100%" height="100%"><TimeChart chart={widget.chart || 'area'} data={points} color={color} range={range} /></ResponsiveContainer>
            </div>
        );
    } else if (widget.type === 'field') {
        const dist = data?.distributions?.[widget.field];
        const isOption = ['select', 'radio', 'checkbox'].includes(field?.type);
        subtitle = field ? (isOption ? `Breakdown by ${field.label}` : `Top ${field.label} values`) : '';
        if (!field) body = <Empty text="This field no longer exists." />;
        else if (!dist) body = <Empty text="Save the dashboard to load this chart's data." />;
        else if (!dist.some(d => d.value > 0)) body = <Empty />;
        else body = (
            <div style={{ width: '100%', height: 'clamp(230px, 34vw, 300px)' }}>
                <ResponsiveContainer width="100%" height="100%"><BreakdownChart chart={widget.chart || 'donut'} data={dist} /></ResponsiveContainer>
            </div>
        );
    } else if (widget.type === 'recent') {
        subtitle = 'Latest registrations';
        const columns = (data?.table_columns?.length ? data.table_columns : fields.slice(0, 4).map(f => f.name))
            .map(name => fields.find(f => f.name === name)).filter(Boolean);
        body = <RecentTable rows={(data?.recent || []).slice(0, widget.limit || 5)} columns={columns} />;
    }

    return (
        <div className={widget.width === 'full' ? 'org-dash-full' : ''} style={{ ...cardBase, padding: 'clamp(1rem, 2.5vw, 1.5rem)', minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: 'clamp(1rem, 3vw, 1.15rem)', fontWeight: 700, color: '#0f172a' }}>{widget.title}</h2>
                    {subtitle && <p style={{ margin: '3px 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>{subtitle}</p>}
                </div>
                {widget.type === 'timeline' && (
                    <select value={range} onChange={e => setRange(e.target.value)} style={{ padding: '0.4rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 600, color: '#334155', fontSize: '0.82rem', cursor: 'pointer' }}>
                        {RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                )}
            </div>
            {body}
        </div>
    );
};

/**
 * Config (cards + widgets) ke hisaab se admin dashboard render karta hai.
 */
const OrgDashboardView = ({ config, data, onCardClick }) => {
    const cards = config?.cards || [];
    const widgets = config?.widgets || [];

    return (
        <>
            <style>{`
                .org-dash-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
                .org-dash-grid .org-dash-full { grid-column: 1 / -1; }
                @media (max-width: 900px) { .org-dash-grid { grid-template-columns: minmax(0, 1fr); gap: 1rem; } }
            `}</style>

            {cards.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 'clamp(0.65rem, 2vw, 1.15rem)', marginBottom: '1.5rem' }}>
                    {cards.map(card => (
                        <div key={card.id} onClick={onCardClick} style={{ ...cardBase, padding: 'clamp(0.9rem, 2vw, 1.35rem)', cursor: onCardClick ? 'pointer' : 'default', borderTop: `4px solid ${card.color}`, minWidth: 0 }}>
                            <div style={{ color: '#64748b', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{card.label}</div>
                            <div style={{ fontSize: 'clamp(1.7rem, 5vw, 2.5rem)', fontWeight: 900, color: card.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1.15, marginTop: '2px' }}>{metricValue(card.metric, data) ?? '-'}</div>
                        </div>
                    ))}
                </div>
            )}

            {widgets.length > 0 ? (
                <div className="org-dash-grid">
                    {widgets.map((w, i) => <Widget key={`${w.id}-${w.range}`} widget={w} data={data} index={i} />)}
                </div>
            ) : cards.length === 0 && (
                <p style={{ color: '#94a3b8' }}>Nothing is configured for this dashboard yet.</p>
            )}
        </>
    );
};

export default OrgDashboardView;
