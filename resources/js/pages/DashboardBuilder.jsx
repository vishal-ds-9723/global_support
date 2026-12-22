import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, ArrowUp, ArrowDown, RotateCcw, Save, LayoutDashboard, BarChart3 } from 'lucide-react';
import { labelStyle, inputStyle, primaryBtn, secondaryBtn, deleteBtn, errorMessage } from '../components/ui';
import OrgDashboardView, { METRICS, RANGES, PALETTE } from '../components/OrgDashboardView';

const OPTION_TYPES = ['select', 'radio', 'checkbox'];

const WIDGET_TYPES = [
    { value: 'timeline', label: 'Entries over time' },
    { value: 'field', label: 'Field breakdown' },
    { value: 'recent', label: 'Recent entries table' },
];

const CHARTS = {
    timeline: [
        { value: 'area', label: 'Area chart' },
        { value: 'line', label: 'Line chart' },
        { value: 'bar', label: 'Bar chart' },
    ],
    field: [
        { value: 'donut', label: 'Donut chart' },
        { value: 'pie', label: 'Pie chart' },
        { value: 'bar', label: 'Bar chart (vertical)' },
        { value: 'hbar', label: 'Bar chart (horizontal)' },
    ],
};

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const smallBtn = { ...secondaryBtn, padding: '0.25rem 0.4rem', display: 'inline-flex', alignItems: 'center' };
const panel = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem' };
const itemBox = { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.85rem', background: '#f8fafc' };
const sectionTitle = { margin: '0 0 0.75rem', fontSize: '1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' };

const moveItem = (list, index, dir) => {
    const next = [...list];
    const target = index + dir;
    if (target < 0 || target >= next.length) return list;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
};

const ItemControls = ({ index, total, onMove, onRemove }) => (
    <div style={{ display: 'flex', gap: '4px' }}>
        <button type="button" style={smallBtn} disabled={index === 0} onClick={() => onMove(-1)} title="Move up"><ArrowUp size={14} /></button>
        <button type="button" style={smallBtn} disabled={index === total - 1} onClick={() => onMove(1)} title="Move down"><ArrowDown size={14} /></button>
        <button type="button" style={{ ...deleteBtn, padding: '0.25rem 0.45rem' }} onClick={onRemove} title="Remove"><Trash2 size={14} /></button>
    </div>
);

/**
 * Super Admin: connected admin ke dashboard par kaunse cards aur charts dikhen, kaise dikhen.
 */
const DashboardBuilder = ({ organization }) => {
    const [data, setData] = useState(null);
    const [config, setConfig] = useState(null);
    const [savedJson, setSavedJson] = useState('');
    const [saving, setSaving] = useState(false);

    const load = async () => {
        try {
            const res = await axios.get(`/api/organizations/${organization.id}/analytics`);
            setData(res.data.data);
            setConfig(res.data.data.config);
            setSavedJson(JSON.stringify(res.data.data.config));
        } catch (err) {
            alert(errorMessage(err, 'Failed to load dashboard.'));
        }
    };

    useEffect(() => { load(); }, [organization.id]);

    if (!config) return <p style={{ color: '#64748b' }}>Loading...</p>;

    const fields = data?.fields || [];
    const optionFields = fields.filter(f => OPTION_TYPES.includes(f.type) && f.options?.length);
    const dirty = JSON.stringify(config) !== savedJson;

    /* ---- cards ---- */
    const setCards = (cards) => setConfig(c => ({ ...c, cards }));
    const updateCard = (i, patch) => setCards(config.cards.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
    const addCard = () => setCards([...config.cards, { id: newId('card'), metric: 'total', label: 'Total Entries', color: PALETTE[config.cards.length % PALETTE.length] }]);

    const metricLabel = (metric) => {
        const base = METRICS.find(m => m.value === metric);
        if (base) return base.label.replace('Entries ', '').replace(/^./, ch => ch.toUpperCase());
        return metric.split(':').slice(2).join(':');
    };

    /* ---- widgets ---- */
    const setWidgets = (widgets) => setConfig(c => ({ ...c, widgets }));
    const updateWidget = (i, patch) => setWidgets(config.widgets.map((w, idx) => (idx === i ? { ...w, ...patch } : w)));
    const addWidget = () => {
        const field = optionFields[0] || fields[0];
        setWidgets([...config.widgets, field
            ? { id: newId('w'), type: 'field', field: field.name, title: field.label, chart: 'donut', width: 'half' }
            : { id: newId('w'), type: 'timeline', title: 'Registrations', chart: 'area', range: 'days', width: 'full' }]);
    };

    const changeWidgetType = (i, type) => {
        const w = config.widgets[i];
        const base = { id: w.id, type, width: w.width };
        if (type === 'timeline') updateWidgetFull(i, { ...base, title: 'Registrations', chart: 'area', range: 'days' });
        else if (type === 'recent') updateWidgetFull(i, { ...base, title: 'Recent Entries', limit: 5, width: 'full' });
        else {
            const field = optionFields[0] || fields[0];
            updateWidgetFull(i, { ...base, field: field?.name, title: field?.label || 'Breakdown', chart: 'donut' });
        }
    };
    const updateWidgetFull = (i, widget) => setWidgets(config.widgets.map((w, idx) => (idx === i ? widget : w)));

    const save = async () => {
        setSaving(true);
        try {
            await axios.put(`/api/organizations/${organization.id}/dashboard-config`, config);
            await load(); // naye fields ka data bhi aa jaye
            alert('Admin dashboard saved.');
        } catch (err) {
            alert(errorMessage(err, 'Failed to save dashboard.'));
        } finally {
            setSaving(false);
        }
    };

    const reset = async () => {
        if (!window.confirm('Reset to the default dashboard (4 cards, time chart and a donut for every dropdown field)?')) return;
        try {
            await axios.put(`/api/organizations/${organization.id}/dashboard-config`, { reset: true });
            await load();
        } catch (err) {
            alert(errorMessage(err, 'Failed to reset.'));
        }
    };

    return (
        <>
            <style>{`
                .dash-builder { display: grid; grid-template-columns: minmax(320px, 420px) minmax(0, 1fr); gap: 1.5rem; align-items: start; }
                .dash-builder .dash-editor { position: sticky; top: 1rem; max-height: calc(100vh - 2rem); overflow-y: auto; }
                @media (max-width: 1100px) {
                    .dash-builder { grid-template-columns: minmax(0, 1fr); }
                    .dash-builder .dash-editor { position: static; max-height: none; }
                }
            `}</style>

            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '0.85rem 1.1rem', color: '#1e3a8a', marginBottom: '1.25rem' }}>
                Choose what the connected admins of <b>{organization.name}</b> see on their dashboard. The preview on the right uses this organization's real data.
            </div>

            <div className="dash-builder">
                {/* ---------- Editor ---------- */}
                <div className="dash-editor" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={panel}>
                        <h3 style={sectionTitle}><LayoutDashboard size={18} /> Number cards</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            {config.cards.length === 0 && <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>No cards. Admins will not see any number cards.</p>}
                            {config.cards.map((card, i) => (
                                <div key={card.id} style={itemBox}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 600, color: '#334155', fontSize: '0.9rem' }}>Card {i + 1}</span>
                                        <ItemControls index={i} total={config.cards.length} onMove={(d) => setCards(moveItem(config.cards, i, d))} onRemove={() => setCards(config.cards.filter((_, idx) => idx !== i))} />
                                    </div>
                                    <label style={labelStyle}>Show number of</label>
                                    <select style={inputStyle} value={card.metric} onChange={e => updateCard(i, { metric: e.target.value, label: metricLabel(e.target.value) })}>
                                        <optgroup label="Entries">
                                            {METRICS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                                        </optgroup>
                                        {optionFields.map(f => (
                                            <optgroup key={f.name} label={`${f.label} =`}>
                                                {f.options.map(o => <option key={o} value={`option:${f.name}:${o}`}>{f.label}: {o}</option>)}
                                            </optgroup>
                                        ))}
                                    </select>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.5rem', marginTop: '0.5rem' }}>
                                        <div>
                                            <label style={labelStyle}>Card title</label>
                                            <input style={inputStyle} value={card.label} onChange={e => updateCard(i, { label: e.target.value })} />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Color</label>
                                            <input type="color" value={card.color} onChange={e => updateCard(i, { color: e.target.value })} style={{ width: '48px', height: '38px', border: '1px solid #CBD5E0', borderRadius: '6px', padding: '2px' }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button type="button" style={{ ...secondaryBtn, marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }} disabled={config.cards.length >= 12} onClick={addCard}><Plus size={15} /> Add card</button>
                    </div>

                    <div style={panel}>
                        <h3 style={sectionTitle}><BarChart3 size={18} /> Charts & tables</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                            {config.widgets.length === 0 && <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>No charts. Admins will only see the cards.</p>}
                            {config.widgets.map((w, i) => {
                                const field = fields.find(f => f.name === w.field);
                                return (
                                    <div key={w.id} style={itemBox}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 600, color: '#334155', fontSize: '0.9rem' }}>Chart {i + 1}</span>
                                            <ItemControls index={i} total={config.widgets.length} onMove={(d) => setWidgets(moveItem(config.widgets, i, d))} onRemove={() => setWidgets(config.widgets.filter((_, idx) => idx !== i))} />
                                        </div>

                                        <label style={labelStyle}>What to show</label>
                                        <select style={inputStyle} value={w.type} onChange={e => changeWidgetType(i, e.target.value)}>
                                            {WIDGET_TYPES.map(t => <option key={t.value} value={t.value} disabled={t.value === 'field' && !fields.length}>{t.label}</option>)}
                                        </select>

                                        {w.type === 'field' && (
                                            <div style={{ marginTop: '0.5rem' }}>
                                                <label style={labelStyle}>Field</label>
                                                <select style={inputStyle} value={w.field || ''} onChange={e => {
                                                    const f = fields.find(x => x.name === e.target.value);
                                                    updateWidget(i, { field: e.target.value, title: f?.label || w.title });
                                                }}>
                                                    {!field && <option value="" disabled>Select a field</option>}
                                                    {optionFields.length > 0 && (
                                                        <optgroup label="Dropdown / choice fields (count per option)">
                                                            {optionFields.map(f => <option key={f.name} value={f.name}>{f.label}</option>)}
                                                        </optgroup>
                                                    )}
                                                    <optgroup label="Other fields (top 10 values)">
                                                        {fields.filter(f => !OPTION_TYPES.includes(f.type)).map(f => <option key={f.name} value={f.name}>{f.label}</option>)}
                                                    </optgroup>
                                                </select>
                                            </div>
                                        )}

                                        <div style={{ marginTop: '0.5rem' }}>
                                            <label style={labelStyle}>Title</label>
                                            <input style={inputStyle} value={w.title} onChange={e => updateWidget(i, { title: e.target.value })} />
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                                            {CHARTS[w.type] && (
                                                <div>
                                                    <label style={labelStyle}>Chart type</label>
                                                    <select style={inputStyle} value={w.chart} onChange={e => updateWidget(i, { chart: e.target.value })}>
                                                        {CHARTS[w.type].map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                                    </select>
                                                </div>
                                            )}
                                            {w.type === 'recent' && (
                                                <div>
                                                    <label style={labelStyle}>Rows</label>
                                                    <select style={inputStyle} value={w.limit || 5} onChange={e => updateWidget(i, { limit: Number(e.target.value) })}>
                                                        {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} entries</option>)}
                                                    </select>
                                                </div>
                                            )}
                                            <div>
                                                <label style={labelStyle}>Width</label>
                                                <select style={inputStyle} value={w.width} onChange={e => updateWidget(i, { width: e.target.value })}>
                                                    <option value="half">Half</option>
                                                    <option value="full">Full row</option>
                                                </select>
                                            </div>
                                        </div>

                                        {w.type === 'timeline' && (
                                            <div style={{ marginTop: '0.5rem' }}>
                                                <label style={labelStyle}>Default period <span style={{ fontWeight: 400, color: '#94a3b8' }}>(admin can change)</span></label>
                                                <select style={inputStyle} value={w.range || 'days'} onChange={e => updateWidget(i, { range: e.target.value })}>
                                                    {RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                                </select>
                                            </div>
                                        )}
                                        {w.type === 'recent' && (
                                            <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>Columns come from the Data tab's table columns.</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <button type="button" style={{ ...secondaryBtn, marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }} disabled={config.widgets.length >= 20} onClick={addWidget}><Plus size={15} /> Add chart</button>
                    </div>

                    <div style={{ ...panel, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button type="button" style={{ ...secondaryBtn, display: 'flex', alignItems: 'center', gap: '6px' }} onClick={reset}><RotateCcw size={15} /> Reset to default</button>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            {dirty && <span style={{ color: '#b45309', fontSize: '0.85rem', fontWeight: 600 }}>Unsaved changes</span>}
                            <button type="button" style={primaryBtn} disabled={saving || !dirty} onClick={save}><Save size={16} /> {saving ? 'Saving...' : 'Save'}</button>
                        </div>
                    </div>
                </div>

                {/* ---------- Live preview ---------- */}
                <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', border: '1px dashed #cbd5e1', borderRadius: '16px', padding: '1.5rem', minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Live preview — admin dashboard</div>
                            <h2 style={{ margin: '4px 0 0', fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{organization.name}</h2>
                        </div>
                    </div>
                    <OrgDashboardView config={config} data={data} />
                </div>
            </div>
        </>
    );
};

export default DashboardBuilder;
