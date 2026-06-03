import { useEffect, useState, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ShieldCheck, Activity, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { listAdmins, getAuditLog } from "@/lib/security.functions";

export const Route = createFileRoute("/admin/security")({
  errorComponent: ({ error }) => (
    <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm">
      Could not load the security center. {error?.message ?? ""}
    </div>
  ),
  component: AdminSecurity,
});

type Admin = {
  userId: string;
  email: string | null;
  displayName: string | null;
  mustChangePassword: boolean;
  lastSignInAt: string | null;
  adminSince: string;
};

type AuditEntry = {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  target: string | null;
  metadata: unknown;
  created_at: string;
};

function AdminSecurity() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [auditPage, setAuditPage] = useState(0);
  const [auditTotal, setAuditTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const fetchAdmins = useServerFn(listAdmins);
  const fetchAudit = useServerFn(getAuditLog);

  const [err, setErr] = useState<string | null>(null);

  const AUDIT_PAGE_SIZE = 50;
  const totalAuditPages = Math.ceil(auditTotal / AUDIT_PAGE_SIZE);

  const loadAuditPage = useCallback(
    async (page: number) => {
      try {
        const result = await fetchAudit({ data: { page, pageSize: AUDIT_PAGE_SIZE } });
        setEntries(result.entries as AuditEntry[]);
        setAuditTotal(result.total);
        setAuditPage(page);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not load audit log.");
      }
    },
    [fetchAudit]
  );

  useEffect(() => {
    (async () => {
      try {
        const adminsResult = await fetchAdmins();
        setAdmins(adminsResult.admins as Admin[]);
        // Load first page of audit log
        await loadAuditPage(0);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not load security data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [fetchAdmins, loadAuditPage]);

  if (loading) {
    return (
      <div className="grid place-items-center py-16">
        <Loader2 className="size-6 animate-spin text-gold" />
      </div>
    );
  }
  if (err) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm">
        {err}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <div className="flex items-center gap-2 text-gold">
          <ShieldCheck className="size-4" />
          <p className="text-[10px] uppercase tracking-luxe">Posture</p>
        </div>
        <h2 className="mt-2 font-serif text-2xl">Security center</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage admin access, review activity, and rotate credentials. Seeded
          credentials are never displayed here — only the account owner can
          change their own password.
        </p>
      </section>

      <section className="rounded-md border border-border/60 bg-card/50 p-6">
        <div className="mb-4 flex items-center gap-2 text-gold">
          <Users className="size-4" />
          <p className="text-[10px] uppercase tracking-wide-2">Admins ({admins.length})</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left">Email</th>
                <th className="px-3 py-2 text-left">Display name</th>
                <th className="px-3 py-2 text-left">Admin since</th>
                <th className="px-3 py-2 text-left">Last sign-in</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {admins.map((a) => (
                <tr key={a.userId}>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {a.email ?? "—"}
                  </td>
                  <td className="px-3 py-2.5">{a.displayName ?? "—"}</td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">
                    {new Date(a.adminSince).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">
                    {a.lastSignInAt
                      ? new Date(a.lastSignInAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="px-3 py-2.5">
                    {a.mustChangePassword ? (
                      <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[10px] uppercase tracking-wide-2 text-gold">
                        Must rotate
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
                        OK
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-md border border-border/60 bg-card/50 p-6">
        <div className="mb-4 flex items-center gap-2 text-gold">
          <Activity className="size-4" />
          <p className="text-[10px] uppercase tracking-wide-2">
            Audit log ({auditTotal})
          </p>
        </div>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : (
          <>
            <ul className="divide-y divide-border/60">
              {entries.map((e) => (
                <li key={e.id} className="grid grid-cols-[1fr_auto] gap-2 py-3 text-sm">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wide-2 text-gold">
                      {e.action}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {e.actor_email ?? e.actor_id ?? "system"}
                      {e.target ? ` → ${e.target}` : ""}
                    </p>
                  </div>
                  <p className="text-right text-[10px] uppercase tracking-wide-2 text-muted-foreground">
                    {new Date(e.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
            
            {/* Pagination controls */}
            {totalAuditPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4">
                <button
                  disabled={auditPage === 0}
                  onClick={() => loadAuditPage(auditPage - 1)}
                  className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-3 py-1.5 text-[10px] uppercase tracking-wide-2 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="size-3" /> Previous
                </button>
                <span className="text-xs text-muted-foreground">
                  Page {auditPage + 1} of {totalAuditPages}
                </span>
                <button
                  disabled={auditPage >= totalAuditPages - 1}
                  onClick={() => loadAuditPage(auditPage + 1)}
                  className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-3 py-1.5 text-[10px] uppercase tracking-wide-2 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight className="size-3" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
