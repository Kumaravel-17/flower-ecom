"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { authApi, type AuthUser } from "../../lib/api";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import { AdminDataProvider } from "../_lib/store";
import { Button, Card, Field, Icon, Input, Modal, ToastProvider, useToast, type IconName } from "./ui";

export type AdminSection = "dashboard" | "orders" | "products" | "customers" | "content";

export const NAV_ITEMS: { id: AdminSection; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "orders", label: "Orders", icon: "orders" },
  { id: "products", label: "Products", icon: "products" },
  { id: "customers", label: "Customers", icon: "customers" },
  { id: "content", label: "Site content", icon: "content" },
];

export function sectionHref(id: AdminSection) {
  return id === "dashboard" ? "/admin" : `/admin?section=${id}`;
}

export function parseSection(raw: string | null): AdminSection {
  if (raw === "inventory") return "products"; // old name
  if (raw === "site") return "content"; // old name
  return NAV_ITEMS.some((n) => n.id === raw) ? (raw as AdminSection) : "dashboard";
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active: AdminSection = pathname.startsWith("/admin/orders") ? "orders" : parseSection(params.get("section"));

  return (
    <nav className="space-y-0.5">
      {NAV_ITEMS.map((item) => {
        const isActive = item.id === active;
        return (
          <Link
            key={item.id}
            href={sectionHref(item.id)}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? "bg-pink-50 text-[#b90064]" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            <Icon name={item.icon} className={`w-[18px] h-[18px] ${isActive ? "" : "text-stone-400"}`} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await authApi.changePassword(currentPassword, newPassword, confirmPassword);
      toast("Password changed");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Change password"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={saving} onClick={submit}>
            {saving ? "Saving…" : "Update password"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Current password">
          <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </Field>
        <Field label="New password" hint="8+ chars with uppercase, lowercase, number, and symbol.">
          <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </Field>
        <Field label="Confirm new password">
          <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        </Field>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      </form>
    </Modal>
  );
}

function Sidebar({
  user,
  onLogout,
  onChangePassword,
  onNavigate,
}: {
  user: AuthUser;
  onLogout: () => void;
  onChangePassword: () => void;
  onNavigate?: () => void;
}) {
  const { config } = useSiteConfig();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-50 text-lg">{config.brand.logoEmoji}</div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-900">{config.brand.name}</p>
          <p className="text-xs text-stone-500">Store admin</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Manage</p>
        <Suspense fallback={null}>
          <NavLinks onNavigate={onNavigate} />
        </Suspense>
      </div>
      <div className="space-y-1 border-t border-stone-100 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
        >
          <Icon name="store" className="w-[18px] h-[18px] text-stone-400" />
          View storefront
          <Icon name="external" className="ml-auto w-3.5 h-3.5 text-stone-400" />
        </a>
        <div className="rounded-lg bg-stone-50 px-3 py-2">
          <p className="truncate text-xs font-semibold text-stone-800">{user.name}</p>
          <p className="truncate text-[11px] text-stone-500">{user.email}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onChangePassword}
              className="text-[11px] font-semibold text-[#b90064] hover:underline"
            >
              Password
            </button>
            <span className="text-stone-300">·</span>
            <button
              type="button"
              onClick={onLogout}
              className="text-[11px] font-semibold text-stone-600 hover:text-rose-600 hover:underline"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminAuthScreen({
  initialUser,
  onAuthenticated,
  onLogout,
}: {
  initialUser: AuthUser | null;
  onAuthenticated: (user: AuthUser) => void;
  onLogout: () => void;
}) {
  const { config } = useSiteConfig();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await authApi.login(email, password)
          : await authApi.register(name, email, password);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  if (initialUser && initialUser.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
        <Card className="w-full max-w-md p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Icon name="alert" className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-semibold text-stone-900">Admin access required</h1>
          <p className="text-sm text-stone-600">
            Signed in as <span className="font-semibold">{initialUser.email}</span> (role: <code>{initialUser.role}</code>).
            Set <code>role: &quot;admin&quot;</code> for this user in MongoDB, then sign in again.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Link href="/" className="inline-flex h-10 items-center rounded-lg border border-stone-200 px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50">
              Back to store
            </Link>
            <Button variant="primary" onClick={onLogout}>
              Sign out
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-50 text-xl">
            {config.brand.logoEmoji}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-stone-900">{config.brand.name} Admin</h1>
            <p className="text-xs text-stone-500">
              {mode === "login" ? "Sign in to manage products, content, and images." : "Create an account."}
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <Field label="Name">
              <Input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
            </Field>
          )}
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus={mode === "login"} />
          </Field>
          <Field label="Password">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          <Button type="submit" variant="primary" disabled={loading} className="w-full">
            {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-stone-500">
          <button
            type="button"
            className="font-semibold text-[#b90064] hover:underline"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError(null);
            }}
          >
            {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
          </button>
          <Link href="/" className="hover:text-stone-800 hover:underline">
            Storefront
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const { config } = useSiteConfig();

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-stone-50 px-6"
        role="status"
        aria-busy="true"
        aria-label="Checking session"
      >
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-[#b90064] animate-spin" />
          {config.brand.logoEmoji && (
            <span className="text-xl" aria-hidden>
              {config.brand.logoEmoji}
            </span>
          )}
        </div>
        <p className="text-sm font-medium text-stone-500">Checking session…</p>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <ToastProvider>
        <AdminAuthScreen
          initialUser={user}
          onAuthenticated={setUser}
          onLogout={() => void handleLogout()}
        />
      </ToastProvider>
    );
  }

  return (
    <AdminDataProvider>
      <ToastProvider>
        <div className="min-h-screen bg-stone-50 text-stone-900">
          {/* Desktop sidebar */}
          <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-stone-200 bg-white lg:block print:!hidden">
            <Sidebar
              user={user}
              onLogout={() => void handleLogout()}
              onChangePassword={() => setPasswordModalOpen(true)}
            />
          </aside>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-stone-900/40" onClick={() => setMobileOpen(false)} />
              <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
                <Sidebar
                  user={user}
                  onLogout={() => void handleLogout()}
                  onChangePassword={() => {
                    setMobileOpen(false);
                    setPasswordModalOpen(true);
                  }}
                  onNavigate={() => setMobileOpen(false)}
                />
              </aside>
            </div>
          )}

          <div className="lg:pl-60 print:!pl-0">
            {/* Mobile top bar */}
            <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur lg:hidden print:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
                aria-label="Open menu"
              >
                <Icon name="menu" />
              </button>
              <span className="text-lg">{config.brand.logoEmoji}</span>
              <span className="text-sm font-semibold">{config.brand.name} admin</span>
            </header>

            <main className="mx-auto max-w-[1680px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
          </div>

          {passwordModalOpen && <ChangePasswordModal onClose={() => setPasswordModalOpen(false)} />}
        </div>
      </ToastProvider>
    </AdminDataProvider>
  );
}
