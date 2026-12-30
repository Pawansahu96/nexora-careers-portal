import React from 'react';
import { LockIcon, NexoraLogo, UserPlusIcon } from './Icons';

export default function TopBar({
  view,
  userCount,
  currentUser,
  onNewForm,
  onOpenLogin,
  onOpenDetails,
}) {
  return (
    <header className="top-bar no-print">
      <div className="top-bar-inner">
        <button type="button" className="brand-btn" onClick={onNewForm}>
          <NexoraLogo size={32} />
          <div className="brand-text-group">
            <span className="brand-title">Nexora</span>
            <span className="brand-sub">Careers Portal</span>
          </div>
          <span className="hiring-badge">
            <span className="live-dot" aria-hidden="true" />
            Hiring 2026
          </span>
        </button>

        <nav className="top-bar-actions" aria-label="Portal navigation">
          {userCount > 0 && (
            <span className="count-pill" title="Profiles saved locally in this browser">
              {userCount} {userCount === 1 ? 'applicant' : 'applicants'}
            </span>
          )}

          {view !== 'form' && (
            <button type="button" className="nav-btn" onClick={onNewForm}>
              <UserPlusIcon size={15} />
              <span>Apply Now</span>
            </button>
          )}

          {currentUser ? (
            <button
              type="button"
              className={`nav-btn ${view === 'details' ? 'nav-btn-active' : 'nav-btn-primary'}`}
              onClick={onOpenDetails}
            >
              <span>My Profile</span>
            </button>
          ) : (
            view !== 'login' && (
              <button type="button" className="nav-btn nav-btn-primary" onClick={onOpenLogin}>
                <LockIcon size={14} />
                <span>Candidate Login</span>
              </button>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
