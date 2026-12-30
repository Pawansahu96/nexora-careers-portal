const STORAGE_KEY = 'gforms_user_records_v1';

export const EDUCATION_OPTIONS = [
  'High School / Secondary',
  'Diploma / Certificate',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate / PhD',
  'Other',
];

export const SKILL_OPTIONS = [
  'Web Development',
  'Mobile App Development',
  'Data Science & AI',
  'UI/UX Design',
  'Cloud & DevOps',
  'Marketing & Content',
  'Finance & Business',
];

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-binary',
  'Prefer not to say',
  'Other',
];

export const INITIAL_FORM_DATA = {
  fullName: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  genderOther: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  education: '',
  occupation: '',
  skills: [],
  skillOther: '',
  bio: '',
  password: '',
  confirmPassword: '',
};

/**
 * Generates a random hex salt for password hashing.
 */
function generateSalt(length = 16) {
  const bytes = new Uint8Array(length);
  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes a SHA-256 hex digest using Web Crypto API (with simple fallback for non-secure contexts).
 */
async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer), (b) =>
      b.toString(16).padStart(2, '0')
    ).join('');
  }
  // Fallback only when Web Crypto subtle is unavailable (e.g., file:// preview)
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function normalizeEmail(email) {
  return (email || '').trim().toLowerCase();
}

export function loadAllUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

export function getUserCount() {
  return loadAllUsers().length;
}

export function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  return loadAllUsers().find((u) => u.emailNormalized === normalized) || null;
}

export function stripAuthSecrets(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, ...publicRecord } = user;
  return publicRecord;
}

/**
 * Creates a new user record with a unique salted SHA-256 password hash.
 */
export async function saveNewUser(formData) {
  const users = loadAllUsers();
  const emailNormalized = normalizeEmail(formData.email);

  if (users.some((u) => u.emailNormalized === emailNormalized)) {
    return {
      ok: false,
      code: 'DUPLICATE_EMAIL',
      message: 'An account with this email address already exists.',
    };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(formData.password, salt);
  const now = new Date().toISOString();

  const newUser = {
    id: `USR-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
    fullName: formData.fullName.trim(),
    email: formData.email.trim(),
    emailNormalized,
    phone: formData.phone.trim(),
    dob: formData.dob,
    gender: formData.gender,
    genderOther: formData.gender === 'Other' ? formData.genderOther.trim() : '',
    address: {
      street: formData.street.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.postalCode.trim(),
      country: formData.country.trim(),
    },
    education: formData.education,
    occupation: formData.occupation.trim(),
    skills: formData.skills,
    skillOther: formData.skillOther.trim(),
    bio: formData.bio.trim(),
    passwordSalt: salt,
    passwordHash,
    submittedAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  saveAllUsers(users);
  return { ok: true, user: stripAuthSecrets(newUser) };
}

/**
 * Updates an existing verified user's details (preserving ID & credentials unless updated).
 */
export function updateExistingUser(userId, formData) {
  const users = loadAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, message: 'User record not found.' };
  }

  const existing = users[idx];
  const updated = {
    ...existing,
    fullName: formData.fullName.trim(),
    phone: formData.phone.trim(),
    dob: formData.dob,
    gender: formData.gender,
    genderOther: formData.gender === 'Other' ? formData.genderOther.trim() : '',
    address: {
      street: formData.street.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.postalCode.trim(),
      country: formData.country.trim(),
    },
    education: formData.education,
    occupation: formData.occupation.trim(),
    skills: formData.skills,
    skillOther: formData.skillOther.trim(),
    bio: formData.bio.trim(),
    updatedAt: new Date().toISOString(),
  };

  users[idx] = updated;
  saveAllUsers(users);
  return { ok: true, user: stripAuthSecrets(updated) };
}

export function deleteUserById(userId) {
  const users = loadAllUsers().filter((u) => u.id !== userId);
  saveAllUsers(users);
}

/**
 * Verifies email + password against the stored salted hash.
 */
export async function verifyCredentials(email, password) {
  const user = findUserByEmail(email);
  if (!user) {
    return {
      ok: false,
      message: 'No saved record found for that email address.',
    };
  }
  const attemptHash = await hashPassword(password, user.passwordSalt);
  if (attemptHash !== user.passwordHash) {
    return {
      ok: false,
      message: 'Incorrect password. Please try again.',
    };
  }
  return { ok: true, user: stripAuthSecrets(user) };
}

/**
 * Generates a cryptographically random 6-digit verification code.
 */
export function generateOtpCode() {
  if (window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function validateUserForm(data, { isEdit = false } = {}) {
  const errors = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters.';
  }

  if (!isEdit) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailPattern.test(data.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  const digits = data.phone.replace(/\D/g, '');
  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (digits.length < 7 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }

  if (!data.dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const parsed = new Date(data.dob);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (Number.isNaN(parsed.getTime()) || parsed > today) {
      errors.dob = 'Date of birth cannot be in the future.';
    }
  }

  if (!data.gender) {
    errors.gender = 'Please select an option.';
  } else if (data.gender === 'Other' && !data.genderOther.trim()) {
    errors.genderOther = 'Please specify your gender.';
  }

  if (!data.street.trim()) {
    errors.street = 'Street address is required.';
  }
  if (!data.city.trim()) {
    errors.city = 'City is required.';
  }
  if (!data.state.trim()) {
    errors.state = 'State / Province is required.';
  }
  if (!data.postalCode.trim()) {
    errors.postalCode = 'Postal / PIN code is required.';
  }
  if (!data.country.trim()) {
    errors.country = 'Country is required.';
  }

  if (!isEdit) {
    if (!data.password) {
      errors.password = 'Create a password so you can log in later.';
    } else if (data.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!data.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (data.confirmPassword !== data.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDob(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function maskEmail(email) {
  if (!email || !email.includes('@')) return email;
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, local.length - 2))}@${domain}`;
}
