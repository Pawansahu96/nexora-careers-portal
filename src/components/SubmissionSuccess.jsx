import React from 'react';
import { formatDate, maskEmail } from '../utils/storage';
import {
  AnimatedCheckIcon,
  ArrowRightIcon,
  LockIcon,
  SparkleIcon,
  UserPlusIcon,
} from './Icons';

const CONFETTI_PIECES = [
  { tx: '-150px', ty: '-45px', rot: '160deg', color: '#6366f1', delay: '0.1s' },
  { tx: '-115px', ty: '-80px', rot: '-120deg', color: '#10b981', delay: '0.05s' },
  { tx: '-70px', ty: '-95px', rot: '210deg', color: '#a855f7', delay: '0.12s' },
  { tx: '-25px', ty: '-105px', rot: '-180deg', color: '#38bdf8', delay: '0.08s' },
  { tx: '30px', ty: '-105px', rot: '140deg', color: '#f59e0b', delay: '0.1s' },
  { tx: '80px', ty: '-92px', rot: '-210deg', color: '#6366f1', delay: '0.06s' },
  { tx: '122px', ty: '-72px', rot: '190deg', color: '#10b981', delay: '0.14s' },
  { tx: '155px', ty: '-38px', rot: '-150deg', color: '#ec4899', delay: '0.08s' },
  { tx: '-130px', ty: '28px', rot: '110deg', color: '#38bdf8', delay: '0.18s' },
  { tx: '132px', ty: '30px', rot: '-130deg', color: '#a855f7', delay: '0.16s' },
];

export default function SubmissionSuccess({ meta, onNewUser, onViewDetails }) {
  const firstName = (meta?.fullName || '').trim().split(/\s+/)[0];

  return (
    <div className="success-wrap">
      <div className="success-hero-card">
        <div className="success-top-accent" aria-hidden="true" />

        {/* Subtle celebration confetti burst */}
        <div className="confetti-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="confetti-dot"
              style={{
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                '--tx': piece.tx,
                '--ty': piece.ty,
                '--rot': piece.rot,
              }}
            />
          ))}
        </div>

        <div className="animated-check-wrap">
          <AnimatedCheckIcon size={76} />
        </div>

        <div>
          <span className="success-badge">
            <SparkleIcon size={12} />
            <span>Application Submitted</span>
          </span>
        </div>

        <h1 className="success-headline">
          {firstName ? `Welcome aboard, ${firstName}!` : 'Your profile is saved!'}
        </h1>
        <p className="success-copy">
          Thank you for applying to Nexora. Your details have been securely recorded
          {meta?.email ? (
            <>
              {' '}
              under <strong>{maskEmail(meta.email)}</strong>
            </>
          ) : null}
          .
        </p>

        {meta && (
          <div className="candidate-pass">
            <div className="pass-item">
              <span className="pass-label">Candidate Ref</span>
              <span className="pass-value mono">{meta.id}</span>
            </div>
            <div className="pass-divider" />
            <div className="pass-item">
              <span className="pass-label">Status</span>
              <span className="pass-value" style={{ color: '#6ee7b7' }}>
                Under Review
              </span>
            </div>
            <div className="pass-divider" />
            <div className="pass-item">
              <span className="pass-label">Submitted</span>
              <span className="pass-value">{formatDate(meta.submittedAt)}</span>
            </div>
          </div>
        )}

        <div className="next-heading">Choose your next step</div>

        <div className="choice-cards-grid">
          <button type="button" className="action-choice-card" onClick={onNewUser}>
            <div className="choice-top-row">
              <div className="choice-icon-box">
                <UserPlusIcon size={20} />
              </div>
              <span className="choice-arrow">
                <ArrowRightIcon size={18} />
              </span>
            </div>
            <div>
              <div className="choice-title">New User Application</div>
              <div className="choice-desc">
                Submit another candidate profile with a fresh blank application form.
              </div>
            </div>
          </button>

          <button
            type="button"
            className="action-choice-card is-featured"
            onClick={onViewDetails}
          >
            <div className="choice-top-row">
              <div className="choice-icon-box">
                <LockIcon size={19} />
              </div>
              <span className="choice-arrow">
                <ArrowRightIcon size={18} />
              </span>
            </div>
            <div>
              <div className="choice-title">View Saved Details</div>
              <div className="choice-desc">
                Sign in with your password and verify your 6-digit code to unlock your profile.
              </div>
            </div>
          </button>
        </div>

        <div className="success-lock-note">
          <LockIcon size={13} />
          <span>Protected by 2-step login &amp; OTP verification for candidate privacy.</span>
        </div>
      </div>
    </div>
  );
}
