import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import {
    GripVertical, Upload, Trash2, AlignLeft, AlignCenter, AlignRight, ImagePlus, Columns2, RectangleHorizontal,
    Smartphone, Tablet, Monitor, RotateCcw, Paintbrush, MousePointerClick,
} from 'lucide-react';
import { resolveLayout, buildFormCss, scopeClass, DEVICES, isMobileWidth, DEFAULT_LAYOUT } from '../formTheme';
import DynamicForm, { buildRows, FieldInput } from './DynamicForm';
import { OrganizationHeader } from '../pages/OrganizationPublicForm';
import { errorMessage } from './ui';

const ACCENT = '#6366f1';

/* ============================================================
 * Device frame: asli iframe (taaki mobile media queries sach me lagen), content React portal se
 * ============================================================ */
const DeviceFrame = ({ device, children }) => {
    const iframeRef = useRef(null);
    const boxRef = useRef(null);
    const [doc, setDoc] = useState(null);
    const [available, setAvailable] = useState(device.width);

    useEffect(() => {
        const ro = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
        ro.observe(boxRef.current);
        return () => ro.disconnect();
    }, []);

    const onLoad = () => {
        const d = iframeRef.current.contentDocument;
        // Admin page ki saari CSS (app.css + fonts) iframe me bhi
        document.querySelectorAll('link[rel="stylesheet"], style').forEach(node => d.head.appendChild(node.cloneNode(true)));
        setDoc(d);
    };

    const scale = Math.min(1, (available - 24) / device.width);
    const isPhone = device.kind === 'mobile';

    return (
        <div ref={boxRef} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: device.width * scale + (isPhone ? 20 : 0), height: device.height * scale + (isPhone ? 20 : 0), flexShrink: 0 }}>
                <div style={{
                    width: device.width + (isPhone ? 20 : 0), transform: `scale(${scale})`, transformOrigin: 'top left',
                    padding: isPhone ? '10px' : 0, background: isPhone ? '#0f172a' : 'transparent', borderRadius: isPhone ? '36px' : '8px',
                    boxShadow: '0 20px 45px -15px rgba(15,23,42,0.45)', boxSizing: 'border-box',
                }}>
                    <iframe
                        ref={iframeRef}
                        title="Form preview"
                        onLoad={onLoad}
                        srcDoc={'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"></body></html>'}
                        style={{ width: device.width, height: device.height, border: 0, display: 'block', background: '#fff', borderRadius: isPhone ? '26px' : '8px' }}
                    />
                </div>
            </div>
            {doc && createPortal(children, doc.body)}
        </div>
    );
};

/* ============================================================
 * Chhote reusable controls (style panel)
 * ============================================================ */
const Row = ({ label, hint, children }) => (
    <div style={{ marginBottom: '0.85rem' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
            {label} {hint && <span style={{ fontWeight: 400, color: '#94a3b8' }}>{hint}</span>}
        </div>
        {children}
    </div>
);

const ColorControl = ({ value, fallback, onChange, allowTheme }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <input type="color" value={value || fallback} onChange={e => onChange(e.target.value)} style={{ width: '38px', height: '32px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px', cursor: 'pointer' }} />
        <input
            value={value || ''}
            placeholder={allowTheme ? 'Theme color' : fallback}
            onChange={e => /^#[0-9A-Fa-f]{0,6}$/.test(e.target.value) && e.target.value.length === 7 && onChange(e.target.value.toLowerCase())}
            style={{ flex: 1, minWidth: 0, padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', fontFamily: 'monospace' }}
        />
        {allowTheme && value && (
            <button type="button" onClick={() => onChange(null)} title="Use the organization's theme color" style={{ fontSize: '0.7rem', border: 'none', background: 'none', color: ACCENT, cursor: 'pointer', fontWeight: 600 }}>Theme</button>
        )}
    </div>
);

const RangeControl = ({ value, min, max, step = 1, unit = 'px', onChange }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} style={{ flex: 1, accentColor: ACCENT }} />
        <span style={{ fontSize: '0.78rem', color: '#334155', fontVariantNumeric: 'tabular-nums', minWidth: '48px', textAlign: 'right' }}>{value}{unit}</span>
    </div>
);

const Segmented = ({ options, value, onChange }) => (
    <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '8px', padding: '3px', gap: '2px' }}>
        {options.map(o => (
            <button
                key={o.value}
                type="button"
                title={o.title || o.label}
                onClick={() => onChange(o.value)}
                style={{
                    flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '0.35rem 0.4rem', border: 'none', borderRadius: '6px',
                    cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, background: value === o.value ? '#fff' : 'transparent',
                    color: value === o.value ? '#0f172a' : '#64748b', boxShadow: value === o.value ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
                }}
            >
                {o.icon}{o.label}
            </button>
        ))}
    </div>
);

const Toggle = ({ checked, onChange, label }) => (
    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: '#334155' }}>
        <input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} style={{ accentColor: ACCENT, width: 16, height: 16 }} />
        {label}
    </label>
);

const ALIGN_OPTIONS = [
    { value: 'left', icon: <AlignLeft size={14} />, label: '', title: 'Left' },
    { value: 'center', icon: <AlignCenter size={14} />, label: '', title: 'Center' },
    { value: 'right', icon: <AlignRight size={14} />, label: '', title: 'Right' },
];

/* ============================================================
 * Preview ke andar ke editable parts
 * ============================================================ */

// Pointer drag helper: iframe ke andar events iframe ki window par aate hain
const dragWith = (e, onMove, onEnd) => {
    const win = e.view || window;
    const move = (ev) => onMove(ev);
    const up = (ev) => {
        win.removeEventListener('pointermove', move);
        win.removeEventListener('pointerup', up);
        onEnd?.(ev);
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
};

// Kis tihaai (third) me chhoda: left / center / right
const thirdOf = (clientX, el) => {
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return ratio < 1 / 3 ? 'left' : ratio > 2 / 3 ? 'right' : 'center';
};

const ThirdsGuide = () => (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', pointerEvents: 'none', zIndex: 3 }}>
        {['Left', 'Center', 'Right'].map(z => (
            <div key={z} style={{ border: '1px dashed #a5b4fc', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', color: ACCENT, fontSize: '11px', fontWeight: 700, background: 'rgba(99,102,241,0.04)' }}>{z}</div>
        ))}
    </div>
);

/* Click karke wahin text edit (blur par save) */
const EditableText = ({ value, placeholder, onSave, multiline = false, style, className, tag: Tag = 'span' }) => {
    const ref = useRef(null);
    const [focused, setFocused] = useState(false);

    useEffect(() => {
        if (ref.current && !focused) ref.current.innerText = value || '';
    }, [value, focused]);

    const commit = () => {
        setFocused(false);
        const text = ref.current.innerText.replace(/ /g, ' ').trim();
        if (text !== (value || '')) onSave(text);
    };

    return (
        <Tag
            ref={ref}
            className={className}
            contentEditable
            suppressContentEditableWarning
            data-placeholder={placeholder}
            onFocus={() => setFocused(true)}
            onBlur={commit}
            onKeyDown={e => {
                if (e.key === 'Enter' && !multiline) { e.preventDefault(); e.currentTarget.blur(); }
                if (e.key === 'Escape') { e.currentTarget.innerText = value || ''; e.currentTarget.blur(); }
            }}
            style={{ outline: 'none', cursor: 'text', minWidth: '30px', whiteSpace: multiline ? 'pre-line' : undefined, ...style }}
        />
    );
};

/* Select karne layak wrapper: click par panel me iski settings */
const Selectable = ({ id, label, selected, onSelect, children, style }) => (
    <div
        data-fd-block={id}
        className={`fd-selectable ${selected === id ? 'fd-selected' : ''}`}
        onClickCapture={() => onSelect(id)}
        style={{ position: 'relative', ...style }}
    >
        <span className="fd-tag">{label}</span>
        {children}
    </div>
);

const DesignLogo = ({ organization, layout, heightKey, onLayout, onLayoutLive, onUpload, busy }) => {
    const containerRef = useRef(null);
    const [fileOver, setFileOver] = useState(false);
    const [dragX, setDragX] = useState(null);
    const height = layout[heightKey];

    const acceptFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) return alert('Please drop an image file (PNG, JPG, SVG, WEBP).');
        if (file.size > 2 * 1024 * 1024) return alert('Image must be smaller than 2MB.');
        onUpload(file);
    };

    const startMove = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        dragWith(e, ev => setDragX(ev.clientX - startX), ev => {
            setDragX(null);
            if (Math.abs(ev.clientX - startX) > 5) onLayout({ logo_align: thirdOf(ev.clientX, containerRef.current) });
        });
    };

    const startResize = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startY = e.clientY;
        const startH = height;
        dragWith(e, ev => onLayoutLive({ [heightKey]: Math.round(Math.min(300, Math.max(30, startH + (ev.clientY - startY)))) }), () => onLayout({}));
    };

    return (
        <div
            ref={containerRef}
            className="logo-container"
            onDragOver={e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setFileOver(true); } }}
            onDragLeave={() => setFileOver(false)}
            onDrop={e => { if (e.dataTransfer.files?.length) { e.preventDefault(); setFileOver(false); acceptFile(e.dataTransfer.files[0]); } }}
            style={{ position: 'relative', outline: fileOver ? `3px dashed ${ACCENT}` : 'none', background: fileOver ? 'rgba(99,102,241,0.08)' : undefined }}
        >
            {dragX !== null && <ThirdsGuide />}
            {fileOver && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ACCENT, fontWeight: 700, zIndex: 4, pointerEvents: 'none' }}>
                    <ImagePlus size={22} style={{ marginRight: 8 }} /> Drop to replace logo
                </div>
            )}
            <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', transform: dragX !== null ? `translateX(${dragX}px)` : 'none' }}>
                <img
                    src={organization.logo_url || '/logo/logos.png'}
                    alt={organization.name}
                    className="sponsor-logo"
                    draggable={false}
                    onPointerDown={startMove}
                    title="Drag left/right to align · drop an image here to replace"
                    style={{ cursor: dragX !== null ? 'grabbing' : 'grab', userSelect: 'none', opacity: busy ? 0.5 : 1, display: 'block' }}
                />
                <div className="fd-handle fd-handle-corner" onPointerDown={startResize} title="Drag to resize" />
            </div>
        </div>
    );
};

const DesignBanner = ({ organization, padKey, layout, onText, onLayout, onLayoutLive }) => {
    const empty = !(organization.banner_badge || organization.banner_title || organization.banner_subtitle);

    const startResize = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startY = e.clientY;
        const startPad = layout.banner[padKey];
        dragWith(e, ev => {
            const pad = Math.round(Math.min(200, Math.max(8, startPad + (ev.clientY - startY) / 2)));
            onLayoutLive({ banner: { [padKey]: pad } });
        }, () => onLayout({}));
    };

    return (
        <div className="registration-banner" style={{ position: 'relative', opacity: empty ? 0.55 : 1 }}>
            {empty && <div style={{ position: 'absolute', top: 8, right: 12, fontSize: '11px', background: 'rgba(0,0,0,0.35)', color: '#fff', padding: '2px 8px', borderRadius: '999px' }}>Hidden until you add text</div>}
            <div><EditableText className="banner-badge" value={organization.banner_badge} placeholder="Badge text" onSave={v => onText({ banner_badge: v })} style={{ display: 'inline-block' }} /></div>
            <EditableText tag="h1" className="banner-title" multiline value={organization.banner_title} placeholder="Banner title (Enter = new line)" onSave={v => onText({ banner_title: v })} />
            <div className="banner-subtitle-wrapper">
                <div className="banner-line"></div>
                <EditableText tag="p" className="banner-subtitle" value={organization.banner_subtitle} placeholder="SUBTITLE" onSave={v => onText({ banner_subtitle: v })} />
                <div className="banner-line"></div>
            </div>
            <div className="fd-handle fd-handle-bottom" onPointerDown={startResize} title="Drag to change banner height" />
        </div>
    );
};

const DesignButton = ({ organization, layout, alignKey, onText, onLayout, onLayoutLive }) => {
    const wrapRef = useRef(null);
    const btnRef = useRef(null);
    const [dragX, setDragX] = useState(null);
    const align = layout.button[alignKey];

    const startMove = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        dragWith(e, ev => setDragX(ev.clientX - startX), ev => {
            setDragX(null);
            if (Math.abs(ev.clientX - startX) > 5) onLayout({ button: { [alignKey]: thirdOf(ev.clientX, wrapRef.current) } });
        });
    };

    const startResize = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startW = btnRef.current.getBoundingClientRect().width;
        const maxW = wrapRef.current.getBoundingClientRect().width;
        // Full width se resize karo to button normal (center) ho jata hai
        const patchAlign = align === 'full' ? { [alignKey]: 'center' } : {};
        dragWith(e, ev => {
            const factor = align === 'center' || align === 'full' ? 2 : (align === 'right' ? -1 : 1);
            const width = Math.round(Math.min(maxW, Math.max(80, startW + (ev.clientX - startX) * factor)));
            onLayoutLive({ button: { ...patchAlign, width: Math.min(800, width) } });
        }, () => onLayout({}));
    };

    return (
        <div ref={wrapRef} className="form-actions" style={{ position: 'relative' }}>
            {dragX !== null && <ThirdsGuide />}
            <div ref={btnRef} className="btn-submit" style={{ position: 'relative', cursor: 'default', textAlign: 'center', boxSizing: 'border-box', transform: dragX !== null ? `translateX(${dragX}px)` : 'none' }}>
                <span className="fd-handle fd-handle-grip" onPointerDown={startMove} title="Drag left/right to move"><GripVertical size={14} /></span>
                <EditableText value={organization.submit_label} placeholder="Button text" onSave={v => onText({ submit_label: v })} />
                <span className="fd-handle fd-handle-right" onPointerDown={startResize} title="Drag to change width" />
            </div>
        </div>
    );
};

const DesignFields = ({ fields, onReorder, onWidth }) => {
    const [dragId, setDragId] = useState(null);
    const [overId, setOverId] = useState(null);
    const rows = buildRows(fields);

    const drop = (targetId) => {
        if (dragId === null || dragId === targetId) return;
        const ids = fields.map(f => f.id).filter(id => id !== dragId);
        ids.splice(targetId === 'end' ? ids.length : ids.indexOf(targetId), 0, dragId);
        onReorder(ids);
    };

    const fieldBox = (field) => {
        const isOver = overId === field.id && dragId !== field.id;
        return (
            <div
                key={field.id}
                className="form-group fd-field"
                draggable
                onDragStart={e => { setDragId(field.id); e.dataTransfer.setData('text/field', String(field.id)); e.dataTransfer.effectAllowed = 'move'; }}
                onDragEnd={() => { setDragId(null); setOverId(null); }}
                onDragOver={e => { if (dragId !== null) { e.preventDefault(); setOverId(field.id); } }}
                onDragLeave={() => setOverId(o => (o === field.id ? null : o))}
                onDrop={e => { e.preventDefault(); drop(field.id); setOverId(null); }}
                style={{ borderLeft: isOver ? `4px solid ${ACCENT}` : undefined, opacity: dragId === field.id ? 0.45 : 1 }}
            >
                <div style={{ position: 'absolute', left: '2px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}><GripVertical size={15} /></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <label style={{ marginBottom: 0 }}>{field.label} {field.is_required && <span>*</span>}</label>
                    <button type="button" className="fd-chip" onClick={() => onWidth(field, field.width === 'full' ? 'half' : 'full')} title="Width on desktop (on mobile every field is full width)">
                        {field.width === 'full' ? <><RectangleHorizontal size={12} /> Full</> : <><Columns2 size={12} /> Half</>}
                    </button>
                </div>
                {field.show_if_field && (
                    <div style={{ fontSize: '11px', color: '#b45309', margin: '2px 0 4px' }}>
                        Shown only when {fields.find(f => f.name === field.show_if_field)?.label || field.show_if_field} = {field.show_if_value}
                    </div>
                )}
                <div style={{ pointerEvents: 'none', marginTop: '0.35rem' }}>
                    <FieldInput field={field} value={field.type === 'checkbox' ? [] : ''} onChange={() => {}} />
                </div>
            </div>
        );
    };

    return (
        <div className="registration-form">
            {rows.map((row, i) => (
                row.length === 1 && row[0].width === 'full'
                    ? <React.Fragment key={i}>{fieldBox(row[0])}</React.Fragment>
                    : (
                        <div className="form-row" key={i}>
                            {row.map(fieldBox)}
                            {row.length === 1 && <div className="form-group empty-div"></div>}
                        </div>
                    )
            ))}
            {dragId !== null && (
                <div
                    onDragOver={e => { e.preventDefault(); setOverId('end'); }}
                    onDrop={e => { e.preventDefault(); drop('end'); setOverId(null); }}
                    style={{ border: `2px dashed ${overId === 'end' ? ACCENT : '#cbd5e1'}`, borderRadius: '8px', padding: '0.75rem', textAlign: 'center', color: '#64748b', fontSize: '13px' }}
                >
                    Drop here to move to the end
                </div>
            )}
            {fields.length === 0 && <p style={{ textAlign: 'center', color: '#64748b' }}>No fields yet. Add fields from the Form Fields tab.</p>}
        </div>
    );
};

// Sirf designer ke andar (iframe me) lagne wali CSS: selection outline, handles, placeholders
const DESIGNER_CSS = `
.fd-selectable { outline: 2px dashed transparent; outline-offset: -2px; transition: outline-color .15s; }
.fd-selectable:hover { outline-color: #c7d2fe; }
.fd-selectable.fd-selected { outline: 2px solid ${ACCENT}; }
.fd-tag { position: absolute; top: 0; left: 0; z-index: 6; background: ${ACCENT}; color: #fff; font: 600 10px/1 sans-serif; padding: 3px 6px; border-radius: 0 0 6px 0; opacity: 0; pointer-events: none; text-transform: uppercase; letter-spacing: .05em; }
.fd-selectable:hover > .fd-tag, .fd-selected > .fd-tag { opacity: 1; }
.fd-handle { position: absolute; z-index: 5; opacity: 0; transition: opacity .15s; }
.fd-selectable:hover .fd-handle, .fd-selected .fd-handle { opacity: 1; }
.fd-handle-corner { right: -7px; bottom: -7px; width: 14px; height: 14px; background: ${ACCENT}; border: 2px solid #fff; border-radius: 4px; cursor: nwse-resize; box-shadow: 0 1px 4px rgba(0,0,0,.3); }
.fd-handle-bottom { left: 50%; bottom: -7px; width: 56px; height: 12px; margin-left: -28px; background: ${ACCENT}; border: 2px solid #fff; border-radius: 999px; cursor: ns-resize; box-shadow: 0 1px 4px rgba(0,0,0,.3); }
.fd-handle-right { right: -7px; top: 50%; width: 12px; height: 32px; margin-top: -16px; background: ${ACCENT}; border: 2px solid #fff; border-radius: 999px; cursor: ew-resize; box-shadow: 0 1px 4px rgba(0,0,0,.3); }
.fd-handle-grip { left: 4px; top: 50%; transform: translateY(-50%); cursor: grab; display: inline-flex; color: inherit; }
.fd-field { position: relative; cursor: grab; border-radius: 8px; padding: 6px 6px 6px 20px; }
.fd-field:hover { background: rgba(99,102,241,0.05); }
.fd-chip { display: inline-flex; align-items: center; gap: 3px; font: 700 11px/1.2 sans-serif; color: ${ACCENT}; background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 6px; padding: 3px 6px; cursor: pointer; }
[contenteditable][data-placeholder]:empty::before { content: attr(data-placeholder); opacity: .45; }
[contenteditable]:hover { box-shadow: 0 0 0 2px rgba(165,180,252,.9); border-radius: 4px; }
[contenteditable]:focus { box-shadow: 0 0 0 2px ${ACCENT}; border-radius: 4px; }
`;

/* ============================================================
 * Style panel: chune gaye hisse ki settings
 * ============================================================ */
const PANEL_TABS = [
    { id: 'page', label: 'Page' },
    { id: 'logo', label: 'Logo' },
    { id: 'banner', label: 'Banner' },
    { id: 'heading', label: 'Heading' },
    { id: 'fields', label: 'Fields' },
    { id: 'button', label: 'Button' },
];

const StylePanel = ({ selected, onSelect, layout, org, isMobile, set, onUploadLogo, onRemoveLogo, onUploadBannerImage, onRemoveBannerImage, onReset, busy }) => {
    const b = layout.banner;
    const p = layout.page;
    const h = layout.heading;
    const btn = layout.button;
    const r = (key) => (isMobile ? `${key}_m` : key); // responsive key
    const logoFile = useRef(null);
    const bannerFile = useRef(null);
    const sizeHint = isMobile ? '(mobile)' : '(desktop)';

    return (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px', padding: '6px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {PANEL_TABS.map(t => (
                    <button key={t.id} type="button" onClick={() => onSelect(t.id)} style={{ flex: '1 0 auto', padding: '0.35rem 0.5rem', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, background: selected === t.id ? ACCENT : 'transparent', color: selected === t.id ? '#fff' : '#475569' }}>
                        {t.label}
                    </button>
                ))}
            </div>

            <div style={{ padding: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: isMobile ? '#047857' : '#1d4ed8', background: isMobile ? '#ecfdf5' : '#eff6ff', borderRadius: '6px', padding: '0.4rem 0.6rem', marginBottom: '0.9rem' }}>
                    {isMobile ? 'Editing sizes for mobile. Colors apply everywhere.' : 'Editing sizes for desktop/tablet. Switch to a phone to set mobile sizes.'}
                </div>

                {selected === 'page' && (
                    <>
                        <Row label="Page background" hint="(top → bottom)">
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <ColorControl value={p.bg} fallback="#ffffff" onChange={v => set({ page: { bg: v } })} />
                                <ColorControl value={p.bg2} fallback="#e8eef2" onChange={v => set({ page: { bg2: v } })} />
                            </div>
                        </Row>
                        <Row label="Form card background"><ColorControl value={p.form_bg} fallback="#ffffff" onChange={v => set({ page: { form_bg: v } })} /></Row>
                        <Row label="Field label color"><ColorControl value={p.label_color} fallback="#003b70" onChange={v => set({ page: { label_color: v } })} /></Row>
                        <Row label="Accent color" hint="(lines & borders)"><ColorControl value={p.accent} fallback="#8cc63f" onChange={v => set({ page: { accent: v } })} /></Row>
                        <Row label="Form card corners"><RangeControl value={p.card_radius} min={0} max={40} onChange={v => set({ page: { card_radius: v } })} /></Row>
                        <Row label="Input box corners"><RangeControl value={p.input_radius} min={0} max={30} onChange={v => set({ page: { input_radius: v } })} /></Row>
                    </>
                )}

                {selected === 'logo' && (
                    <>
                        <Row label="Logo image">
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <button type="button" onClick={() => logoFile.current.click()} style={panelBtn}><Upload size={14} /> {busy === 'logo' ? 'Uploading...' : 'Upload'}</button>
                                {org.logo_url && <button type="button" onClick={onRemoveLogo} style={{ ...panelBtn, color: '#dc2626' }}><Trash2 size={14} /> Remove</button>}
                            </div>
                            <input ref={logoFile} type="file" accept="image/*" hidden onChange={e => { e.target.files[0] && onUploadLogo(e.target.files[0]); e.target.value = ''; }} />
                            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>Or drag an image file onto the logo in the preview.</div>
                        </Row>
                        <Row label="Position"><Segmented options={ALIGN_OPTIONS} value={layout.logo_align} onChange={v => set({ logo_align: v })} /></Row>
                        <Row label="Height" hint={sizeHint}><RangeControl value={layout[r('logo_height')]} min={30} max={300} onChange={v => set({ [r('logo_height')]: v })} /></Row>
                        <Row label="Order">
                            <Segmented
                                options={[{ value: 'logo', label: 'Logo first' }, { value: 'banner', label: 'Banner first' }]}
                                value={layout.header_order[0]}
                                onChange={v => set({ header_order: v === 'logo' ? ['logo', 'banner'] : ['banner', 'logo'] })}
                            />
                        </Row>
                    </>
                )}

                {selected === 'banner' && (
                    <>
                        <Row label="Background">
                            <Segmented options={[{ value: 'solid', label: 'Color' }, { value: 'gradient', label: 'Gradient' }, { value: 'image', label: 'Image' }]} value={b.bg_type} onChange={v => set({ banner: { bg_type: v } })} />
                        </Row>
                        <Row label={b.bg_type === 'gradient' ? 'Gradient colors' : 'Background color'}>
                            <ColorControl value={b.bg} fallback={org.theme_color || '#003b70'} allowTheme onChange={v => set({ banner: { bg: v } })} />
                            {b.bg_type === 'gradient' && <div style={{ marginTop: '0.4rem' }}><ColorControl value={b.bg2} fallback="#002b52" onChange={v => set({ banner: { bg2: v } })} /></div>}
                        </Row>
                        {b.bg_type === 'gradient' && <Row label="Gradient angle"><RangeControl value={b.angle} min={0} max={360} unit="°" onChange={v => set({ banner: { angle: v } })} /></Row>}
                        {b.bg_type === 'image' && (
                            <>
                                <Row label="Background image">
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <button type="button" onClick={() => bannerFile.current.click()} style={panelBtn}><Upload size={14} /> {busy === 'banner' ? 'Uploading...' : (b.image ? 'Replace' : 'Upload')}</button>
                                        {b.image && <button type="button" onClick={onRemoveBannerImage} style={{ ...panelBtn, color: '#dc2626' }}><Trash2 size={14} /> Remove</button>}
                                    </div>
                                    <input ref={bannerFile} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { e.target.files[0] && onUploadBannerImage(e.target.files[0]); e.target.value = ''; }} />
                                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>PNG/JPG/WEBP up to 4MB. Wide images look best.</div>
                                </Row>
                                <Row label="Darken image" hint="(text readability)"><RangeControl value={b.overlay} min={0} max={90} unit="%" onChange={v => set({ banner: { overlay: v } })} /></Row>
                            </>
                        )}
                        <Row label="Title text color"><ColorControl value={b.text_color} fallback="#ffffff" onChange={v => set({ banner: { text_color: v } })} /></Row>
                        <Row label="Subtitle & line color"><ColorControl value={b.subtitle_color} fallback="#8cc63f" onChange={v => set({ banner: { subtitle_color: v } })} /></Row>
                        <Row label="Badge colors" hint="(background, text)">
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <ColorControl value={b.badge_bg} fallback="#8cc63f" onChange={v => set({ banner: { badge_bg: v } })} />
                                <ColorControl value={b.badge_color} fallback="#002b52" onChange={v => set({ banner: { badge_color: v } })} />
                            </div>
                        </Row>
                        <Row label="Text alignment"><Segmented options={ALIGN_OPTIONS} value={b.align} onChange={v => set({ banner: { align: v } })} /></Row>
                        <Row label="Title font"><Segmented options={[{ value: 'serif', label: 'Classic' }, { value: 'sans', label: 'Modern' }]} value={b.font} onChange={v => set({ banner: { font: v } })} /></Row>
                        <Row label="Title size" hint={sizeHint}><RangeControl value={b[r('title_size')]} min={12} max={80} onChange={v => set({ banner: { [r('title_size')]: v } })} /></Row>
                        <Row label="Subtitle size" hint={sizeHint}><RangeControl value={b[r('subtitle_size')]} min={8} max={40} onChange={v => set({ banner: { [r('subtitle_size')]: v } })} /></Row>
                        <Row label="Height (padding)" hint={sizeHint}><RangeControl value={b[r('pad')]} min={8} max={200} onChange={v => set({ banner: { [r('pad')]: v } })} /></Row>
                        <Row label="Corners"><RangeControl value={b.radius} min={0} max={60} onChange={v => set({ banner: { radius: v } })} /></Row>
                        <Toggle checked={b.full_width} onChange={v => set({ banner: { full_width: v } })} label="Full width (edge to edge)" />
                    </>
                )}

                {selected === 'heading' && (
                    <>
                        <Row label="Color"><ColorControl value={h.color} fallback="#002b52" onChange={v => set({ heading: { color: v } })} /></Row>
                        <Row label="Alignment"><Segmented options={ALIGN_OPTIONS} value={h.align} onChange={v => set({ heading: { align: v } })} /></Row>
                        <Row label="Size" hint={sizeHint}><RangeControl value={h[r('size')]} min={12} max={60} onChange={v => set({ heading: { [r('size')]: v } })} /></Row>
                        <Toggle checked={h.underline} onChange={v => set({ heading: { underline: v } })} label="Show underline (accent color)" />
                    </>
                )}

                {selected === 'fields' && (
                    <>
                        <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: 0 }}>
                            Drag fields in the preview to reorder. Click <b>Half / Full</b> to set their width on desktop. On mobile every field takes the full width automatically.
                        </p>
                        <Row label="Label color"><ColorControl value={p.label_color} fallback="#003b70" onChange={v => set({ page: { label_color: v } })} /></Row>
                        <Row label="Input box corners"><RangeControl value={p.input_radius} min={0} max={30} onChange={v => set({ page: { input_radius: v } })} /></Row>
                        <Row label="Form card background"><ColorControl value={p.form_bg} fallback="#ffffff" onChange={v => set({ page: { form_bg: v } })} /></Row>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 0 }}>Add or change fields in the <b>Form Fields</b> tab.</p>
                    </>
                )}

                {selected === 'button' && (
                    <>
                        <Row label="Position" hint={isMobile ? '(mobile)' : '(desktop)'}>
                            <Segmented options={[...ALIGN_OPTIONS, { value: 'full', label: 'Full', title: 'Full width' }]} value={btn[r('align')]} onChange={v => set({ button: { [r('align')]: v } })} />
                        </Row>
                        {btn[r('align')] !== 'full' && <Row label="Width"><RangeControl value={btn.width} min={80} max={800} onChange={v => set({ button: { width: v } })} /></Row>}
                        <Row label="Button color"><ColorControl value={btn.bg} fallback={org.theme_color || '#003b70'} allowTheme onChange={v => set({ button: { bg: v } })} /></Row>
                        <Row label="Text color"><ColorControl value={btn.color} fallback="#ffffff" onChange={v => set({ button: { color: v } })} /></Row>
                        <Row label="Text size"><RangeControl value={btn.font_size} min={10} max={32} onChange={v => set({ button: { font_size: v } })} /></Row>
                        <Row label="Height (padding)"><RangeControl value={btn.pad} min={4} max={40} onChange={v => set({ button: { pad: v } })} /></Row>
                        <Row label="Corners"><RangeControl value={btn.radius} min={0} max={40} onChange={v => set({ button: { radius: v } })} /></Row>
                        <Toggle checked={btn.uppercase} onChange={v => set({ button: { uppercase: v } })} label="CAPITAL LETTERS" />
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 0 }}>Click the button text in the preview to change it.</p>
                    </>
                )}

                <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '1rem', paddingTop: '0.75rem' }}>
                    <button type="button" onClick={onReset} style={{ ...panelBtn, width: '100%', justifyContent: 'center' }}><RotateCcw size={14} /> Reset design to default</button>
                </div>
            </div>
        </div>
    );
};

const panelBtn = { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.4rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#334155' };

// Nested patch (e.g. { banner: { pad: 20 } }) ko layout me milao
const mergeLayout = (layout, patch) => {
    const next = { ...layout };
    Object.entries(patch).forEach(([key, value]) => {
        next[key] = value && typeof value === 'object' && !Array.isArray(value) ? { ...layout[key], ...value } : value;
    });
    return next;
};

/* ============================================================
 * Main: Design / Test mode, device chuno, preview + style panel
 * ============================================================ */
const FormDesigner = ({ organization, fields, onSaved, onFields, canDesign }) => {
    const [mode, setMode] = useState(canDesign ? 'design' : 'test');
    const [deviceId, setDeviceId] = useState('iphone-14');
    const [selected, setSelected] = useState('banner');
    const [status, setStatus] = useState(null);
    const [busy, setBusy] = useState(null);
    const [org, setOrg] = useState(organization);
    const [layout, setLayout] = useState(() => resolveLayout(organization));
    const saveTimer = useRef(null);
    const layoutRef = useRef(layout);
    layoutRef.current = layout;

    const device = DEVICES.find(d => d.id === deviceId);
    const isMobile = isMobileWidth(device.width);
    const scope = scopeClass(org);

    useEffect(() => { setOrg(organization); }, [organization]);

    const flash = () => {
        setStatus('saved');
        setTimeout(() => setStatus(s => (s === 'saved' ? null : s)), 1500);
    };

    const post = async (payload) => {
        setStatus('saving');
        try {
            const res = await axios.post(`/api/organizations/${organization.id}/design`, payload);
            setOrg(res.data.data);
            onSaved(res.data.data);
            flash();
            return res.data.data;
        } catch (err) {
            setStatus(null);
            alert(errorMessage(err, 'Failed to save the design.'));
            return null;
        }
    };

    // Layout ke changes (color picker, slider, drag) thoda ruk kar ek saath save
    const scheduleSave = useCallback(() => {
        clearTimeout(saveTimer.current);
        setStatus('saving');
        saveTimer.current = setTimeout(() => post({ layout: layoutRef.current }), 500);
    }, []);

    useEffect(() => () => clearTimeout(saveTimer.current), []);

    const setLive = (patch) => setLayout(l => mergeLayout(l, patch));
    const set = (patch) => { setLive(patch); scheduleSave(); };

    const saveText = async (patch) => {
        setOrg(o => ({ ...o, ...patch }));
        await post(patch);
    };

    const upload = async (key, file) => {
        const data = new FormData();
        data.append(key, file);
        setBusy(key === 'logo' ? 'logo' : 'banner');
        const saved = await post(data);
        if (saved) setLayout(resolveLayout(saved));
        setBusy(null);
    };

    const removeBannerImage = async () => {
        const saved = await post({ remove_banner_image: 1 });
        if (saved) setLayout(resolveLayout(saved));
    };

    const reset = async () => {
        if (!window.confirm('Reset all colors, sizes and positions to the default design? Texts and logo stay the same.')) return;
        clearTimeout(saveTimer.current);
        const saved = await post({ layout: DEFAULT_LAYOUT, remove_banner_image: 1 });
        if (saved) setLayout(resolveLayout(saved));
    };

    const reorder = async (ids) => {
        const previous = fields;
        onFields(ids.map(id => fields.find(f => f.id === id)));
        setStatus('saving');
        try {
            const res = await axios.put(`/api/organizations/${organization.id}/fields/reorder`, { ids });
            onFields(res.data.data);
            flash();
        } catch (err) {
            onFields(previous);
            setStatus(null);
            alert(errorMessage(err, 'Failed to reorder fields.'));
        }
    };

    const setWidth = async (field, width) => {
        const previous = fields;
        onFields(fields.map(f => (f.id === field.id ? { ...f, width } : f)));
        setStatus('saving');
        try {
            await axios.put(`/api/organizations/${organization.id}/fields/${field.id}`, {
                ...field, width,
                min_length: field.min_length ?? null,
                max_length: field.max_length ?? null,
                show_if_field: field.show_if_field || null,
                show_if_value: field.show_if_field ? field.show_if_value : null,
            });
            flash();
        } catch (err) {
            onFields(previous);
            setStatus(null);
            alert(errorMessage(err, 'Failed to change width.'));
        }
    };

    const previewOrg = { ...org, layout };
    const deviceIcon = (kind) => (kind === 'mobile' ? <Smartphone size={15} /> : kind === 'tablet' ? <Tablet size={15} /> : <Monitor size={15} />);
    const quickDevices = [
        { kind: 'mobile', id: 'iphone-14' },
        { kind: 'tablet', id: 'ipad-mini' },
        { kind: 'desktop', id: 'laptop' },
    ];

    const designContent = (
        <div className={`registration-page ${scope}`} style={{ minHeight: '100vh' }} onClick={e => { if (e.target === e.currentTarget) setSelected('page'); }}>
            <style>{buildFormCss(layout, scope, org.theme_color)}</style>
            <style>{DESIGNER_CSS}</style>

            {layout.header_order.map(block => (block === 'logo' ? (
                <Selectable key="logo" id="logo" label="Logo" selected={selected} onSelect={setSelected}>
                    <DesignLogo
                        organization={org}
                        layout={layout}
                        heightKey={isMobile ? 'logo_height_m' : 'logo_height'}
                        busy={busy === 'logo'}
                        onLayout={set}
                        onLayoutLive={setLive}
                        onUpload={file => upload('logo', file)}
                    />
                </Selectable>
            ) : (
                <Selectable key="banner" id="banner" label="Banner" selected={selected} onSelect={setSelected} style={{ paddingBottom: '2px' }}>
                    <DesignBanner organization={org} layout={layout} padKey={isMobile ? 'pad_m' : 'pad'} onText={saveText} onLayout={set} onLayoutLive={setLive} />
                </Selectable>
            )))}

            <div className="registration-content">
                <Selectable id="heading" label="Heading" selected={selected} onSelect={setSelected}>
                    <div className="section-title">
                        <EditableText tag="h2" value={org.section_title} placeholder="Section heading" onSave={v => saveText({ section_title: v })} />
                    </div>
                </Selectable>

                <Selectable id="fields" label="Fields" selected={selected} onSelect={setSelected}>
                    <DesignFields fields={fields} onReorder={reorder} onWidth={setWidth} />
                </Selectable>

                <Selectable id="button" label="Button" selected={selected} onSelect={setSelected} style={{ padding: '0.5rem 0' }}>
                    <DesignButton organization={org} layout={layout} alignKey={isMobile ? 'align_m' : 'align'} onText={saveText} onLayout={set} onLayoutLive={setLive} />
                </Selectable>
            </div>
        </div>
    );

    const testContent = (
        <div className={`registration-page ${scope}`} style={{ minHeight: '100vh' }}>
            <style>{buildFormCss(layout, scope, org.theme_color)}</style>
            <OrganizationHeader organization={previewOrg} />
            <div className="registration-content">
                <div className="section-title"><h2>{org.section_title}</h2></div>
                <DynamicForm
                    key={JSON.stringify(fields)}
                    fields={fields}
                    submitLabel={org.submit_label}
                    onSubmit={async () => { window.alert('Preview: the form is valid. Nothing was saved.'); return true; }}
                />
            </div>
        </div>
    );

    return (
        <div>
            <style>{`
                .fd-layout { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 1.25rem; align-items: start; }
                .fd-layout .fd-panel { position: sticky; top: 1rem; max-height: calc(100vh - 2rem); overflow-y: auto; }
                @media (max-width: 1150px) {
                    .fd-layout { grid-template-columns: minmax(0, 1fr); }
                    .fd-layout .fd-panel { position: static; max-height: none; }
                }
            `}</style>

            {/* Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', padding: '0.6rem 1rem', background: '#fff', borderBottom: '1px solid #e2e8f0', borderRadius: '12px 12px 0 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {canDesign && (
                        <div style={{ display: 'flex', gap: '2px', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                            {[{ id: 'design', label: 'Design', icon: <Paintbrush size={14} /> }, { id: 'test', label: 'Test form', icon: <MousePointerClick size={14} /> }].map(m => (
                                <button key={m.id} type="button" onClick={() => setMode(m.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '0.4rem 0.9rem', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem', background: mode === m.id ? '#0f172a' : 'transparent', color: mode === m.id ? '#fff' : '#475569' }}>
                                    {m.icon} {m.label}
                                </button>
                            ))}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '2px', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                        {quickDevices.map(q => (
                            <button key={q.kind} type="button" title={q.kind} onClick={() => setDeviceId(q.id)} style={{ display: 'inline-flex', padding: '0.4rem 0.55rem', border: 'none', borderRadius: '6px', cursor: 'pointer', background: device.kind === q.kind ? '#fff' : 'transparent', color: device.kind === q.kind ? ACCENT : '#64748b', boxShadow: device.kind === q.kind ? '0 1px 3px rgba(0,0,0,0.12)' : 'none' }}>
                                {deviceIcon(q.kind)}
                            </button>
                        ))}
                    </div>

                    <select value={deviceId} onChange={e => setDeviceId(e.target.value)} style={{ padding: '0.4rem 0.6rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600, color: '#334155', background: '#fff' }}>
                        {['mobile', 'tablet', 'desktop'].map(kind => (
                            <optgroup key={kind} label={kind === 'mobile' ? 'Mobile' : kind === 'tablet' ? 'Tablet' : 'Desktop'}>
                                {DEVICES.filter(d => d.kind === kind).map(d => <option key={d.id} value={d.id}>{d.label} ({d.width}×{d.height})</option>)}
                            </optgroup>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: status === 'saving' ? '#b45309' : '#047857', minWidth: '70px', textAlign: 'right' }}>
                        {status === 'saving' ? 'Saving...' : status === 'saved' ? '✓ Saved' : ''}
                    </span>
                    <a href={`/form/${org.slug}`} target="_blank" rel="noreferrer" style={{ color: ACCENT, fontWeight: 600, fontSize: '0.82rem' }}>Open live form ↗</a>
                </div>
            </div>

            {mode === 'design' && (
                <div style={{ padding: '0.5rem 1rem', background: '#eef2ff', color: '#3730a3', fontSize: '0.78rem', borderBottom: '1px solid #c7d2fe' }}>
                    Click any part of the form to style it on the right. Drag the logo or button left/right · drag the purple handles to resize · drop an image on the logo · click text to edit · drag fields to reorder.
                </div>
            )}

            <div className="fd-layout" style={{ padding: '1.25rem' }}>
                <div style={{ minWidth: 0 }}>
                    <DeviceFrame key={`${deviceId}-${mode}`} device={device}>
                        {mode === 'design' ? designContent : testContent}
                    </DeviceFrame>
                    <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.75rem' }}>
                        {device.label} · {device.width}×{device.height}{isMobile ? ' · mobile layout' : device.kind === 'tablet' ? ' · tablet layout' : ' · desktop layout'}
                    </div>
                </div>

                {mode === 'design' && (
                    <div className="fd-panel">
                        <StylePanel
                            selected={selected}
                            onSelect={setSelected}
                            layout={layout}
                            org={org}
                            isMobile={isMobile}
                            set={set}
                            busy={busy}
                            onUploadLogo={file => upload('logo', file)}
                            onRemoveLogo={() => post({ remove_logo: 1 })}
                            onUploadBannerImage={file => upload('banner_image', file)}
                            onRemoveBannerImage={removeBannerImage}
                            onReset={reset}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default FormDesigner;
