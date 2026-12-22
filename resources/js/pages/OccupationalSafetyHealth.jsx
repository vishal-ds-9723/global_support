import React from 'react';
import { Link } from 'react-router-dom';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';
import LabourCodeMediaSection from '../components/LabourCodeMediaSection';
import { LawCodeIcon } from '../components/LawCodeBadge';

const OccupationalSafetyHealth = () => {
    return (
        <div className="detail-page-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <UIHeader />

            <main className="detail-wrap" style={{ flex: 1, width: '100%', maxWidth: '1350px', margin: '0 auto', padding: '1.25rem 1.5rem 2rem' }}>
                <section className="detail-card" style={{ padding: '24px 28px', marginBottom: '1rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                        <LawCodeIcon codeKey="osh" size={88} />
                    </div>
                    <h1 style={{ fontSize: 'clamp(24px, 3vw, 36px)', margin: '0 0 10px 0' }}>Occupational Safety, Health and Working Conditions Code 2020</h1>
                    <p style={{ margin: '0 auto', fontSize: '16px', maxWidth: '760px', color: '#475569' }}>
                        This area focuses on safety, health and working condition requirements for workplaces. It is relevant
                        for factories, industrial units, contractors and employers responsible for workplace records and conditions.
                    </p>

                    <div style={{ marginTop: '1.5rem', padding: '1.25rem 1.5rem', backgroundColor: '#eef6ee', borderRadius: '8px', borderLeft: '4px solid #08763f', textAlign: 'left', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                        <div>
                            <h3 style={{ margin: '0 0 0.25rem 0', color: '#07552f', fontSize: '1.1rem' }}>Attending the Seminar / Workshop?</h3>
                            <p style={{ margin: 0, color: '#17202a', fontSize: '0.9rem' }}>
                                Register your participation for the upcoming session on The Occupational Safety, Health and Working Conditions Code, 2020.
                            </p>
                        </div>
                        <Link to="/qr" style={{ display: 'inline-block', backgroundColor: '#08763f', color: '#fff', padding: '0.55rem 1.25rem', borderRadius: '6px', fontWeight: '600', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                            Register Now &rarr;
                        </Link>
                    </div>
                </section>

                {/* Dynamic Tab-wise Documents & Videos Section */}
                <LabourCodeMediaSection categoryTitle="Occupational Safety, Health and Working Conditions Code 2020" />
            </main>

            <UIFooter />
        </div>
    );
};

export default OccupationalSafetyHealth;
