import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Folder, FolderOpen, Plus } from 'lucide-react';
import { formatIndianDate } from '../helpers';

const timeAgo = (date) => {
    if (!date) return 'No entries yet';
    const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 1) return 'Last entry just now';
    if (mins < 60) return `Last entry ${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `Last entry ${hrs} hr ago`;
    return `Last entry ${formatIndianDate(date)}`;
};

// Dashboard par har organization ka ek folder; click karne par uska data page khulta hai
const OrganizationFolders = () => {
    const navigate = useNavigate();
    const [organizations, setOrganizations] = useState(null);
    const [hovered, setHovered] = useState(null);

    useEffect(() => {
        const load = () => axios.get('/api/organizations-summary').then(res => setOrganizations(res.data.data)).catch(() => setOrganizations([]));
        load();
        const interval = setInterval(load, 30000);
        return () => clearInterval(interval);
    }, []);

    if (organizations === null) return null;

    return (
        <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <h2 style={{ margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.25rem)', fontWeight: 800, color: '#0f172a' }}>Organizations</h2>
                <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{organizations.length} folder{organizations.length === 1 ? '' : 's'}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 150px), 1fr))', gap: 'clamp(0.65rem, 2vw, 1.15rem)' }}>
                {organizations.map(org => {
                    const isHover = hovered === org.id;
                    const Icon = isHover ? FolderOpen : Folder;
                    return (
                        <button
                            key={org.id}
                            onClick={() => navigate(`/participants?source=org-${org.id}`)}
                            onMouseEnter={() => setHovered(org.id)}
                            onMouseLeave={() => setHovered(null)}
                            style={{
                                textAlign: 'left', cursor: 'pointer', border: '1px solid #e2e8f0', borderRadius: '14px', padding: 'clamp(0.85rem, 2vw, 1.2rem)',
                                background: '#fff', transition: 'all 0.2s ease', minWidth: 0,
                                transform: isHover ? 'translateY(-3px)' : 'none',
                                boxShadow: isHover ? '0 12px 24px -8px rgba(15,23,42,0.14)' : '0 2px 8px -4px rgba(15,23,42,0.06)',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Icon size={36} strokeWidth={1.5} color={org.theme_color || '#f59e0b'} fill={`${org.theme_color || '#f59e0b'}22`} />
                                {org.today_count > 0 && (
                                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#047857', background: '#d1fae5', padding: '2px 6px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                                        +{org.today_count} today
                                    </span>
                                )}
                            </div>
                            <div style={{ marginTop: '0.65rem', fontWeight: 700, color: '#0f172a', fontSize: 'clamp(0.9rem, 2.5vw, 1.02rem)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={org.name}>
                                {org.name}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: 'clamp(1.3rem, 3.5vw, 1.6rem)', fontWeight: 800, color: '#0f172a' }}>{org.submissions_count}</span>
                                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>entries</span>
                                {!org.is_active && <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '999px' }}>Inactive</span>}
                            </div>
                            <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginTop: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{timeAgo(org.last_submission_at)}</div>
                        </button>
                    );
                })}

                <button
                    onClick={() => navigate('/organizations')}
                    style={{ cursor: 'pointer', border: '2px dashed #cbd5e1', borderRadius: '14px', padding: '1rem', background: 'transparent', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', minHeight: '140px', fontWeight: 600, fontSize: '0.85rem', textAlign: 'center' }}
                >
                    <Plus size={24} />
                    {organizations.length ? 'Manage Organizations' : 'Create Organization'}
                </button>
            </div>
        </div>
    );
};

export default OrganizationFolders;
