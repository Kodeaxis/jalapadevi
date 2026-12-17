import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  KeyRound,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerOwnInquiries } from '../../services/firestoreService';
import { CustomerInquiry } from '../../types/catalog';

interface CustomerProfilePageProps {
  businessName: string;
  onBackToSite: () => void;
  onOpenAdmin: () => void;
  onOpenResetPassword: () => void;
}

export const CustomerProfilePage: React.FC<CustomerProfilePageProps> = ({
  businessName,
  onBackToSite,
  onOpenAdmin,
  onOpenResetPassword,
}) => {
  const {
    user,
    profile,
    isVerifiedAdmin,
    updateCustomerProfile,
    resendVerificationEmail,
    logout,
  } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [city, setCity] = useState(profile?.city || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');
  const [myInquiries, setMyInquiries] = useState<CustomerInquiry[]>([]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setCity(profile.city || '');
      setAddress(profile.address || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchCustomerOwnInquiries(user.uid)
      .then((list) => {
        if (active) setMyInquiries(list);
      })
      .catch(() => {
        // Ignore if none
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await updateCustomerProfile({ displayName, phone, city, address });
      setSavedNotice('Contact details updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#113D2B] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to {businessName}
          </button>

          <div className="flex items-center gap-2.5">
            {isVerifiedAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#113D2B] hover:bg-[#18513A] rounded transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                onBackToSite();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#36423B] bg-white border border-[#DCE3DE] hover:border-[#113D2B] rounded transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAEFEA] pb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded bg-[#F1F6F3] border border-[#DCE3DE] flex items-center justify-center text-[#113D2B]">
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#113D2B]">
                  {profile?.displayName || user.displayName || 'Customer Account'}
                </h1>
                <p className="text-xs text-[#525E57]">
                  {user.email} ·{' '}
                  <span className="font-semibold text-[#113D2B]">
                    {isVerifiedAdmin ? 'Verified Administrator' : 'Customer Account'}
                  </span>
                </p>
              </div>
            </div>

            {!user.emailVerified && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await resendVerificationEmail();
                    setSavedNotice('Verification link sent to your email.');
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Could not send email.');
                  }
                }}
                className="px-3 py-1.5 text-xs font-semibold text-[#C85A10] bg-[#FDF5EE] border border-[#F3D7BE] rounded hover:bg-[#FCECE0] cursor-pointer"
              >
                Verify Email Address
              </button>
            )}
          </div>

          {savedNotice && (
            <div className="p-3 bg-[#F1F6F3] border border-[#C8DCD0] rounded text-xs text-[#113D2B] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="text-sm font-bold text-[#113D2B]">Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded focus:outline-none focus:border-[#113D2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded focus:outline-none focus:border-[#113D2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  City / Municipality
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Kathmandu / Lalitpur"
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded focus:outline-none focus:border-[#113D2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#36423B] mb-1">
                  Street Address / Area
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Sanogaucharan, Kalanki, etc."
                  className="w-full px-3 py-2 text-sm border border-[#D4DDD7] rounded focus:outline-none focus:border-[#113D2B]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenResetPassword}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525E57] hover:text-[#113D2B] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Change / Reset Password
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#D96B1B] hover:bg-[#C85A10] rounded transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Contact Details'}
              </button>
            </div>
          </form>
        </div>

        {/* Customer's own submitted inquiries */}
        <div className="bg-white border border-[#DCE3DE] rounded-lg p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#113D2B]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#113D2B]">My Submitted Inquiries</h2>
          </div>

          {myInquiries.length === 0 ? (
            <p className="text-xs text-[#525E57]">
              You have not submitted any inquiries while signed in yet.
            </p>
          ) : (
            <div className="divide-y divide-[#EAEFEA] border border-[#EAEFEA] rounded">
              {myInquiries.map((inq) => (
                <div key={inq.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#113D2B]">{inq.productName}</p>
                    <p className="text-xs text-[#525E57]">
                      Capacity: {inq.capacity || 'Standard'} · Branch: {inq.branch || 'General'}
                    </p>
                    {inq.message && (
                      <p className="text-xs text-[#36423B] mt-1">{inq.message}</p>
                    )}
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-semibold bg-[#F1F6F3] text-[#113D2B] border border-[#DCE3DE] rounded">
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
