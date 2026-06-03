import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ShieldCheck, KeyRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  rotateOwnPassword,
  signOutEverywhere,
  getSecurityStatus,
} from "@/lib/security.functions";

export const Route = createFileRoute("/account/security")({
  head: () => ({
    meta: [
      { title: "Account Security · Watches by M.S" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-2xl px-5 pt-32">
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm">
        Could not load your security settings. {error?.message ?? ""}
      </div>
    </div>
  ),
  component: SecurityPage,
});

function SecurityPage() {
  const [loading, setLoading] = useState(true);
  const [mustChange, setMustChange] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const rotate = useServerFn(rotateOwnPassword);
  const signOutAll = useServerFn(signOutEverywhere);
  const status = useServerFn(getSecurityStatus);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigate({ to: "/auth" });
        return;
      }
      try {
        const s = await status();
        setMustChange(s.mustChangePassword);
      } catch {
        // swallow — generic page
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate, status]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw !== pw2) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await rotate({ data: { newPassword: pw } });
      toast.success("Password updated.");
      setPw("");
      setPw2("");
      setMustChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-[60svh] place-items-center pt-32">
        <Loader2 className="size-6 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-28 pt-32 lg:pt-40">
      <div className="flex items-center gap-3 text-gold">
        <ShieldCheck className="size-5" />
        <p className="text-[10px] uppercase tracking-luxe">Account Security</p>
      </div>
      <h1 className="mt-3 font-serif text-3xl">Protect your account</h1>

      {mustChange && (
        <div className="mt-6 rounded-md border border-gold/60 bg-gold/10 p-4 text-sm">
          For your security, please choose a new password before continuing to
          the admin desk.
        </div>
      )}

      <form
        onSubmit={submit}
        className="mt-8 space-y-5 rounded-md border border-border/60 bg-card/80 p-7"
      >
        <div className="flex items-center gap-2 text-gold">
          <KeyRound className="size-4" />
          <p className="text-[10px] uppercase tracking-wide-2">Change password</p>
        </div>
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-wide-2 text-muted-foreground">
            New password
          </label>
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            minLength={12}
            required
            placeholder="At least 12 characters · mixed case, number, symbol"
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-wide-2 text-muted-foreground">
            Confirm new password
          </label>
          <input
            type="password"
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            minLength={12}
            required
            className="input-field"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-sm bg-gold py-3.5 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          Update password
        </button>
      </form>

      <div className="mt-8 rounded-md border border-border/60 bg-card/50 p-7">
        <div className="flex items-center gap-2 text-gold">
          <LogOut className="size-4" />
          <p className="text-[10px] uppercase tracking-wide-2">Active sessions</p>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Lost a device? Sign out everywhere to revoke every active session for
          this account.
        </p>
        <button
          onClick={async () => {
            try {
              await signOutAll();
              await supabase.auth.signOut();
              toast.message("All sessions signed out.");
              navigate({ to: "/auth" });
            } catch (err) {
              toast.error(
                err instanceof Error ? err.message : "Could not sign out sessions.",
              );
            }
          }}
          className="mt-5 rounded-sm border border-border/60 px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
        >
          Sign out everywhere
        </button>
      </div>
    </div>
  );
}
