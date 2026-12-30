import React, { useState } from 'react';
import LoginVerify from './components/LoginVerify';
import SubmissionSuccess from './components/SubmissionSuccess';
import TopBar from './components/TopBar';
import UserDetails from './components/UserDetails';
import UserForm from './components/UserForm';
import {
  deleteUserById,
  getUserCount,
  INITIAL_FORM_DATA,
  saveNewUser,
  updateExistingUser,
} from './utils/storage';

function userToFormValues(user) {
  return {
    fullName: user.fullName || '',
    email: user.email || '',
    phone: user.phone || '',
    dob: user.dob || '',
    gender: user.gender || '',
    genderOther: user.genderOther || '',
    street: user.address?.street || '',
    city: user.address?.city || '',
    state: user.address?.state || '',
    postalCode: user.address?.postalCode || '',
    country: user.address?.country || '',
    education: user.education || '',
    occupation: user.occupation || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    skillOther: user.skillOther || '',
    bio: user.bio || '',
    password: '',
    confirmPassword: '',
  };
}

export default function App() {
  const [view, setView] = useState('form'); // 'form' | 'submitted' | 'login' | 'details' | 'edit'
  const [userCount, setUserCount] = useState(() => getUserCount());
  const [lastSubmission, setLastSubmission] = useState(null);
  const [prefillEmail, setPrefillEmail] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [statusBanner, setStatusBanner] = useState('');
  const [formKey, setFormKey] = useState(0);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleCreateSubmit = async (formData) => {
    const result = await saveNewUser(formData);
    if (!result.ok) {
      return result;
    }
    setUserCount(getUserCount());
    setLastSubmission({
      id: result.user.id,
      fullName: result.user.fullName,
      email: result.user.email,
      submittedAt: result.user.submittedAt,
    });
    setPrefillEmail(result.user.email);
    setVerifiedUser(null); // Enforce login + verification before viewing details
    setStatusBanner('');
    setView('submitted');
    scrollToTop();
    return { ok: true };
  };

  const handleUpdateSubmit = (formData) => {
    if (!verifiedUser) return { ok: false, message: 'Session expired. Please log in again.' };
    const result = updateExistingUser(verifiedUser.id, formData);
    if (!result.ok) return result;
    setVerifiedUser(result.user);
    setStatusBanner('Your candidate profile has been updated successfully.');
    setView('details');
    scrollToTop();
    return { ok: true };
  };

  const handleNewUser = () => {
    setVerifiedUser(null);
    setPrefillEmail('');
    setStatusBanner('');
    setFormKey((k) => k + 1);
    setView('form');
    scrollToTop();
  };

  const handleOpenLogin = (email = '') => {
    if (typeof email === 'string') {
      setPrefillEmail(email);
    } else if (lastSubmission?.email) {
      setPrefillEmail(lastSubmission.email);
    }
    setStatusBanner('');
    setView('login');
    scrollToTop();
  };

  const handleVerified = (user) => {
    setVerifiedUser(user);
    setStatusBanner('Identity verified. Welcome back to your candidate profile.');
    setView('details');
    scrollToTop();
  };

  const handleLogout = () => {
    setVerifiedUser(null);
    setStatusBanner('');
    setPrefillEmail('');
    setView('login');
    scrollToTop();
  };

  const handleDeleteAccount = () => {
    if (!verifiedUser) return;
    deleteUserById(verifiedUser.id);
    setUserCount(getUserCount());
    setVerifiedUser(null);
    setLastSubmission(null);
    setPrefillEmail('');
    setStatusBanner('');
    setFormKey((k) => k + 1);
    setView('form');
    scrollToTop();
  };

  return (
    <div className="app-shell">
      <div className="ambient-bg no-print" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      <TopBar
        view={view}
        userCount={userCount}
        currentUser={verifiedUser}
        onNewForm={handleNewUser}
        onOpenLogin={() => handleOpenLogin('')}
        onOpenDetails={() => {
          setView('details');
          scrollToTop();
        }}
      />

      <main className="main-content">
        <div key={view} className="page-transition">
          {view === 'form' && (
            <UserForm
              key={formKey}
              mode="create"
              initialValues={INITIAL_FORM_DATA}
              onSubmit={handleCreateSubmit}
              onOpenLogin={handleOpenLogin}
            />
          )}

          {view === 'submitted' && (
            <SubmissionSuccess
              meta={lastSubmission}
              onNewUser={handleNewUser}
              onViewDetails={() => handleOpenLogin(lastSubmission?.email || '')}
            />
          )}

          {view === 'login' && (
            <LoginVerify
              initialEmail={prefillEmail}
              onVerified={handleVerified}
              onBackToForm={handleNewUser}
            />
          )}

          {view === 'details' && verifiedUser && (
            <UserDetails
              user={verifiedUser}
              statusBanner={statusBanner}
              onEdit={() => {
                setStatusBanner('');
                setView('edit');
                scrollToTop();
              }}
              onNewUser={handleNewUser}
              onLogout={handleLogout}
              onDelete={handleDeleteAccount}
            />
          )}

          {view === 'edit' && verifiedUser && (
            <UserForm
              key={`edit-${verifiedUser.id}`}
              mode="edit"
              initialValues={userToFormValues(verifiedUser)}
              onSubmit={handleUpdateSubmit}
              onCancelEdit={() => {
                setView('details');
                scrollToTop();
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}
