import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  FolderTree,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PageMeta } from '../../components/PageMeta';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const {
    firebaseUser,
    dbUser,
    isAuthenticated,
    loading,
    authError,
    authStatus,
    signInWithPassword,
    setupAdminPassword,
    signInWithGoogle,
    logout,
  } = useAuth();

  const [email, setEmail] = useState('thezapkrish@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<'login' | 'setup'>('login');

  useEffect(() => {
    if (authStatus?.adminEmail) {
      setEmail(authStatus.adminEmail);
    }
    if (authStatus?.needsSetup) {
      setMode('setup');
    } else {
      setMode('login');
    }
  }, [authStatus]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Please enter your email and password.');
      return;
    }

    if (mode === 'setup') {
      if (password.length < 6) {
        setLocalError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await setupAdminPassword(email.trim(), password);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      await signInWithPassword(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F0E6] flex items-center justify-center p-6">
        <div className="glass-card px-8 py-6 text-sm font-medium text-[#70452F]">
          Checking admin session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const displayedError = localError || authError;
    return (
      <div className="min-h-screen bg-[#F7F0E6] flex items-center justify-center p-5">
        <PageMeta
          title="Admin Sign-In – Khuwa Bakery"
          description="Sign in to manage Khuwa Bakery products, orders, gallery, and website settings."
        />
        <div className="glass-card max-w-md w-full p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-2">
            <img
              src="/assets/khuwa/logo-khuwa.png"
              alt="Khuwa Bakery logo"
              className="w-16 h-16 mx-auto object-contain"
            />
            <h1 className="font-display text-3xl font-semibold text-[#30221D]">
              Khuwa Bakery Admin
            </h1>
            <p className="text-sm text-[#30221D]/75 leading-relaxed">
              {mode === 'setup'
                ? 'First-time setup: set the owner admin password to unlock order review and content editing.'
                : 'Sign in with your administrator credentials to review orders and update website content.'}
            </p>
          </div>

          {authStatus?.needsSetup && (
            <div className="grid grid-cols-2 rounded-xl bg-[#EFE3D0]/70 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('setup');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-colors ${
                  mode === 'setup'
                    ? 'bg-[#70452F] text-[#FFFDF8]'
                    : 'text-[#30221D]/75 hover:text-[#30221D]'
                }`}
              >
                First-Time Setup
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLocalError(null);
                }}
                className={`py-2 rounded-lg transition-colors ${
                  mode === 'login'
                    ? 'bg-[#70452F] text-[#FFFDF8]'
                    : 'text-[#30221D]/75 hover:text-[#30221D]'
                }`}
              >
                Admin Sign In
              </button>
            </div>
          )}

          {displayedError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
              {displayedError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#70452F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="thezapkrish@gmail.com"
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] pl-10 pr-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
              >
                {mode === 'setup' ? 'Create Admin Password' : 'Password'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#70452F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] pl-10 pr-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>
            </div>

            {mode === 'setup' && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#70452F]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter admin password"
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] pl-10 pr-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50 transition-colors"
            >
              {submitting
                ? mode === 'setup'
                  ? 'Saving Admin Credentials...'
                  : 'Signing In...'
                : mode === 'setup'
                  ? 'Save Password & Enter Admin Portal'
                  : 'Sign In to Admin Dashboard'}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#70452F]/15" />
            <span className="shrink mx-3 text-xs text-[#30221D]/50">or</span>
            <div className="flex-grow border-t border-[#70452F]/15" />
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full px-5 py-3 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-[#30221D] text-sm font-semibold hover:bg-[#EFE3D0]/50 transition-colors"
          >
            Sign in with Google
          </button>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#70452F] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Khuwa Bakery Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (dbUser && dbUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F7F0E6] flex items-center justify-center p-5">
        <div className="glass-card max-w-md w-full p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#30221D]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#30221D]/75">
            Signed in as <span className="font-semibold">{dbUser.email}</span>, which does not
            have owner administrator permissions.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl border border-[#70452F]/25 text-sm font-semibold text-[#30221D]"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-4 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E6] text-[#30221D]">
      <PageMeta
        title="Admin Dashboard – Khuwa Bakery"
        description="Manage Khuwa Bakery catalog, orders, gallery, reviews, and settings."
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 xl:col-span-2 glass-card p-4 sm:p-5 space-y-6 lg:sticky lg:top-6">
            <div className="px-2">
              <Link to="/" className="inline-flex items-center gap-2 font-display text-xl font-semibold text-[#30221D]">
                <img
                  src="/assets/khuwa/logo-khuwa.png"
                  alt=""
                  className="w-7 h-7 object-contain shrink-0"
                />
                <span>Khuwa Bakery</span>
              </Link>
              <p className="text-xs text-[#70452F] mt-0.5 truncate">
                {dbUser?.email || firebaseUser?.email}
              </p>
            </div>

            <nav aria-label="Admin navigation" className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#70452F] text-[#FFFDF8]'
                          : 'text-[#30221D]/80 hover:bg-[#F7F0E6]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#70452F]/10 flex lg:flex-col gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#70452F] hover:bg-[#F7F0E6]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                View Website
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#30221D]/70 hover:bg-[#F7F0E6]"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main Workspace */}
          <main className="lg:col-span-9 xl:col-span-10 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
