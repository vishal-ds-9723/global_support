import React, { useState, useEffect } from 'react';
import axios from 'axios';

const STORAGE_KEY = 'selected_organization_id';

const readStored = () => {
    try {
        return Number(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
        return null;
    }
};

/**
 * Admin ke connected organizations + currently chuna hua organization (Dashboard aur Participants dono me same).
 */
export const useSelectedOrganization = () => {
    const [organizations, setOrganizations] = useState(null);
    const [selectedId, setSelectedIdState] = useState(readStored());

    useEffect(() => {
        axios.get('/api/organizations-summary')
            .then(res => setOrganizations(res.data.data))
            .catch(() => setOrganizations([]));
    }, []);

    const setSelectedId = (id) => {
        setSelectedIdState(id);
        try { localStorage.setItem(STORAGE_KEY, String(id)); } catch { /* ignore */ }
    };

    const selected = organizations?.find(o => o.id === selectedId) || organizations?.[0] || null;

    return { organizations, selected, setSelectedId };
};

export const OrgPicker = ({ organizations, selected, onChange }) => {
    if (!organizations || organizations.length < 2) return null;

    return (
        <select
            value={selected?.id || ''}
            onChange={e => onChange(Number(e.target.value))}
            style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E0', backgroundColor: 'white', fontWeight: 600, color: '#0f172a', minWidth: 'min(220px, 100%)', maxWidth: '100%', fontSize: '0.85rem' }}
        >
            {organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
    );
};

export const NoOrganization = () => (
    <p style={{ color: '#64748b' }}>No organization is connected to your account yet. Please contact the Super Admin.</p>
);
