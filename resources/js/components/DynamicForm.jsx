import React, { useState } from 'react';

// Field condition ke hisaab se dikhna chahiye ya nahi
export const isFieldVisible = (field, values) =>
    !field.show_if_field || String(values[field.show_if_field] ?? '') === String(field.show_if_value ?? '');

const initialValues = (fields) =>
    fields.reduce((acc, f) => {
        let defaultVal = f.default_value ?? '';
        if (f.name === 'participant_type') defaultVal = 'Company';
        acc[f.name] = f.type === 'checkbox' ? [] : defaultVal;
        return acc;
    }, {});

// Half-width fields ko do-do ki row me, full-width ko akele
export const buildRows = (fields) => {
    const rows = [];
    let pending = null;
    fields.forEach(field => {
        if (field.width === 'full') {
            if (pending) { rows.push([pending]); pending = null; }
            rows.push([field]);
        } else if (pending) {
            rows.push([pending, field]);
            pending = null;
        } else {
            pending = field;
        }
    });
    if (pending) rows.push([pending]);
    return rows;
};

const SearchableSelect = ({ field, value, onChange, common }) => {
    const [search, setSearch] = React.useState(value || '');
    const [open, setOpen] = React.useState(false);

    React.useEffect(() => { setSearch(value || ''); }, [value]);

    const filtered = (field.options || []).filter(o => o.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{ position: 'relative' }}>
            <input 
                {...common}
                value={search}
                placeholder={field.placeholder || 'Type to search...'}
                onChange={e => { setSearch(e.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => {
                    setOpen(false);
                    if (!field.options?.includes(search)) setSearch(value || '');
                }, 200)}
                autoComplete="off"
            />
            {open && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', maxHeight: 200, overflowY: 'auto', zIndex: 50, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', marginTop: '4px' }}>
                    {filtered.map(opt => (
                        <div 
                            key={opt}
                            onMouseDown={(e) => { e.preventDefault(); onChange(opt); setSearch(opt); setOpen(false); }}
                            style={{ padding: '8px 12px', cursor: 'pointer', background: value === opt ? '#f1f5f9' : 'transparent', fontSize: '0.9rem', color: '#334155' }}
                            onMouseEnter={e => e.target.style.background = '#f8fafc'}
                            onMouseLeave={e => e.target.style.background = value === opt ? '#f1f5f9' : 'transparent'}
                        >
                            {opt}
                        </div>
                    ))}
                    {filtered.length === 0 && <div style={{ padding: '8px 12px', color: '#94a3b8', fontSize: '0.9rem' }}>No options found</div>}
                </div>
            )}
            <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#94a3b8' }}>
                ▼
            </div>
        </div>
    );
};

export const FieldInput = ({ field, value, error, onChange }) => {
    const className = `form-control ${error ? 'is-invalid' : ''}`;
    const common = {
        name: field.name,
        placeholder: field.placeholder || '',
        required: field.is_required,
        readOnly: field.is_readonly,
        className: field.is_readonly ? `${className} readonly-field` : className,
    };

    switch (field.type) {
        case 'textarea':
            return <textarea rows="4" {...common} className={`${className} textarea`} maxLength={field.max_length || undefined} value={value} onChange={e => onChange(e.target.value)} />;
        case 'select':
            return <SearchableSelect field={field} value={value} onChange={onChange} common={common} />;
        case 'radio':
            return (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem', paddingTop: '0.4rem' }}>
                    {(field.options || []).map(opt => (
                        <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 400, cursor: 'pointer' }}>
                            <input type="radio" name={field.name} value={opt} checked={value === opt} required={field.is_required} onChange={() => onChange(opt)} />
                            {opt}
                        </label>
                    ))}
                </div>
            );
        case 'checkbox':
            return (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.5rem', paddingTop: '0.4rem' }}>
                    {(field.options || []).map(opt => (
                        <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 400, cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={(value || []).includes(opt)}
                                onChange={() => onChange((value || []).includes(opt) ? value.filter(v => v !== opt) : [...(value || []), opt])}
                            />
                            {opt}
                        </label>
                    ))}
                </div>
            );
        default:
            return (
                <input
                    type={field.type}
                    {...common}
                    minLength={field.min_length || undefined}
                    maxLength={field.max_length || undefined}
                    pattern={field.type === 'tel' ? '[6-9][0-9]{9}' : undefined}
                    title={field.type === 'tel' ? 'Enter a valid 10-digit mobile number' : undefined}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                />
            );
    }
};

/**
 * Organization ke fields se form render karta hai.
 * onSubmit(values) promise return kare; 422 errors { field: [msg] } form me dikh jate hain.
 */
const DynamicForm = ({ fields, submitLabel = 'Register', onSubmit, srNo }) => {
    const [values, setValues] = useState(() => initialValues(fields));
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const visibleFields = fields.filter(f => isFieldVisible(f, values));
    const rows = buildRows(visibleFields);

    const setValue = (name, value) => {
        setValues(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Required checkbox group browser validate nahi karta
        const clientErrors = {};
        visibleFields.forEach(f => {
            if (f.type === 'checkbox' && f.is_required && !(values[f.name] || []).length) {
                clientErrors[f.name] = [`Please select at least one ${f.label}.`];
            }
        });
        if (Object.keys(clientErrors).length) {
            setErrors(clientErrors);
            return;
        }

        const payload = {};
        visibleFields.forEach(f => { payload[f.name] = values[f.name]; });

        setSubmitting(true);
        try {
            const ok = await onSubmit(payload);
            if (ok) {
                setValues(initialValues(fields));
                setErrors({});
            }
        } catch (err) {
            if (err.response?.status === 422 && err.response.data?.errors) {
                const fieldErrors = {};
                Object.entries(err.response.data.errors).forEach(([key, msgs]) => {
                    fieldErrors[key.split('.')[0]] = msgs;
                });
                setErrors(fieldErrors);
            } else {
                throw err;
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (!fields.length) {
        return <p style={{ textAlign: 'center', color: '#64748b' }}>No fields added to this form yet.</p>;
    }

    return (
        <form onSubmit={handleSubmit} className="registration-form">
            {rows.map((row, i) => {
                const content = row.map(field => (
                    <div className="form-group" key={field.id ?? field.name}>
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '4px' }}>
                                {field.label} {field.is_required && <span style={{ color: '#E53E3E' }}>*</span>}
                            </div>
                            {field.name === 'participant_type' && srNo && (
                                <span style={{ fontWeight: 'bold', color: '#0f172a', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                                    Sr. No: {srNo}
                                </span>
                            )}
                        </label>
                        <FieldInput field={field} value={values[field.name]} error={errors[field.name]} onChange={v => setValue(field.name, v)} />
                        {errors[field.name] && <span className="error-text">{errors[field.name][0]}</span>}
                    </div>
                ));

                if (row.length === 1 && row[0].width === 'full') {
                    return <React.Fragment key={i}>{content}</React.Fragment>;
                }

                return (
                    <div className="form-row" key={i}>
                        {content}
                        {row.length === 1 && <div className="form-group empty-div"></div>}
                    </div>
                );
            })}

            <div className="form-actions">
                <button type="submit" disabled={submitting} className="btn-submit">
                    {submitting ? 'Submitting...' : submitLabel}
                </button>
            </div>
        </form>
    );
};

export default DynamicForm;
