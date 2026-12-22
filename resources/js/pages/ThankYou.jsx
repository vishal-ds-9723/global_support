import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';

const ThankYou = () => {
    const location = useLocation();
    const { name, email } = location.state || {};

    if (!name || !email) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Logo Section */}
            <div className="logo-container" style={{ marginTop: '2rem' }}>
                <img src="/logo/logos.png" alt="Sponsor Logos" className="sponsor-logo" />
            </div>

            <div className="registration-content" style={{ maxWidth: '800px', width: '100%', marginTop: '2rem', padding: '3rem', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                
                <div style={{ marginBottom: '2rem' }}>
                    <div style={{ fontSize: '4rem', color: '#10b981', marginBottom: '1rem' }}>
                        ✓
                    </div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#2c5364', marginBottom: '0.5rem' }}>Registration Confirmation</h1>
                    <p style={{ color: '#4b5563', fontSize: '1.125rem' }}>Thank you for registering, <strong style={{ color: '#2c5364' }}>{name}</strong>!</p>
                </div>

                <div style={{ backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '2rem', border: '1px solid #f3f4f6', textAlign: 'left' }}>
                    <p style={{ marginBottom: '1rem', color: '#374151', lineHeight: '1.6' }}>
                        Dear Participant,<br/><br/>
                        Thank you for registering for the seminar on:<br/>
                        <strong style={{ color: '#2c5364', fontSize: '1.125rem', display: 'block', marginTop: '0.5rem' }}>“The New Labour Codes”</strong>
                        <span style={{ fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>organized by Vapi Industries Association (VIA) in association with the Directorate of Labour, Government of Gujarat.</span>
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>📅</span>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', fontWeight: '600' }}>Date</span>
                                <span style={{ display: 'block', color: '#1f2937' }}>15th October 2026 (Thursday)</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>⏰</span>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', fontWeight: '600' }}>Time</span>
                                <span style={{ display: 'block', color: '#1f2937' }}>09:30 AM to 02:00 PM</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                            <span style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>📍</span>
                            <div>
                                <span style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', fontWeight: '600' }}>Venue</span>
                                <span style={{ display: 'block', color: '#1f2937' }}>Vapi Industries Association (VIA), Vapi, Gujarat</span>
                            </div>
                        </div>
                    </div>

                    <p style={{ color: '#374151' }}>We warmly welcome your participation and look forward to your presence.</p>
                </div>

                <div style={{ backgroundColor: '#eff6ff', padding: '1.25rem', borderRadius: '0.5rem', borderLeft: '4px solid #3b82f6', marginBottom: '2rem', textAlign: 'left' }}>
                    <h4 style={{ fontWeight: 'bold', color: '#1e40af', marginBottom: '0.5rem' }}>Important Note:</h4>
                    <p style={{ color: '#1e3a8a', fontSize: '0.875rem', lineHeight: '1.6' }}>
                        After completion of the seminar, the presentation (PPT), relevant information/material and other useful resources shared during the session will be sent to your registered email ID: <strong>{email}</strong>.
                    </p>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '2rem' }}>
                    <p style={{ fontWeight: '600', color: '#2c5364', fontSize: '1.125rem' }}>Vapi Industries Association (VIA)</p>
                    <p style={{ color: '#6b7280', fontStyle: 'italic', marginTop: '0.25rem' }}>Together for a Stronger Tomorrow</p>
                </div>
            </div>
        </div>
    );
};

export default ThankYou;
