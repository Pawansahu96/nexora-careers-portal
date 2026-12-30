import React, { useState } from 'react';
import { formatDate, formatDob } from '../utils/storage';
import {
  BriefcaseIcon,
  CalendarIcon,
  DownloadIcon,
  EditIcon,
  LogOutIcon,
  MapPinIcon,
  PrinterIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TrashIcon,
  UserIcon,
  UserPlusIcon,
} from './Icons';

function InfoItem({ label, value }) {
  return (
    <div className="info-item">
      <span className="info-label">{label}</span>
      <span className="info-value">{value || <span className="muted-val">Not provided</span>}</span>
    </div>
  );
}

export default function UserDetails({ user, statusBanner, onEdit, onNewUser, onLogout, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const initials = (user.fullName || 'C')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const genderDisplay =
    user.gender === 'Other' && user.genderOther
      ? `Other (${user.genderOther})`
      : user.gender || '—';

  const allSkills = [
    ...(Array.isArray(user.skills) ? user.skills : []),
    ...(user.skillOther ? [user.skillOther] : []),
  ];

  const locationSummary = [user.address?.city, user.address?.country].filter(Boolean).join(', ');

  const handleDownloadJson = () => {
    const payload = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      dateOfBirth: user.dob,
      gender: genderDisplay,
      address: user.address,
      education: user.education,
      occupation: user.occupation,
      skills: allSkills,
      bio: user.bio,
      submittedAt: user.submittedAt,
      updatedAt: user.updatedAt,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(user.fullName || 'candidate').toLowerCase().replace(/\s+/g, '-')}-profile.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard-wrap">
      {statusBanner && (
        <div className="banner-success no-print" role="status">
          <ShieldCheckIcon size={18} />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Executive Candidate Hero Banner */}
      <section className="profile-hero">
        <div className="sidebar-glow" aria-hidden="true" />
        <div className="sidebar-glow sidebar-glow-2" aria-hidden="true" />
        <div className="sidebar-grid-overlay" aria-hidden="true" />

        <div className="profile-hero-inner">
          <div className="profile-id-group">
            <div className="profile-avatar" aria-hidden="true">
              {initials}
            </div>
            <div>
              <span className="verified-pill">
                <ShieldCheckIcon size={13} />
                <span>Identity Verified</span>
              </span>
              <h1 className="profile-hero-name">{user.fullName}</h1>
              <p className="profile-hero-sub">
                {[user.occupation || 'Candidate', locationSummary].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          <div className="profile-hero-actions no-print">
            <button type="button" className="hero-btn hero-btn-solid" onClick={onEdit}>
              <EditIcon size={15} />
              <span>Edit Profile</span>
            </button>
            <button type="button" className="hero-btn" onClick={() => window.print()}>
              <PrinterIcon size={15} />
              <span>Print</span>
            </button>
            <button type="button" className="hero-btn" onClick={handleDownloadJson}>
              <DownloadIcon size={15} />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </section>

      {/* KPI Summary Strip */}
      <section className="kpi-strip" aria-label="Application overview">
        <div className="kpi-card stagger-1">
          <div className="kpi-label">Application Status</div>
          <div className="kpi-value kpi-value-green">Under Review</div>
        </div>
        <div className="kpi-card stagger-2">
          <div className="kpi-label">Reference ID</div>
          <div className="kpi-value mono" style={{ fontSize: 13.5 }}>
            {user.id}
          </div>
        </div>
        <div className="kpi-card stagger-3">
          <div className="kpi-label">Skills Highlighted</div>
          <div className="kpi-value">
            {allSkills.length} {allSkills.length === 1 ? 'skill' : 'skills'}
          </div>
        </div>
        <div className="kpi-card stagger-4">
          <div className="kpi-label">Submitted On</div>
          <div className="kpi-value" style={{ fontSize: 14 }}>
            {formatDate(user.submittedAt)}
          </div>
        </div>
      </section>

      {/* Bento Details Grid */}
      <section className="bento-grid">
        {/* Personal Details */}
        <div className="bento-card stagger-1">
          <div className="bento-card-header">
            <div className="bento-icon">
              <UserIcon size={17} />
            </div>
            <h2 className="bento-title">Personal Information</h2>
          </div>
          <div className="info-grid">
            <InfoItem label="Full Name" value={user.fullName} />
            <InfoItem label="Email Address" value={user.email} />
            <InfoItem label="Phone Number" value={user.phone} />
            <InfoItem label="Date of Birth" value={formatDob(user.dob)} />
            <InfoItem label="Gender" value={genderDisplay} />
          </div>
        </div>

        {/* Location Details */}
        <div className="bento-card stagger-2">
          <div className="bento-card-header">
            <div className="bento-icon">
              <MapPinIcon size={17} />
            </div>
            <h2 className="bento-title">Location &amp; Address</h2>
          </div>
          <div className="info-grid">
            <div className="info-span-2">
              <InfoItem label="Street / Locality" value={user.address?.street} />
            </div>
            <InfoItem label="City" value={user.address?.city} />
            <InfoItem label="State / Province" value={user.address?.state} />
            <InfoItem label="Postal / PIN Code" value={user.address?.postalCode} />
            <InfoItem label="Country" value={user.address?.country} />
          </div>
        </div>

        {/* Background, Skills & Bio */}
        <div className="bento-card bento-span-2 stagger-3">
          <div className="bento-card-header">
            <div className="bento-icon">
              <BriefcaseIcon size={17} />
            </div>
            <h2 className="bento-title">Experience, Skills &amp; Summary</h2>
          </div>
          <div className="info-grid">
            <InfoItem label="Education / Qualification" value={user.education} />
            <InfoItem label="Current Role / Occupation" value={user.occupation} />
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="info-label">Skills &amp; Areas of Strength</div>
            {allSkills.length > 0 ? (
              <div className="skills-pills-display">
                {allSkills.map((skill) => (
                  <span key={skill} className="skill-display-pill">
                    <SparkleIcon size={12} />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="info-value muted-val" style={{ marginTop: 6 }}>
                No skills added yet
              </div>
            )}
          </div>

          <div style={{ marginTop: 20 }}>
            <div className="info-label">Candidate Bio / Statement</div>
            <div className="bio-box">
              {user.bio || <span className="muted-val">No bio provided.</span>}
            </div>
          </div>

          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', fontSize: 12.5, color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CalendarIcon size={13} />
              Last updated: {formatDate(user.updatedAt)}
            </span>
          </div>
        </div>
      </section>

      {/* Bottom Controls */}
      <div className="dashboard-footer no-print">
        <div className="dashboard-footer-left">
          <button type="button" className="btn btn-secondary" onClick={onNewUser}>
            <UserPlusIcon size={16} />
            <span>Submit New Application</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            <LogOutIcon size={16} />
            <span>Sign Out</span>
          </button>
        </div>

        <div>
          {confirmDelete ? (
            <div className="inline-confirm">
              <span>Delete this candidate profile?</span>
              <button type="button" className="btn btn-danger-ghost btn-sm" onClick={onDelete}>
                Yes, delete
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              <TrashIcon size={15} />
              <span>Delete Profile</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
