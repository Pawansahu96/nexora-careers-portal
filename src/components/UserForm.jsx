import React, { useMemo, useState } from 'react';
import {
  EDUCATION_OPTIONS,
  GENDER_OPTIONS,
  INITIAL_FORM_DATA,
  SKILL_OPTIONS,
  validateUserForm,
} from '../utils/storage';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  CheckIcon,
  EyeIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SparkleIcon,
  UserIcon,
} from './Icons';

function FieldError({ message }) {
  if (!message) return null;
  return (
    <div className="field-error" role="alert">
      <AlertIcon size={14} />
      <span>{message}</span>
    </div>
  );
}

function getPasswordStrength(password) {
  if (!password) return { level: 0, label: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { level: score, label: labels[score] };
}

const CREATE_STEPS = [
  { id: 'personal', title: 'Personal Info', desc: 'Name, contact & basics', icon: UserIcon },
  { id: 'location', title: 'Location', desc: 'Residential address', icon: MapPinIcon },
  { id: 'background', title: 'Experience & Skills', desc: 'Education, role & bio', icon: BriefcaseIcon },
  { id: 'security', title: 'Account Security', desc: 'Protect your profile', icon: ShieldCheckIcon },
];

const EDIT_STEPS = CREATE_STEPS.slice(0, 3);

const STEP_FIELDS = {
  0: ['fullName', 'email', 'phone', 'dob', 'gender', 'genderOther'],
  1: ['street', 'city', 'state', 'postalCode', 'country'],
  2: [],
  3: ['password', 'confirmPassword'],
};

export default function UserForm({
  mode = 'create',
  initialValues = INITIAL_FORM_DATA,
  onSubmit,
  onCancelEdit,
  onOpenLogin,
}) {
  const isEdit = mode === 'edit';
  const steps = isEdit ? EDIT_STEPS : CREATE_STEPS;

  const [formData, setFormData] = useState(initialValues);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState('forward');
  const [errors, setErrors] = useState({});
  const [submitBanner, setSubmitBanner] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isLastStep = stepIndex === steps.length - 1;
  const currentStep = steps[stepIndex];

  const completionPct = useMemo(() => {
    const requiredChecks = [
      formData.fullName.trim(),
      isEdit ? true : formData.email.trim(),
      formData.phone.trim(),
      formData.dob,
      formData.gender && (formData.gender !== 'Other' || formData.genderOther.trim()),
      formData.street.trim(),
      formData.city.trim(),
      formData.state.trim(),
      formData.postalCode.trim(),
      formData.country.trim(),
      ...(isEdit ? [] : [formData.password.length >= 6, formData.confirmPassword === formData.password && formData.confirmPassword]),
    ];
    const done = requiredChecks.filter(Boolean).length;
    return Math.round((done / requiredChecks.length) * 100);
  }, [formData, isEdit]);

  const strength = getPasswordStrength(formData.password);

  const updateField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitBanner) setSubmitBanner(null);
  };

  const toggleSkill = (skill) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill],
      };
    });
  };

  const validateStep = (idx) => {
    const allErrors = validateUserForm(formData, { isEdit });
    const fields = STEP_FIELDS[idx] || [];
    const stepErrs = {};
    fields.forEach((f) => {
      if (allErrors[f]) stepErrs[f] = allErrors[f];
    });
    return stepErrs;
  };

  const triggerShake = () => setShakeKey((k) => k + 1);

  const goToStep = (target) => {
    if (target === stepIndex) return;
    if (target < stepIndex) {
      setDirection('back');
      setStepIndex(target);
      setSubmitBanner(null);
      return;
    }
    // Validate every step before jumping ahead
    for (let i = stepIndex; i < target; i += 1) {
      const stepErrs = validateStep(i);
      if (Object.keys(stepErrs).length > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrs }));
        setDirection(i > stepIndex ? 'forward' : 'back');
        setStepIndex(i);
        triggerShake();
        return;
      }
    }
    setDirection('forward');
    setStepIndex(target);
  };

  const handleNext = () => {
    const stepErrs = validateStep(stepIndex);
    if (Object.keys(stepErrs).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrs }));
      setSubmitBanner({
        type: 'error',
        message: 'Please complete the highlighted required fields to continue.',
      });
      triggerShake();
      return;
    }
    setSubmitBanner(null);
    setDirection('forward');
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  };

  const handleBack = () => {
    setSubmitBanner(null);
    setDirection('back');
    setStepIndex((i) => Math.max(i - 1, 0));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLastStep) {
      handleNext();
      return;
    }

    const validationErrors = validateUserForm(formData, { isEdit });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Jump to first step with an error
      const firstErrorStep = steps.findIndex((_, idx) =>
        (STEP_FIELDS[idx] || []).some((f) => validationErrors[f])
      );
      if (firstErrorStep !== -1 && firstErrorStep !== stepIndex) {
        setDirection(firstErrorStep < stepIndex ? 'back' : 'forward');
        setStepIndex(firstErrorStep);
      }
      setSubmitBanner({
        type: 'error',
        message: 'Please review and complete the highlighted fields.',
      });
      triggerShake();
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmit(formData);
      if (result && !result.ok) {
        if (result.code === 'DUPLICATE_EMAIL') {
          setErrors((prev) => ({ ...prev, email: result.message }));
          setDirection('back');
          setStepIndex(0);
          setSubmitBanner({
            type: 'duplicate',
            email: formData.email.trim(),
            message: result.message,
          });
          triggerShake();
        } else {
          setSubmitBanner({
            type: 'error',
            message: result.message || 'Could not save your application. Please try again.',
          });
          triggerShake();
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setSubmitBanner(null);
    setConfirmClear(false);
    setDirection('back');
    setStepIndex(0);
  };

  const todayMax = new Date().toISOString().split('T')[0];

  return (
    <div className="portal-shell">
      {/* Left Executive Hiring Sidebar */}
      <aside className="portal-sidebar">
        <div className="sidebar-glow" aria-hidden="true" />
        <div className="sidebar-glow sidebar-glow-2" aria-hidden="true" />
        <div className="sidebar-grid-overlay" aria-hidden="true" />

        <div className="sidebar-eyebrow">
          <SparkleIcon size={13} />
          <span>{isEdit ? 'Profile Management' : 'Talent Acquisition'}</span>
        </div>

        <h1 className="sidebar-headline">
          {isEdit
            ? 'Keep your candidate profile up to date.'
            : 'Build what comes next with Nexora.'}
        </h1>
        <p className="sidebar-copy">
          {isEdit
            ? 'Update your contact details, background, or skills. Changes are saved immediately.'
            : 'We’re looking for thoughtful builders and problem-solvers. Complete your profile in under 2 minutes.'}
        </p>

        {/* Live Progress Meter */}
        <div className="sidebar-progress">
          <div className="sidebar-progress-top">
            <span>Profile completion</span>
            <span className="sidebar-progress-pct">{completionPct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>
        </div>

        {/* Vertical Stepper */}
        <div className="wizard-steps" role="list" aria-label="Application steps">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === stepIndex;
            const isDone = idx < stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                className={`wizard-step-btn ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                onClick={() => goToStep(idx)}
              >
                <span className="wizard-step-icon">
                  {isDone ? <CheckIcon size={16} /> : <Icon size={16} />}
                </span>
                <span className="wizard-step-meta">
                  <span className="wizard-step-title">{step.title}</span>
                  <span className="wizard-step-desc">{step.desc}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-trust-list">
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>Private browser storage with salted SHA-256 hashing</span>
          </div>
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>2-step login &amp; OTP verification to view details</span>
          </div>
          <div className="trust-item">
            <span className="trust-dot" aria-hidden="true" />
            <span>Download or update your profile anytime</span>
          </div>
        </div>

        {!isEdit && (
          <button
            type="button"
            className="sidebar-footer-link"
            onClick={() => onOpenLogin('')}
          >
            <span>Already applied? Sign in</span>
            <ArrowRightIcon size={15} />
          </button>
        )}
      </aside>

      {/* Right Interactive Form Card */}
      <div>
        <form
          key={`shake-${shakeKey}`}
          className={`portal-card ${shakeKey > 0 ? 'shake-error' : ''}`}
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Mobile Progress Bar */}
          <div className="mobile-stepper-bar">
            <div className="sidebar-progress-top" style={{ color: 'var(--text-secondary)' }}>
              <span>
                Step {stepIndex + 1} of {steps.length}: {currentStep.title}
              </span>
              <span style={{ color: 'var(--primary)' }}>{completionPct}%</span>
            </div>
            <div className="progress-track" style={{ background: '#e2e8f0' }}>
              <div className="progress-fill" style={{ width: `${completionPct}%` }} />
            </div>
          </div>

          {submitBanner && (
            <div className="banner-alert" role="alert">
              <AlertIcon size={18} />
              <div className="banner-alert-row">
                <span>{submitBanner.message}</span>
                {submitBanner.type === 'duplicate' && (
                  <button
                    type="button"
                    className="inline-link-btn"
                    style={{ color: '#be123c' }}
                    onClick={() => onOpenLogin(submitBanner.email)}
                  >
                    Sign in instead
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Animated Step Content */}
          <div
            key={stepIndex}
            className={direction === 'forward' ? 'step-panel-forward' : 'step-panel-back'}
          >
            <div className="step-header">
              <div className="step-kicker">
                Step {stepIndex + 1} of {steps.length}
              </div>
              <h2 className="step-title">{currentStep.title}</h2>
              <p className="step-subtitle">
                {stepIndex === 0 && 'Tell us who you are and how our hiring team can reach you.'}
                {stepIndex === 1 && 'Where are you currently based? Used for role & relocation matching.'}
                {stepIndex === 2 && 'Share your education, current role, core strengths, and a quick introduction.'}
                {stepIndex === 3 && 'Create a password so only you can unlock and verify your saved details.'}
              </p>
            </div>

            {/* STEP 0: PERSONAL INFO */}
            {stepIndex === 0 && (
              <div className="fields-grid">
                <div className="field-group field-full">
                  <label htmlFor="input-fullName" className="field-label">
                    <span>
                      Full Name <span className="req-star">*</span>
                    </span>
                  </label>
                  <div className="input-icon-wrap">
                    <span className="input-icon-left">
                      <UserIcon size={16} />
                    </span>
                    <input
                      id="input-fullName"
                      type="text"
                      className={`modern-input ${errors.fullName ? 'input-error' : ''}`}
                      placeholder="e.g., Alex Morgan"
                      value={formData.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      autoComplete="name"
                    />
                  </div>
                  <FieldError message={errors.fullName} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-email" className="field-label">
                    <span>
                      Email Address {!isEdit && <span className="req-star">*</span>}
                    </span>
                    {isEdit && <span className="field-hint">Verified ID</span>}
                  </label>
                  <div className="input-icon-wrap">
                    <span className="input-icon-left">
                      <MailIcon size={16} />
                    </span>
                    <input
                      id="input-email"
                      type="email"
                      className={`modern-input ${errors.email ? 'input-error' : ''}`}
                      placeholder="alex@company.com"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      disabled={isEdit}
                      autoComplete="email"
                    />
                  </div>
                  <FieldError message={errors.email} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-phone" className="field-label">
                    <span>
                      Phone Number <span className="req-star">*</span>
                    </span>
                  </label>
                  <div className="input-icon-wrap">
                    <span className="input-icon-left">
                      <PhoneIcon size={16} />
                    </span>
                    <input
                      id="input-phone"
                      type="tel"
                      className={`modern-input ${errors.phone ? 'input-error' : ''}`}
                      placeholder="+1 555 234 5678"
                      value={formData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      autoComplete="tel"
                    />
                  </div>
                  <FieldError message={errors.phone} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-dob" className="field-label">
                    <span>
                      Date of Birth <span className="req-star">*</span>
                    </span>
                  </label>
                  <input
                    id="input-dob"
                    type="date"
                    max={todayMax}
                    className={`modern-input ${errors.dob ? 'input-error' : ''}`}
                    value={formData.dob}
                    onChange={(e) => updateField('dob', e.target.value)}
                  />
                  <FieldError message={errors.dob} />
                </div>

                <div className="field-group field-full">
                  <span className="field-label">
                    <span>
                      Gender <span className="req-star">*</span>
                    </span>
                  </span>
                  <div className="pill-radio-grid" role="radiogroup" aria-label="Gender">
                    {GENDER_OPTIONS.map((option) => {
                      const selected = formData.gender === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`pill-radio-btn ${selected ? 'is-selected' : ''}`}
                          onClick={() => updateField('gender', option)}
                        >
                          {selected && <CheckIcon size={13} />}
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                  {formData.gender === 'Other' && (
                    <input
                      type="text"
                      className={`modern-input ${errors.genderOther ? 'input-error' : ''}`}
                      style={{ marginTop: 8, maxWidth: 320 }}
                      placeholder="Please specify your gender"
                      value={formData.genderOther}
                      onChange={(e) => updateField('genderOther', e.target.value)}
                    />
                  )}
                  <FieldError message={errors.gender || errors.genderOther} />
                </div>
              </div>
            )}

            {/* STEP 1: LOCATION */}
            {stepIndex === 1 && (
              <div className="fields-grid">
                <div className="field-group field-full">
                  <label htmlFor="input-street" className="field-label">
                    <span>
                      Street Address / Locality <span className="req-star">*</span>
                    </span>
                  </label>
                  <div className="input-icon-wrap">
                    <span className="input-icon-left">
                      <MapPinIcon size={16} />
                    </span>
                    <input
                      id="input-street"
                      type="text"
                      className={`modern-input ${errors.street ? 'input-error' : ''}`}
                      placeholder="House / Apt no., street name, area"
                      value={formData.street}
                      onChange={(e) => updateField('street', e.target.value)}
                      autoComplete="street-address"
                    />
                  </div>
                  <FieldError message={errors.street} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-city" className="field-label">
                    <span>
                      City <span className="req-star">*</span>
                    </span>
                  </label>
                  <input
                    id="input-city"
                    type="text"
                    className={`modern-input ${errors.city ? 'input-error' : ''}`}
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    autoComplete="address-level2"
                  />
                  <FieldError message={errors.city} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-state" className="field-label">
                    <span>
                      State / Province <span className="req-star">*</span>
                    </span>
                  </label>
                  <input
                    id="input-state"
                    type="text"
                    className={`modern-input ${errors.state ? 'input-error' : ''}`}
                    placeholder="State / Province"
                    value={formData.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    autoComplete="address-level1"
                  />
                  <FieldError message={errors.state} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-postal" className="field-label">
                    <span>
                      Postal / PIN Code <span className="req-star">*</span>
                    </span>
                  </label>
                  <input
                    id="input-postal"
                    type="text"
                    className={`modern-input ${errors.postalCode ? 'input-error' : ''}`}
                    placeholder="e.g., 94107"
                    value={formData.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    autoComplete="postal-code"
                  />
                  <FieldError message={errors.postalCode} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-country" className="field-label">
                    <span>
                      Country <span className="req-star">*</span>
                    </span>
                  </label>
                  <input
                    id="input-country"
                    type="text"
                    className={`modern-input ${errors.country ? 'input-error' : ''}`}
                    placeholder="Country"
                    value={formData.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    autoComplete="country-name"
                  />
                  <FieldError message={errors.country} />
                </div>
              </div>
            )}

            {/* STEP 2: EXPERIENCE & SKILLS */}
            {stepIndex === 2 && (
              <div className="fields-grid">
                <div className="field-group">
                  <label htmlFor="input-education" className="field-label">
                    <span>Highest Education</span>
                    <span className="field-hint">Optional</span>
                  </label>
                  <select
                    id="input-education"
                    className="modern-select"
                    value={formData.education}
                    onChange={(e) => updateField('education', e.target.value)}
                  >
                    <option value="">Select qualification</option>
                    {EDUCATION_OPTIONS.map((edu) => (
                      <option key={edu} value={edu}>
                        {edu}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="input-occupation" className="field-label">
                    <span>Current Role / Occupation</span>
                    <span className="field-hint">Optional</span>
                  </label>
                  <div className="input-icon-wrap">
                    <span className="input-icon-left">
                      <BriefcaseIcon size={16} />
                    </span>
                    <input
                      id="input-occupation"
                      type="text"
                      className="modern-input"
                      placeholder="e.g., Frontend Engineer, Student"
                      value={formData.occupation}
                      onChange={(e) => updateField('occupation', e.target.value)}
                    />
                  </div>
                </div>

                <div className="field-group field-full">
                  <span className="field-label">
                    <span>Key Skills &amp; Strengths</span>
                    <span className="field-hint">Select all that apply</span>
                  </span>
                  <div className="skills-toggle-grid">
                    {SKILL_OPTIONS.map((skill) => {
                      const active = formData.skills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          aria-pressed={active}
                          className={`skill-toggle-chip ${active ? 'is-selected' : ''}`}
                          onClick={() => toggleSkill(skill)}
                        >
                          {active && <CheckIcon size={13} />}
                          <span>{skill}</span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    className="modern-input"
                    style={{ marginTop: 10 }}
                    placeholder="Add another skill (optional, e.g., Product Strategy)"
                    value={formData.skillOther}
                    onChange={(e) => updateField('skillOther', e.target.value)}
                  />
                </div>

                <div className="field-group field-full">
                  <label htmlFor="input-bio" className="field-label">
                    <span>Short Bio / Why Nexora?</span>
                    <span className="field-hint">Optional</span>
                  </label>
                  <textarea
                    id="input-bio"
                    rows={4}
                    className="modern-textarea"
                    placeholder="Briefly highlight your proudest project or what excites you about joining our team..."
                    value={formData.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: ACCOUNT SECURITY (Create mode only) */}
            {stepIndex === 3 && !isEdit && (
              <div className="fields-grid">
                <div className="field-group">
                  <label htmlFor="input-password" className="field-label">
                    <span>
                      Create Password <span className="req-star">*</span>
                    </span>
                  </label>
                  <div className="password-wrap">
                    <input
                      id="input-password"
                      type={showPassword ? 'text' : 'password'}
                      className={`modern-input ${errors.password ? 'input-error' : ''}`}
                      placeholder="Min. 6 characters"
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <EyeIcon size={17} off={showPassword} />
                    </button>
                  </div>
                  {formData.password && (
                    <div className="strength-meter">
                      <div className="strength-bars">
                        {[1, 2, 3, 4].map((bar) => (
                          <span
                            key={bar}
                            className={`strength-bar ${strength.level >= bar ? `level-${strength.level}` : ''}`}
                          />
                        ))}
                      </div>
                      <div className="strength-label">Password strength: {strength.label}</div>
                    </div>
                  )}
                  <FieldError message={errors.password} />
                </div>

                <div className="field-group">
                  <label htmlFor="input-confirmPassword" className="field-label">
                    <span>
                      Confirm Password <span className="req-star">*</span>
                    </span>
                  </label>
                  <div className="password-wrap">
                    <input
                      id="input-confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      className={`modern-input ${errors.confirmPassword ? 'input-error' : ''}`}
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      <EyeIcon size={17} off={showConfirm} />
                    </button>
                  </div>
                  <FieldError message={errors.confirmPassword} />
                </div>

                {/* Live Snapshot Review Strip */}
                <div className="field-full">
                  <div className="review-summary-strip">
                    <div className="review-item">
                      <span className="review-item-label">Applicant</span>
                      <span className="review-item-val">{formData.fullName || '—'}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-item-label">Email</span>
                      <span className="review-item-val">{formData.email || '—'}</span>
                    </div>
                    <div className="review-item">
                      <span className="review-item-label">Location</span>
                      <span className="review-item-val">
                        {[formData.city, formData.country].filter(Boolean).join(', ') || '—'}
                      </span>
                    </div>
                    <div className="review-item">
                      <span className="review-item-label">Skills Added</span>
                      <span className="review-item-val">
                        {formData.skills.length + (formData.skillOther.trim() ? 1 : 0)} selected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Wizard Navigation Footer */}
          <div className="wizard-footer">
            <div className="wizard-footer-left">
              {stepIndex > 0 ? (
                <button type="button" className="btn btn-secondary" onClick={handleBack}>
                  <ArrowLeftIcon size={15} />
                  <span>Back</span>
                </button>
              ) : isEdit ? (
                <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
                  Cancel
                </button>
              ) : confirmClear ? (
                <div className="inline-confirm">
                  <span>Reset form?</span>
                  <button type="button" className="btn btn-danger-ghost btn-sm" onClick={handleClear}>
                    Clear
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmClear(true)}
                >
                  Clear form
                </button>
              )}
            </div>

            <div className="wizard-footer-right">
              {isLastStep ? (
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      <span>{isEdit ? 'Saving...' : 'Submitting...'}</span>
                    </>
                  ) : (
                    <>
                      {isEdit ? <CheckIcon size={16} /> : <LockIcon size={15} />}
                      <span>{isEdit ? 'Save Profile Changes' : 'Submit Application'}</span>
                    </>
                  )}
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  <span>Continue</span>
                  <ArrowRightIcon size={15} />
                </button>
              )}
            </div>
          </div>
        </form>

        <p className="portal-note">
          Demo talent portal: candidate data is saved privately inside this browser&apos;s local
          storage with salted SHA-256 password hashing.
        </p>
      </div>
    </div>
  );
}
