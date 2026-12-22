import React from 'react';
import { X } from 'lucide-react';

// Admin pages ke common styles aur components
export const cardStyle = { background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden' };
export const thStyle = { padding: '0.9rem 1.25rem', color: '#475569', fontWeight: '600', fontSize: '0.82rem', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap', textAlign: 'left' };
export const tdStyle = { padding: '0.9rem 1.25rem', color: '#334155', fontSize: '0.875rem', borderBottom: '1px solid #E2E8F0' };
export const labelStyle = { display: 'block', fontSize: '0.84rem', color: '#334155', marginBottom: '0.45rem', fontWeight: '500' };
export const inputStyle = { width: '100%', padding: '0.6rem 0.9rem', borderRadius: '8px', border: '1px solid #CBD5E0', outline: 'none', boxSizing: 'border-box', backgroundColor: 'white', fontSize: '0.9rem' };
export const primaryBtn = { display: 'flex', alignItems: 'center', gap: '8px', padding: '0.55rem 1.15rem', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontSize: '0.88rem' };
export const secondaryBtn = { padding: '0.55rem 1.15rem', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontSize: '0.88rem' };
export const editBtn = { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.4rem 0.8rem', backgroundColor: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontSize: '0.8rem' };
export const deleteBtn = { ...editBtn, backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca' };
export const badgeStyle = { padding: '3px 10px', borderRadius: '6px', fontSize: '0.75rem', backgroundColor: '#dbeafe', color: '#1d4ed8', fontWeight: '500', display: 'inline-block' };

export const errorMessage = (err, fallback) => {
    const data = err.response?.data;
    if (data?.errors) return Object.values(data.errors).flat().join('\n');
    return data?.message || fallback;
};

export const Modal = ({ title, onClose, children, width = '560px' }) => (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
        <div style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a' }}>{title}</h2>
                <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
            </div>
            <div style={{ padding: '1.5rem' }}>{children}</div>
        </div>
    </div>
);
