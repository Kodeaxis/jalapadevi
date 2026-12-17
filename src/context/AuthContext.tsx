import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { UserProfile } from '../types/catalog';
import { BLUEPRINT_LIMITS, clampStr } from '../utils/validation';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isVerifiedAdmin: boolean;
  pendingAdminVerification: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName: string,
    phone?: string
  ) => Promise<{ verificationSent: boolean }>;
  sendResetEmail: (email: string) => Promise<void>;
  verifyResetCode: (oobCode: string) => Promise<string>;
  confirmResetWithCode: (oobCode: string, newPassword: string) => Promise<void>;
  applyEmailVerificationCode: (oobCode: string) => Promise<void>;
  changeOwnPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthAndRole: () => Promise<boolean>;
  updateCustomerProfile: (updates: {
    displayName: string;
    phone: string;
    city: string;
    address: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method -> Email/Password). Please use Google Sign-In or enable Email/Password in Firebase Console.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email address or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in or reset your password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In popup was closed before completion.';
    case 'auth/popup-blocked':
      return 'Sign-In popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/expired-action-code':
      return 'This reset or verification link has expired. Please request a new one.';
    case 'auth/invalid-action-code':
      return 'This reset or verification link is invalid or has already been used.';
    case 'auth/requires-recent-login':
      return 'For security, please sign in again before updating your password.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState(false);

  const syncUserAndRole = async (firebaseUser: User | null): Promise<boolean> => {
    if (!firebaseUser) {
      setProfile(null);
      setIsVerifiedAdmin(false);
      return false;
    }

    const uid = firebaseUser.uid;
    const email = (firebaseUser.email || '').trim().toLowerCase();
    const isBootstrapped = email === ADMIN_EMAIL.toLowerCase() && firebaseUser.emailVerified === true;

    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);

      let loadedProfile: UserProfile;
      if (!userSnap.exists()) {
        const newProfile: UserProfile = {
          uid,
          email: clampStr(firebaseUser.email || 'user@example.com', 160),
          displayName: clampStr(firebaseUser.displayName || email.split('@')[0] || 'Customer', BLUEPRINT_LIMITS.DISPLAY_NAME_MAX),
          phone: '',
          city: '',
          address: '',
          role: isBootstrapped ? 'admin' : 'customer',
        };
        await setDoc(userRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        loadedProfile = newProfile;
      } else {
        const data = userSnap.data() as UserProfile;
        loadedProfile = {
          uid: data.uid || uid,
          email: data.email || firebaseUser.email || '',
          displayName: data.displayName || firebaseUser.displayName || '',
          phone: data.phone || '',
          city: data.city || '',
          address: data.address || '',
          role: data.role === 'admin' ? 'admin' : 'customer',
        };
      }

      // If verified bootstrapped admin, ensure trusted /admins/{uid} registry doc exists
      let adminVerified = false;
      if (firebaseUser.emailVerified) {
        const adminRef = doc(db, 'admins', uid);
        if (isBootstrapped) {
          const adminSnap = await getDoc(adminRef);
          if (!adminSnap.exists()) {
            await setDoc(adminRef, {
              uid,
              email: firebaseUser.email || ADMIN_EMAIL,
              role: 'admin',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          if (loadedProfile.role !== 'admin') {
            await updateDoc(userRef, {
              role: 'admin',
              updatedAt: serverTimestamp(),
            });
            loadedProfile = { ...loadedProfile, role: 'admin' };
          }
          adminVerified = true;
        } else {
          // Check server-side /admins/{uid} registry
          try {
            const adminSnap = await getDoc(adminRef);
            adminVerified = adminSnap.exists() && adminSnap.data()?.role === 'admin';
          } catch {
            adminVerified = false;
          }
        }
      }

      setProfile(loadedProfile);
      setIsVerifiedAdmin(adminVerified);
      return adminVerified;
    } catch (error) {
      // Do not crash app on auth sync error if transient, but log structured error
      console.error('Auth profile sync warning:', error);
      setIsVerifiedAdmin(false);
      return false;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await syncUserAndRole(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    await syncUserAndRole(cred.user);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await syncUserAndRole(cred.user);
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    displayName: string,
    phone = ''
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const safeName = clampStr(displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) || 'Customer';
    await updateProfile(cred.user, { displayName: safeName });

    // Create customer profile strictly with role: 'customer' (server rules also reject admin self-assignment)
    const userRef = doc(db, 'users', cred.user.uid);
    try {
      await setDoc(userRef, {
        uid: cred.user.uid,
        email: clampStr(cred.user.email || email.trim(), 160),
        displayName: safeName,
        phone: clampStr(phone, BLUEPRINT_LIMITS.PHONE_MAX),
        city: '',
        address: '',
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${cred.user.uid}`);
    }

    let verificationSent = false;
    try {
      await sendEmailVerification(cred.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }

    await syncUserAndRole(cred.user);
    return { verificationSent };
  };

  const sendResetEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const verifyResetCode = async (oobCode: string) => {
    return verifyPasswordResetCode(auth, oobCode);
  };

  const confirmResetWithCode = async (oobCode: string, newPassword: string) => {
    await confirmPasswordReset(auth, oobCode, newPassword);
  };

  const applyEmailVerificationCode = async (oobCode: string) => {
    await applyActionCode(auth, oobCode);
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser(auth.currentUser);
      await syncUserAndRole(auth.currentUser);
    }
  };

  const changeOwnPassword = async (currentPassword: string, newPassword: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('No email-authenticated user is currently signed in.');
    }
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    await reauthenticateWithCredential(currentUser, credential);
    await updatePassword(currentUser, newPassword);
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) {
      throw new Error('Please sign in first to resend the verification email.');
    }
    await sendEmailVerification(auth.currentUser);
  };

  const refreshAuthAndRole = async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    return syncUserAndRole(auth.currentUser);
  };

  const updateCustomerProfile = async (updates: {
    displayName: string;
    phone: string;
    city: string;
    address: string;
  }) => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('You must be signed in to update your profile.');
    const path = `users/${currentUser.uid}`;
    try {
      const safeName = clampStr(updates.displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: safeName,
        phone: clampStr(updates.phone, BLUEPRINT_LIMITS.PHONE_MAX),
        city: clampStr(updates.city, BLUEPRINT_LIMITS.CITY_MAX),
        address: clampStr(updates.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
        updatedAt: serverTimestamp(),
      });
      if (safeName && safeName !== currentUser.displayName) {
        await updateProfile(currentUser, { displayName: safeName });
      }
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: safeName,
              phone: clampStr(updates.phone, BLUEPRINT_LIMITS.PHONE_MAX),
              city: clampStr(updates.city, BLUEPRINT_LIMITS.CITY_MAX),
              address: clampStr(updates.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
            }
          : null
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setIsVerifiedAdmin(false);
  };

  const pendingAdminVerification = Boolean(
    user &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      !user.emailVerified
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isVerifiedAdmin,
        pendingAdminVerification,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendResetEmail,
        verifyResetCode,
        confirmResetWithCode,
        applyEmailVerificationCode,
        changeOwnPassword,
        resendVerificationEmail,
        refreshAuthAndRole,
        updateCustomerProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
