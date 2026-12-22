import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSelectedOrganization, OrgPicker, NoOrganization } from '../components/OrgPicker';
import OrgDashboardView from '../components/OrgDashboardView';

/**
 * Connected admin ka dashboard: Super Admin ne jo cards/charts set kiye, sirf wahi (uske organization ke data se).
 */
const OrgDashboard = () => {
    const navigate = useNavigate();
    const { organizations, selected, setSelectedId } = useSelectedOrganization();
    const [data, setData] = useState(null);

    useEffect(() => {
        if (!selected) return;
        let alive = true;
        setData(null);
        const load = () => axios.get(`/api/organizations/${selected.id}/analytics`)
            .then(res => alive && setData(res.data.data))
            .catch(() => {});
        load();
        const interval = setInterval(load, 15000);
        return () => { alive = false; clearInterval(interval); };
    }, [selected?.id]);

    if (organizations === null) return <p style={{ padding: '2rem', color: '#64748b' }}>Loading...</p>;
    if (!selected) return <div style={{ padding: '2rem' }}><NoOrganization /></div>;

    return (
        <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', minHeight: 'calc(100vh - 70px)', padding: 'clamp(0.75rem, 2vw, 2rem)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: 'clamp(1.4rem, 4vw, 1.9rem)', fontWeight: 800, color: '#0f172a' }}>{selected.name}</h1>
                    <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '0.85rem' }}>Registration overview</p>
                </div>
                <OrgPicker organizations={organizations} selected={selected} onChange={setSelectedId} />
            </div>

            {data
                ? <OrgDashboardView config={data.config} data={data} onCardClick={() => navigate('/participants')} />
                : <p style={{ color: '#64748b', padding: '2rem 0', textAlign: 'center' }}>Loading dashboard...</p>}
        </div>
    );
};

export default OrgDashboard;
