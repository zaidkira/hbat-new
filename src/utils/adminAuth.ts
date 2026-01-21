/**
 * Admin Authentication System
 * Email-based authentication for admin dashboard with security features
 */

const ADMIN_SESSION_KEY = 'hbat-admin-session';
const LOGIN_ATTEMPTS_KEY = 'hbat-login-attempts';
const LOCKOUT_KEY = 'hbat-lockout';

// Get admin email from environment variable or fallback to default
const getEnvVar = (key: string, defaultValue: string): string => {
  return (import.meta as any).env?.[key] || defaultValue;
};

const ADMIN_EMAIL = getEnvVar('VITE_ADMIN_EMAIL', 'sihammo@softwer.devoper').toLowerCase();
const ADMIN_PASSWORD = getEnvVar('VITE_ADMIN_PASSWORD', 'hbatyesserhabib@mehdi');
const MAX_LOGIN_ATTEMPTS = parseInt(getEnvVar('VITE_MAX_LOGIN_ATTEMPTS', '5'), 10);
const LOCKOUT_TIME_MINUTES = parseInt(getEnvVar('VITE_LOCKOUT_TIME', '15'), 10);
const SESSION_TIMEOUT_HOURS = parseInt(getEnvVar('VITE_SESSION_TIMEOUT', '24'), 10);

/**
 * Check if account is locked due to too many failed attempts
 */
export function isAccountLocked(): boolean {
  if (typeof window === 'undefined') return false;
  
  const lockoutData = localStorage.getItem(LOCKOUT_KEY);
  if (!lockoutData) return false;
  
  try {
    const lockout = JSON.parse(lockoutData);
    const now = Date.now();
    const lockoutDuration = LOCKOUT_TIME_MINUTES * 60 * 1000;
    
    if (now - lockout.timestamp < lockoutDuration) {
      return true;
    } else {
      // Lockout expired, clear it
      localStorage.removeItem(LOCKOUT_KEY);
      localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
      return false;
    }
  } catch {
    return false;
  }
}

/**
 * Get remaining lockout time in minutes
 */
export function getRemainingLockoutTime(): number {
  if (typeof window === 'undefined') return 0;
  
  const lockoutData = localStorage.getItem(LOCKOUT_KEY);
  if (!lockoutData) return 0;
  
  try {
    const lockout = JSON.parse(lockoutData);
    const now = Date.now();
    const lockoutDuration = LOCKOUT_TIME_MINUTES * 60 * 1000;
    const remaining = lockoutDuration - (now - lockout.timestamp);
    
    return Math.max(0, Math.ceil(remaining / 60000)); // Convert to minutes
  } catch {
    return 0;
  }
}

/**
 * Record failed login attempt
 */
function recordFailedAttempt(): void {
  if (typeof window === 'undefined') return;
  
  const attemptsData = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
  let attempts = attemptsData ? JSON.parse(attemptsData) : { count: 0, timestamp: Date.now() };
  
  attempts.count += 1;
  attempts.timestamp = Date.now();
  
  localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(attempts));
  
  // Lock account if max attempts reached
  if (attempts.count >= MAX_LOGIN_ATTEMPTS) {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ timestamp: Date.now() }));
  }
}

/**
 * Clear failed login attempts (on successful login)
 */
function clearFailedAttempts(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
  localStorage.removeItem(LOCKOUT_KEY);
}

/**
 * Get current failed attempt count
 */
export function getFailedAttemptCount(): number {
  if (typeof window === 'undefined') return 0;
  
  const attemptsData = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
  if (!attemptsData) return 0;
  
  try {
    const attempts = JSON.parse(attemptsData);
    // Reset if attempts are older than lockout time
    const lockoutDuration = LOCKOUT_TIME_MINUTES * 60 * 1000;
    if (Date.now() - attempts.timestamp > lockoutDuration) {
      localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
      return 0;
    }
    return attempts.count || 0;
  } catch {
    return 0;
  }
}

/**
 * Check if user is authenticated
 */
export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  
  const session = localStorage.getItem(ADMIN_SESSION_KEY);
  if (!session) return false;
  
  try {
    const sessionData = JSON.parse(session);
    const now = Date.now();
    
    // Session expires after configured hours
    const sessionTimeout = SESSION_TIMEOUT_HOURS * 60 * 60 * 1000;
    if (now - sessionData.timestamp > sessionTimeout) {
      logout();
      return false;
    }
    
    return sessionData.authenticated === true;
  } catch {
    return false;
  }
}

/**
 * Authenticate admin with email and password
 * Returns: { success: boolean, message: string, lockedUntil?: number }
 */
export function authenticateAdmin(email: string, password: string): { success: boolean; message: string; lockedUntil?: number } {
  // Check if account is locked
  if (isAccountLocked()) {
    const remainingTime = getRemainingLockoutTime();
    return {
      success: false,
      message: `Compte verrouillé. Réessayez dans ${remainingTime} minute${remainingTime > 1 ? 's' : ''}.`,
      lockedUntil: remainingTime
    };
  }
  
  // Validate inputs
  if (!email || !email.trim()) {
    return {
      success: false,
      message: 'Veuillez entrer votre email'
    };
  }
  
  if (!password || !password.trim()) {
    return {
      success: false,
      message: 'Veuillez entrer votre mot de passe'
    };
  }
  
  // Trim whitespace and convert to lowercase for comparison
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPassword = password.trim();
  
  // Check both email and password
  if (trimmedEmail === ADMIN_EMAIL && trimmedPassword === ADMIN_PASSWORD) {
    // Successful login - clear failed attempts and create session
    clearFailedAttempts();
    
    // Generate a simple session token (in production, use proper JWT)
    const sessionToken = generateSessionToken();
    
    const sessionData = {
      authenticated: true,
      timestamp: Date.now(),
      email: trimmedEmail,
      token: sessionToken
    };
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionData));
    
    return {
      success: true,
      message: 'Connexion réussie'
    };
  } else {
    // Failed login - record attempt
    recordFailedAttempt();
    const attempts = getFailedAttemptCount();
    const remaining = MAX_LOGIN_ATTEMPTS - attempts;
    
    if (remaining <= 0) {
      const lockoutTime = getRemainingLockoutTime();
      return {
        success: false,
        message: `Trop de tentatives échouées. Compte verrouillé pour ${lockoutTime} minute${lockoutTime > 1 ? 's' : ''}.`,
        lockedUntil: lockoutTime
      };
    }
    
    return {
      success: false,
      message: `Email ou mot de passe incorrect. ${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}.`
    };
  }
}

/**
 * Generate a simple session token
 * In production, use proper JWT with secret key
 */
function generateSessionToken(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `${timestamp}-${random}-${ADMIN_EMAIL.substring(0, 5)}`;
}

/**
 * Logout admin
 */
export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

/**
 * Require authentication - redirects to login if not authenticated
 */
export function requireAuth(): boolean {
  if (!isAdminAuthenticated()) {
    return false;
  }
  return true;
}

