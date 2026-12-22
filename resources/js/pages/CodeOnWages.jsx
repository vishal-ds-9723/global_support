import React from 'react';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';
import LabourCodeMediaSection from '../components/LabourCodeMediaSection';
import { LawCodeIcon } from '../components/LawCodeBadge';

const CodeOnWages = () => {
    return (
        <div className="detail-page-wrapper" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <UIHeader />

            <main className="detail-wrap" style={{ flex: 1, width: '100%', maxWidth: '1350px', margin: '0 auto', padding: '1.25rem 1.5rem 2rem' }}>
                <section className="detail-card" style={{ padding: '24px 28px', marginBottom: '1rem', borderRadius: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                        <LawCodeIcon codeKey="wages" size={88} />
                    </div>
                    <h1 style={{ fontSize: 'clamp(24px, 3vw, 36px)', margin: '0 0 10px 0' }}>Code on Wages 2019</h1>
                    <p style={{ margin: '0 auto', fontSize: '16px', maxWidth: '760px', color: '#475569' }}>
                        The Code on Wages brings wage-related requirements into one compliance area. For employers, this
                        connects to salary records, wage calculations, minimum wage review, registers and payment documentation.
                    </p>
                </section>

                {/* Dynamic Tab-wise Documents & Videos Section */}
                <LabourCodeMediaSection categoryTitle="Code on Wages 2019" />
            </main>

            <UIFooter />
        </div>
    );
};

export default CodeOnWages;
