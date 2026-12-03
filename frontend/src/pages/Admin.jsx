import { useEffect, useState, useCallback, useMemo } from "react";
import {
  ShieldCheck,
  Pencil,
  Activity,
  Search,
  Building2,
  CheckCircle2,
  Clock,
  PhoneCall,
  ScrollText,
  Users,
} from "lucide-react";
import api from "../lib/api";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import StatCard from "../components/StatCard";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { inputClass } from "../lib/inputStyles";

const nf = new Intl.NumberFormat("en-IN");

function extractError(err) {
  const d = err?.response?.data;
  if (err?.response?.status === 403) return "You don't have platform admin access.";
  if (d) {
    if (d.message) return d.message;
    if (typeof d.error === "string" && d.error) return d.error;
    if (d.detail) return Array.isArray(d.detail) ? d.detail.map((x) => x.msg).join(", ") : d.detail;
  }
  return "Could not reach the server.";
}

function normalizeDiagnostics(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    return Object.entries(raw).map(([name, info]) => ({
      name,
      status: info?.ok ? "ok" : "warn",
      detail: info?.message || "",
    }));
  }
  return [];
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState("clients"); // clients | audit | demos | diagnostics
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState(null);
  const [busyReq, setBusyReq] = useState(null);

  // Clients filter/search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Edit modal state
  const [selected, setSelected] = useState(null);
  const [planKey, setPlanKey] = useState("");
  const [allowance, setAllowance] = useState("");
  const [numberLimit, setNumberLimit] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("active");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Diagnostics
  const [diag, setDiag] = useState([]);
  const [diagLoading, setDiagLoading] = useState(false);

  // Audit logs
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditAction, setAuditAction] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);

  // Demo leads
  const [demoLeads, setDemoLeads] = useState([]);
  const [demoLoading, setDemoLoading] = useState(false);

  const runDiagnostics = async () => {
    setDiagLoading(true);
    try {
      const res = await api.get("/admin/diagnostics");
      if (res.data?.success) setDiag(normalizeDiagnostics(res.data.data));
    } catch (err) {
      setBanner({ type: "error", text: extractError(err) });
    } finally {
      setDiagLoading(false);
    }
  };

  const loadAuditLogs = useCallback(async (actionFilter = "") => {
    setAuditLoading(true);
    try {
      const params = { limit: 100, offset: 0 };
      if (actionFilter.trim()) params.action = actionFilter.trim();
      const res = await api.get("/admin/audit-logs", { params });
      if (res.data?.success) {
        setAuditLogs(res.data.data?.items || []);
        setAuditTotal(res.data.data?.total || 0);
      }
    } catch (err) {
      setBanner({ type: "error", text: extractError(err) });
    } finally {
      setAuditLoading(false);
    }
  }, []);

  const loadDemoLeads = useCallback(async () => {
    setDemoLoading(true);
    try {
      const res = await api.get("/admin/demo-requests");
      if (res.data?.success) setDemoLeads(res.data.data || []);
    } catch (err) {
      setBanner({ type: "error", text: extractError(err) });
    } finally {
      setDemoLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [tRes, pRes, rRes] = await Promise.all([
        api.get("/admin/tenants"),
        api.get("/admin/plans"),
        api.get("/admin/upgrade-requests"),
      ]);
      if (tRes.data?.success) setTenants(tRes.data.data || []);
      if (pRes.data?.success) setPlans(pRes.data.data || []);
      if (rRes.data?.success) setRequests(rRes.data.data || []);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (activeTab === "audit" && auditLogs.length === 0) loadAuditLogs(auditAction);
    if (activeTab === "demos" && demoLeads.length === 0) loadDemoLeads();
    if (activeTab === "diagnostics" && diag.length === 0) runDiagnostics();
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const resolveRequest = async (id, action) => {
    setBusyReq(id);
    setBanner(null);
    try {
      const res = await api.put(`/admin/upgrade-requests/${id}`, { action });
      if (res.data?.success) {
        setBanner({ type: "success", text: `Request ${action === "approve" ? "approved" : "rejected"}.` });
        load();
      } else {
        setBanner({ type: "error", text: res.data?.message || "Could not update request." });
      }
    } catch (err) {
      setBanner({ type: "error", text: extractError(err) });
    } finally {
      setBusyReq(null);
    }
  };

  const updateStatus = async (id, newStatus) => {
    setBanner(null);
    try {
      const res = await api.put(`/admin/tenants/${id}/status`, { status: newStatus });
      if (res.data?.success) {
        setBanner({ type: "success", text: `Tenant status updated to ${newStatus}.` });
        load();
      } else {
        setBanner({ type: "error", text: res.data?.message || "Could not update status." });
      }
    } catch (err) {
      setBanner({ type: "error", text: extractError(err) });
    }
  };

  const openEdit = (row) => {
    setFormError("");
    const validKeys = new Set(plans.map((p) => p.key));
    const initialKey = validKeys.has(row.subscription) ? row.subscription : (plans[0]?.key || "starter");
    setPlanKey(initialKey);
    setAllowance(row.customAllowance ? String(row.customAllowance) : "");
    setNumberLimit(row.numberLimit ? String(row.numberLimit) : "");
    setSelectedStatus(row.status || "active");
    setSelected(row);
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    setFormError("");
    const parsedCalls = allowance.trim() === "" ? 0 : parseInt(allowance, 10);
    if (allowance.trim() !== "" && (Number.isNaN(parsedCalls) || parsedCalls < 0)) {
      setFormError("Custom call allowance must be a positive number, or blank to use plan default.");
      setSaving(false);
      return;
    }
    const parsedNumbers = numberLimit.trim() === "" ? 0 : parseInt(numberLimit, 10);
    if (numberLimit.trim() !== "" && (Number.isNaN(parsedNumbers) || parsedNumbers < 0)) {
      setFormError("Custom phone number limit must be a positive number, or blank to use plan default.");
      setSaving(false);
      return;
    }
    try {
      const planBody = {
        monthly_call_limit: parsedCalls,
        number_limit: parsedNumbers,
      };
      if (plans.some((p) => p.key === planKey)) {
        planBody.subscription = planKey;
      }
      const planPromise = api.put(`/admin/tenants/${selected.id}/plan`, planBody);
      const statusPromise = (selectedStatus !== selected.status)
        ? api.put(`/admin/tenants/${selected.id}/status`, { status: selectedStatus })
        : Promise.resolve({ data: { success: true } });

      const [pRes, sRes] = await Promise.all([planPromise, statusPromise]);
      if (pRes.data?.success && sRes.data?.success) {
        setBanner({ type: "success", text: `Updated ${selected.name}.` });
        setSelected(null);
        load();
      } else {
        setFormError(pRes.data?.message || sRes.data?.message || "Could not update client.");
      }
    } catch (err) {
      setFormError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredTenants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tenants.filter((t) => {
      const matchesStatus = statusFilter === "all" || (t.status || "active") === statusFilter;
      const matchesQuery =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.industry || "").toLowerCase().includes(q) ||
        (t.planName || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [tenants, searchQuery, statusFilter]);

  const kpis = useMemo(() => {
    const active = tenants.filter((t) => (t.status || "active") === "active").length;
    const pending = tenants.filter((t) => t.status === "pending").length;
    const totalCalls = tenants.reduce((acc, t) => acc + (t.callsUsed || 0), 0);
    return { total: tenants.length, active, pending, totalCalls };
  }, [tenants]);

  const clientColumns = [
    { key: "name", header: "Business" },
    { key: "industry", header: "Industry", render: (r) => r.industry || "—" },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const s = r.status || "active";
        const tone = s === "active" ? "success" : s === "pending" ? "warning" : "danger";
        return <Badge tone={tone}>{s}</Badge>;
      },
    },
    { key: "planName", header: "Plan", render: (r) => <Badge tone="neutral">{r.planName}</Badge> },
    {
      key: "monthlyCallLimit",
      header: "Allowance",
      render: (r) => (
        <span className="flex items-center gap-2">
          {nf.format(r.monthlyCallLimit)}/mo
          {r.customAllowance ? <Badge tone="warning">custom</Badge> : null}
        </span>
      ),
    },
    { key: "numberLimit", header: "Numbers", render: (r) => (r.numberLimit ? `${r.numberLimit} (custom)` : "Plan default") },
    { key: "callsUsed", header: "Used (mo)", render: (r) => `${nf.format(r.callsUsed)} / ${nf.format(r.monthlyCallLimit)}` },
    { key: "teamSize", header: "Team", render: (r) => r.teamSize ?? 0 },
    { key: "createdAt", header: "Joined", render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—") },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>
          <Pencil className="h-3.5 w-3.5" /> Edit
        </Button>
      ),
    },
  ];

  const auditColumns = [
    {
      key: "created_at",
      header: "Time",
      render: (r) => (r.created_at ? new Date(r.created_at).toLocaleString() : "—"),
    },
    { key: "actor_email", header: "Actor", render: (r) => r.actor_email || "system" },
    { key: "action", header: "Action", render: (r) => <Badge tone="neutral">{r.action}</Badge> },
    {
      key: "outcome",
      header: "Outcome",
      render: (r) => (
        <Badge tone={r.outcome === "failure" ? "danger" : "success"}>{r.outcome || "success"}</Badge>
      ),
    },
    {
      key: "detail",
      header: "Details",
      render: (r) => (
        <span className="block max-w-md truncate font-mono text-xs text-[#64748B] dark:text-[#A1A1AA]">
          {r.detail ? JSON.stringify(r.detail) : "—"}
        </span>
      ),
    },
  ];

  const demoColumns = [
    { key: "name", header: "Name" },
    { key: "phone", header: "Phone" },
    { key: "email", header: "Email", render: (r) => r.email || "—" },
    { key: "note", header: "Note", render: (r) => r.note || "—" },
    {
      key: "status",
      header: "Status",
      render: (r) => <Badge tone={r.status === "new" ? "info" : "neutral"}>{r.status || "new"}</Badge>,
    },
    {
      key: "createdAt",
      header: "Requested",
      render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleString() : "—"),
    },
  ];

  const tabs = [
    { id: "clients", label: "Clients", icon: Building2 },
    { id: "audit", label: "Audit Logs", icon: ScrollText },
    { id: "demos", label: "Demo Leads", icon: Users },
    { id: "diagnostics", label: "Diagnostics", icon: Activity },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-0.5">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-[#007BA7]" />
            <h1 className="text-[26px] font-semibold text-[#0F172A] dark:text-[#F5F7FA] tracking-tight leading-[32px]">
              Platform Admin
            </h1>
          </div>
          <p className="text-[13.5px] text-[#475569] dark:text-[#A1A1AA] mt-1 leading-[20px]">
            Manage client subscriptions, approvals, security audit logs, and system health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <Button
                key={t.id}
                variant={active ? "primary" : "secondary"}
                size="sm"
                onClick={() => setActiveTab(t.id)}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </Button>
            );
          })}
        </div>
      </div>

      {banner && (
        <div
          className={`flex items-start justify-between gap-3 rounded-[14px] border p-4 text-sm ${
            banner.type === "error"
              ? "border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20 text-red-800 dark:text-red-300"
              : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300"
          }`}
        >
          <span>{banner.text}</span>
          <button className="text-xs font-medium opacity-70 hover:opacity-100" onClick={() => setBanner(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Platform KPI Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Clinics" value={loading ? "…" : kpis.total} icon={Building2} tone="light" />
        <StatCard title="Active Clinics" value={loading ? "…" : kpis.active} icon={CheckCircle2} tone="light" />
        <StatCard title="Pending Approval" value={loading ? "…" : kpis.pending} icon={Clock} tone="light" />
        <StatCard title="Calls This Month" value={loading ? "…" : nf.format(kpis.totalCalls)} icon={PhoneCall} tone="light" />
      </section>

      {error && (
        <div className="rounded-[14px] border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20 p-4 text-sm text-red-800 dark:text-red-300">
          {error}
        </div>
      )}

      {/* TAB: CLIENTS */}
      {activeTab === "clients" && !error && (
        <div className="flex flex-col gap-5">
          {tenants.some((t) => t.status === "pending") && (
            <section className="clarivo-panel p-5 border-amber-300/70 dark:border-amber-700/50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-500" />
                <h2 className="text-[17px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">
                  Pending tenant approvals
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#A1A1AA]">
                New signups awaiting verification before their agents can receive or make calls.
              </p>
              <div className="mt-4 space-y-3">
                {tenants
                  .filter((t) => t.status === "pending")
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-col gap-3 rounded-[14px] border border-[#E4E8EE] dark:border-[#252A30] bg-white/70 dark:bg-[#111315] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F5F7FA]">{t.name}</p>
                        <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
                          Industry: {t.industry || "General"} · Joined{" "}
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "recently"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => updateStatus(t.id, "active")}>
                          Approve
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => updateStatus(t.id, "suspended")}>
                          Suspend
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {requests.some((r) => r.status === "pending") && (
            <section className="clarivo-panel p-5">
              <h2 className="text-[17px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">
                Pending upgrade requests
              </h2>
              <div className="mt-4 space-y-3">
                {requests
                  .filter((r) => r.status === "pending")
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-col gap-3 rounded-[14px] border border-[#E4E8EE] dark:border-[#252A30] bg-white/70 dark:bg-[#111315] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F5F7FA]">{r.business}</p>
                        <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
                          {r.currentPlan || "—"} →{" "}
                          <span className="font-medium text-[#0F172A] dark:text-[#F5F7FA]">
                            {r.requestedPlanName}
                          </span>
                          {r.createdAt ? ` · ${new Date(r.createdAt).toLocaleDateString()}` : ""}
                        </p>
                        {r.note && <p className="mt-1 text-xs italic text-[#64748B] dark:text-[#A1A1AA]">{r.note}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" disabled={busyReq === r.id} onClick={() => resolveRequest(r.id, "approve")}>
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busyReq === r.id}
                          onClick={() => resolveRequest(r.id, "reject")}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">Clients</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search business or plan..."
                  className={`${inputClass()} pl-8 w-56`}
                />
              </div>
              <select
                className={`${inputClass()} w-36`}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">All statuses</option>
                <option value="active" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Active</option>
                <option value="pending" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Pending</option>
                <option value="suspended" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Suspended</option>
              </select>
            </div>
          </div>

          <DataTable
            columns={clientColumns}
            rows={filteredTenants}
            loading={loading}
            emptyTitle="No matching client businesses"
          />
        </div>
      )}

      {/* TAB: AUDIT LOGS */}
      {activeTab === "audit" && !error && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">
                Security Audit Trail ({nf.format(auditTotal)} total)
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
                Append-only log of authentication, plan updates, and admin actions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={auditAction}
                onChange={(e) => setAuditAction(e.target.value)}
                placeholder="Filter by action (e.g. auth.login)"
                className={`${inputClass()} w-60`}
              />
              <Button variant="secondary" size="sm" onClick={() => loadAuditLogs(auditAction)} disabled={auditLoading}>
                {auditLoading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </div>
          <DataTable
            columns={auditColumns}
            rows={auditLogs}
            loading={auditLoading}
            emptyTitle="No audit events found"
          />
        </section>
      )}

      {/* TAB: DEMO LEADS */}
      {activeTab === "demos" && !error && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">
                Landing Page Demo Requests
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
                Callback leads submitted from the public landing page.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={loadDemoLeads} disabled={demoLoading}>
              {demoLoading ? "Loading..." : "Refresh"}
            </Button>
          </div>
          <DataTable
            columns={demoColumns}
            rows={demoLeads}
            loading={demoLoading}
            emptyTitle="No demo requests yet"
          />
        </section>
      )}

      {/* TAB: DIAGNOSTICS */}
      {activeTab === "diagnostics" && (
        <section className="clarivo-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-[#0F172A] dark:text-[#F5F7FA]">System diagnostics</h2>
              <p className="text-[13px] text-[#64748B] dark:text-[#A1A1AA] mt-0.5">
                Check that each integration is configured and reachable before going live.
              </p>
            </div>
            <Button variant="secondary" onClick={runDiagnostics} disabled={diagLoading}>
              <Activity className="h-4 w-4" /> {diagLoading ? "Checking..." : "Run checks"}
            </Button>
          </div>
          {diag.length > 0 && (
            <ul className="mt-4 space-y-2">
              {diag.map((c) => (
                <li
                  key={c.name}
                  className="flex items-start justify-between gap-3 rounded-[14px] border border-[#E4E8EE] dark:border-[#252A30] p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F5F7FA]">{c.name}</p>
                    <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">{c.detail}</p>
                  </div>
                  <Badge tone={c.status === "ok" ? "success" : c.status === "warn" ? "warning" : "danger"}>
                    {c.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* EDIT CLIENT MODAL */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Edit client — ${selected.name}` : "Edit client"}
        description="Set the subscription plan, custom call/number limits, and account status."
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      >
        {formError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20 p-3 text-sm text-red-800 dark:text-red-300">
            {formError}
          </div>
        )}
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-[#A1A1AA]">
              Status
            </label>
            <select
              className={inputClass()}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="active" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Active</option>
              <option value="pending" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Pending</option>
              <option value="suspended" className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">Suspended</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-[#A1A1AA]">
              Plan
            </label>
            <select
              className={inputClass()}
              value={planKey}
              onChange={(e) => setPlanKey(e.target.value)}
            >
              {plans.map((p) => (
                <option key={p.key} value={p.key} className="bg-white dark:bg-[#111315] text-[#0F172A] dark:text-[#F5F7FA]">
                  {p.name} ({p.is_custom ? "Custom" : `${nf.format(p.monthly_call_limit)}/mo`})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-[#A1A1AA]">
              Custom allowance (calls / month)
            </label>
            <input
              type="number"
              min="0"
              className={inputClass()}
              placeholder="Leave blank to use the plan default"
              value={allowance}
              onChange={(e) => setAllowance(e.target.value)}
            />
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Overrides the plan's call allowance for this client only. Blank or 0 clears the override.
            </p>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-[#A1A1AA]">
              Custom phone number limit
            </label>
            <input
              type="number"
              min="0"
              className={inputClass()}
              placeholder="Leave blank to use the plan default"
              value={numberLimit}
              onChange={(e) => setNumberLimit(e.target.value)}
            />
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Overrides the plan's phone number cap (e.g. for Custom clients). Blank or 0 clears the override.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
