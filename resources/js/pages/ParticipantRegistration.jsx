import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ParticipantRegistration = () => {
    const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm({
        defaultValues: {
            participant_type: 'Company',
            full_name: '',
            company_name: '',
            designation: '',
            contact: '',
            email: '',
            address: ''
        }
    });

    const navigate = useNavigate();
    const participantType = watch('participant_type');
    
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    const onSubmit = async (data) => {
        setSubmitting(true);
        setMessage(null);
        setErrorMsg(null);
        try {
            const response = await axios.post('/api/participants', data);
            if (response.data && response.data.success) {
                navigate('/thank-you', { 
                    state: { 
                        name: data.full_name, 
                        email: data.email 
                    } 
                });
            }
        } catch (error) {
            if (error.response && error.response.data) {
                setErrorMsg(error.response.data.message || 'Validation failed. Please check the inputs.');
            } else {
                setErrorMsg('Something went wrong. Please try again.');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="registration-page">
            
            {/* Logo Section */}
            <div className="logo-container">
                <img src="/logo/logos.png" alt="Sponsor Logos" className="sponsor-logo" />
            </div>

            {/* Banner Section */}
            <div className="registration-banner">
                <div className="banner-badge">The New Code :</div>
                <h1 className="banner-title">
                    The Occupational Safety, Health<br />
                    and Working Conditions Code, 2020
                </h1>
                <div className="banner-subtitle-wrapper">
                    <div className="banner-line"></div>
                    <p className="banner-subtitle">A SAFER WORKPLACE | A HEALTHIER TOMORROW</p>
                    <div className="banner-line"></div>
                </div>
            </div>

            <div className="registration-content">
                
                {errorMsg && (
                    <div className="alert alert-error">
                        <p>{errorMsg}</p>
                    </div>
                )}

                <div className="section-title">
                    <h2>Participant Details</h2>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="registration-form">
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Participant Type <span>*</span></label>
                            <select 
                                {...register('participant_type', { required: 'Participant type is required' })}
                                className={`form-control ${errors.participant_type ? 'is-invalid' : ''}`}
                            >
                                <option value="Company">Company</option>
                                <option value="Individual">Individual</option>
                            </select>
                            {errors.participant_type && <span className="error-text">{errors.participant_type.message}</span>}
                        </div>
                        {participantType === 'Company' ? (
                            <div className="form-group">
                                <label>Company Name</label>
                                <input 
                                    type="text"
                                    placeholder="Enter company name"
                                    {...register('company_name', { 
                                        maxLength: { value: 250, message: 'Maximum 250 characters allowed' }
                                    })}
                                    className={`form-control ${errors.company_name ? 'is-invalid' : ''}`}
                                />
                                {errors.company_name && <span className="error-text">{errors.company_name.message}</span>}
                            </div>
                        ) : (
                            <div className="form-group empty-div"></div>
                        )}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Full Name <span>*</span></label>
                            <input 
                                type="text"
                                placeholder="Enter your full name"
                                {...register('full_name', { 
                                    required: 'Full name is required',
                                    minLength: { value: 2, message: 'Minimum 2 characters required' },
                                    maxLength: { value: 150, message: 'Maximum 150 characters allowed' }
                                })}
                                className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                            />
                            {errors.full_name && <span className="error-text">{errors.full_name.message}</span>}
                        </div>
                        {participantType === 'Company' ? (
                            <div className="form-group">
                                <label>Designation</label>
                                <input 
                                    type="text"
                                    placeholder="Enter designation"
                                    {...register('designation', { 
                                        maxLength: { value: 150, message: 'Maximum 150 characters allowed' }
                                    })}
                                    className={`form-control ${errors.designation ? 'is-invalid' : ''}`}
                                />
                                {errors.designation && <span className="error-text">{errors.designation.message}</span>}
                            </div>
                        ) : (
                            <div className="form-group empty-div"></div>
                        )}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Contact Number <span>*</span></label>
                            <input 
                                type="tel"
                                placeholder="Enter contact number"
                                {...register('contact', { 
                                    required: 'Contact number is required',
                                    pattern: { value: /^[6-9][0-9]{9}$/, message: 'Must be a valid 10-digit Indian mobile number starting with 6-9' }
                                })}
                                className={`form-control ${errors.contact ? 'is-invalid' : ''}`}
                            />
                            {errors.contact && <span className="error-text">{errors.contact.message}</span>}
                        </div>

                        <div className="form-group">
                            <label>Email Address <span>*</span></label>
                            <input 
                                type="email"
                                placeholder="Enter email address"
                                {...register('email', { 
                                    required: 'Email is required',
                                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email format' },
                                    maxLength: { value: 150, message: 'Maximum 150 characters allowed' }
                                })}
                                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                            />
                            {errors.email && <span className="error-text">{errors.email.message}</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Address <span>*</span></label>
                        <textarea 
                            rows="4"
                            placeholder="Enter your complete address"
                            {...register('address', { 
                                required: 'Address is required',
                                maxLength: { value: 500, message: 'Maximum 500 characters allowed' }
                            })}
                            className={`form-control textarea ${errors.address ? 'is-invalid' : ''}`}
                        ></textarea>
                        {errors.address && <span className="error-text">{errors.address.message}</span>}
                    </div>



                    <div className="form-actions">
                        <button 
                            type="submit" 
                            disabled={submitting}
                            className="btn-submit"
                        >
                            {submitting ? 'Registering...' : 'Register'}
                        </button>
                    </div>

                </form>
            </div>

        </div>
    );
};

export default ParticipantRegistration;
