"use client";
import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import styles from '@/style/common/commonContactForm.module.css';
import { LEGAL_CONFIG } from '@/config/legal';
import { buildLeadAnalyticsEvent } from '@/lib/consent/gcm';
import {
    createSubmissionId,
    readUtmParams,
    stripSensitiveQuery,
} from '@/lib/forms/enquiryMeta';

const BUDGET_OPTIONS = [
    'USD 1000 - 2500',
    'USD 2500 - 5000',
    'USD 5000 - 7500',
    'USD 7500 - 10000',
    'Above USD 10000',
];

const SERVICE_OPTIONS = [
    'SEO',
    'Social Media',
    'Performance Marketing',
    'Website Development',
    'Branding',
    'PR Service',
    'Digital Marketing',
    'Content Marketing',
    'Design Service',
    'Others',
];

function ThemedSelect({ name, value, options, placeholder, required, onChange }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const listId = useId();

    useEffect(() => {
        if (!open) return undefined;

        const onPointerDown = (event) => {
            if (!rootRef.current?.contains(event.target)) {
                setOpen(false);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setOpen(false);
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const selectValue = (nextValue) => {
        onChange(name, nextValue);
        setOpen(false);
    };

    return (
        <div className={styles.customSelect} ref={rootRef}>
            <input
                type="text"
                name={name}
                value={value}
                required={required}
                tabIndex={-1}
                aria-hidden="true"
                className={styles.customSelectNative}
                onChange={() => {}}
            />
            <button
                type="button"
                className={`${styles.textInput} ${styles.selectTrigger}${!value ? ` ${styles.selectPlaceholder}` : ''}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen((prev) => !prev)}
            >
                <span>{value || placeholder}</span>
            </button>
            {open ? (
                <div
                    id={listId}
                    className={styles.selectMenu}
                    role="listbox"
                    aria-label={placeholder}
                >
                    {options.map((option) => {
                        const selected = option === value;
                        return (
                            <button
                                key={option}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                className={`${styles.selectOption}${selected ? ` ${styles.selectOptionActive}` : ''}`}
                                onClick={() => selectValue(option)}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}

export const CommonContactForm = () => {
    const [formData, setFormData] = useState({
        name: '',
        mail: '',
        mobile: '',
        brandName: '',
        budgetRange: '',
        services: '',
        emailMarketingConsent: false,
        phoneWhatsappConsent: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSelectChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const showToast = (message, type) => {
        setToast({ show: true, message, type });
        setTimeout(() => {
            setToast({ show: false, message: '', type: '' });
        }, 4000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const utm = readUtmParams();
            const submissionId = createSubmissionId();
            const consentTimestamp = new Date().toISOString();
            const pageUrl =
                typeof window !== 'undefined'
                    ? stripSensitiveQuery(window.location.href)
                    : '/contact-us';

            const payload = {
                ...formData,
                submissionId,
                formId: 'contact_us',
                pageUrl,
                noticeVersion: LEGAL_CONFIG.ENQUIRY_NOTICE_VERSION,
                emailMarketingConsent: Boolean(formData.emailMarketingConsent),
                phoneWhatsappConsent: LEGAL_CONFIG.FEATURE_MARKETING_PHONE_WHATSAPP
                    ? Boolean(formData.phoneWhatsappConsent)
                    : false,
                consentTimestamp,
                ...utm,
            };

            const response = await fetch('/monday-common', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json().catch(() => ({}));
            const crmSuccess = Boolean(result.crmSuccess);
            const mailSuccess = Boolean(result.mailSuccess);

            if (crmSuccess && mailSuccess) {
                showToast('Form submitted successfully!', 'success');
                setFormData({
                    name: '',
                    mail: '',
                    mobile: '',
                    brandName: '',
                    budgetRange: '',
                    services: '',
                    emailMarketingConsent: false,
                    phoneWhatsappConsent: false,
                });
                window.dataLayer = window.dataLayer || [];
                window.dataLayer.push(
                    buildLeadAnalyticsEvent({
                        formId: 'contact_us',
                        pageType: 'contact',
                        serviceCategory: 'general',
                    })
                );
                setTimeout(() => {
                    window.location.href = '/thank-you';
                }, 1500);
            } else if (mailSuccess) {
                console.error('CRM submission failed after email capture.');
                showToast(
                    'Your enquiry was emailed to our team, but CRM sync failed. Please try again.',
                    'error'
                );
            } else {
                console.error('Submission failed:', result);
                showToast('Failed to submit form. Please try again later.', 'error');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            showToast('An error occurred during submission.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.bgImage}>
                <img src="/images/contact-form-bg.webp" alt="bg" />
            </div>
            <div className={styles.layout}>
                <div className={styles.colTwo}>
                    <form
                        onSubmit={handleSubmit}
                        className={styles.form}
                        data-clarity-mask="true"
                    >
                        <h2 className={styles.title}>Request a Consultation</h2>
                        <div className={styles.inputGroup}>
                            <input
                                name="brandName"
                                value={formData.brandName}
                                onChange={handleChange}
                                type="text"
                                placeholder='Your Name'
                                className={styles.textInput}
                                required
                                data-clarity-mask="true"
                            />
                            <div className={styles.inputHint}>Enter your full name</div>
                        </div>
                        <div className={styles.inputGroup}>
                            <input
                                name="mail"
                                value={formData.mail}
                                onChange={handleChange}
                                type="email"
                                placeholder='Your Mail'
                                className={styles.textInput}
                                required
                                data-clarity-mask="true"
                            />
                            <div className={styles.inputHint}>Preferably use company mail</div>
                        </div>
                        <div className={styles.inputGroup}>
                            <input
                                name="mobile"
                                value={formData.mobile}
                                onChange={handleChange}
                                type="text"
                                placeholder='Your mobile number'
                                className={styles.textInput}
                                required
                                data-clarity-mask="true"
                            />
                            <div className={styles.inputHint}>Give your phone number</div>
                        </div>
                        <div className={styles.inputGroup}>
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                type="text"
                                placeholder='Company / Brand name'
                                className={styles.textInput}
                                required
                                data-clarity-mask="true"
                            />
                            <div className={styles.inputHint}>Type your brand name  or company</div>
                        </div>
                        <div className={styles.inputGroup}>
                            <ThemedSelect
                                name="budgetRange"
                                value={formData.budgetRange}
                                options={BUDGET_OPTIONS}
                                placeholder="BrandStory Global Budget Range"
                                required
                                onChange={handleSelectChange}
                            />
                            <div className={styles.inputHint}>Select your budget range</div>
                        </div>
                        <div className={styles.inputGroup}>
                            <ThemedSelect
                                name="services"
                                value={formData.services}
                                options={SERVICE_OPTIONS}
                                placeholder="Select services"
                                required
                                onChange={handleSelectChange}
                            />
                            <div className={styles.inputHint}>Select the services you are looking for</div>
                        </div>

                        <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#444', margin: '8px 0 0' }}>
                            By submitting this form, you agree that BrandStory Global may use the information you provide to respond to your enquiry and manage the potential business relationship. Your information will be stored in monday CRM and handled as described in our{' '}
                            <Link href="/privacy-policy" style={{ color: '#F15D22' }}>Privacy Policy</Link>.
                        </p>

                        <div className={styles.inputGroup} style={{ paddingTop: '10px' }}>
                            <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14px' }}>
                                <input
                                    name="emailMarketingConsent"
                                    checked={formData.emailMarketingConsent}
                                    onChange={handleChange}
                                    type="checkbox"
                                />
                                <span>
                                    I would like to receive useful marketing insights, service updates and invitations from BrandStory Global by email. I can unsubscribe at any time.
                                </span>
                            </label>
                        </div>

                        {LEGAL_CONFIG.FEATURE_MARKETING_PHONE_WHATSAPP ? (
                            <div className={styles.inputGroup} style={{ paddingTop: '10px' }}>
                                <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '14px' }}>
                                    <input
                                        name="phoneWhatsappConsent"
                                        checked={formData.phoneWhatsappConsent}
                                        onChange={handleChange}
                                        type="checkbox"
                                    />
                                    <span>
                                        I agree to receive marketing calls and WhatsApp messages from BrandStory Global at the number provided. Consent is not a condition of purchasing services. Message and data rates may apply. I can opt out at any time.
                                    </span>
                                </label>
                            </div>
                        ) : null}

                        <br />
                        <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                            {isSubmitting ? 'Submitting...' : 'Start My Project'}
                        </button>
                    </form>
                    <div className={styles.contactBoxes}>
                        <div className={styles.contactBox}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                        >
                            <img
                                src="/images/email-ico.svg"
                                alt="email-icon"
                                style={{ width: '20px', height: 'auto' }}
                            />
                            <p style={{ margin: 0, fontSize: '18px' }}>
                                Not ready for a form?<br/> Email us at{' '}
                                <span style={{ color: '#F15D22', fontWeight: 'bold' }}>
                                    <a className='pr-3' href="mailto:contact@brandstoryglobal.com">contact@brandstoryglobal.com</a>
                                </span>
                            </p>
                        </div>
                        <div className={styles.contactBox}>
                            <p style={{ textAlign: 'center', fontSize: '18px' }}>
                                Conect on Socials
                            </p>
                            <div className={styles.socialIcons}>
                                <a href="https://www.facebook.com/brandstory.in/" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                                    <img src="/images/contact-ico-facebook.svg" alt="Facebook" />
                                </a>
                                <a href="https://www.instagram.com/brandstorydigital/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                                    <img src="/images/contact-ico-instagram.svg" alt="Instagram" />
                                </a>
                                <a href="https://in.linkedin.com/company/brandstory-digital" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                                    <img src="/images/contact-ico-linkedin.svg" alt="LinkedIn" />
                                </a>
                                <a href="https://youtube.com/@brandstorysolutionsprivate7689?si=bUPEY4PVc7wtm7Ku" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
                                    <img src="/images/contact-ico-youtube.svg" alt="YouTube" />
                                </a>
                            </div>
                        </div>
                        <div className={styles.contactBox} id={styles.schedule}>
                            <img src="/images/calender-ico.png" alt="calender" />
                            <p style={{ textAlign: 'center', fontSize: '18px' }}>
                                Schedule Meeting
                            </p>
                        </div>

                    </div>
                </div>
                <div style={{ marginTop: '20px' }} className={styles.contactBox} id={styles.contactNumbers}>
                    <p style={{ textAlign: 'center', paddingBottom: '10px' }}>Call Us</p>
                    <div className={styles.phoneNumbers}>
                        <div style={{ display: "none" }}>
                            <img src="/images/mobile-ico.svg" alt="mobile-ico" />
                            <span>India: </span> <a style={{ color: '#F15D22' }} href="tel:+919876543210"> +91 98765 43210</a>
                        </div>
                        <div>
                            <img src="/images/mobile-ico.svg" alt="mobile-ico" />
                            <span>USA: </span> <a style={{ color: '#F15D22' }} href="tel:+17145990207"> +1 7145990207</a>
                        </div>
                        <div style={{ display: "none" }}>
                            <img src="/images/mobile-ico.svg" alt="mobile-ico" />
                            <span>UK: </span> <a style={{ color: '#F15D22' }} href="tel:+441234567890"> +44 1234 567890</a>
                        </div>
                    </div>
                </div>
            </div>

            {toast.show && (
                <div style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    backgroundColor: toast.type === 'success' ? '#4CAF50' : '#F44336',
                    color: 'white',
                    padding: '16px 24px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 1000,
                    fontSize: '16px',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    animation: 'slideIn 0.3s ease-out forwards'
                }} role="status" aria-live="polite">
                    {toast.message}
                </div>
            )}
        </div>
    );
};
