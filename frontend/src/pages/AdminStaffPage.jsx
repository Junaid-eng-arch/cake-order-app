import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Users,
  KeyRound,
  Trash2,
  MapPin,
  Mail,
  X,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";

function CreateStaffModal({ branches, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [branchId, setBranchId] = useState(branches[0]?._id || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!branchId) {
      setError("Please select a branch for this shop login.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/admin/users", {
        name: name.trim(),
        email: email.trim(),
        password,
        branchId,
      });
      onCreated(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not create shop login."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-cocoa/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-sheet overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-biscuit flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-cocoa">
            Create Shop Login
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-cream text-cocoa-muted hover:text-cocoa transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Assigned Branch <span className="text-berry">*</span>
            </label>
            <select
              required
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm font-medium focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            >
              {branches.length === 0 ? (
                <option value="">No branches available</option>
              ) : (
                branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name} ({b.slug})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Manager Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kozhikode Manager"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Login Email <span className="text-berry">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shop1@cake.shop"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              Password <span className="text-berry">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold text-cocoa-light hover:bg-cream transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || branches.length === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-berry hover:bg-berry-dark disabled:opacity-60 text-white text-sm font-bold shadow-sm transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResetPasswordModal({ staff, onClose, onSaved }) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/admin/users/${staff._id}/password`, { password });
      onSaved(staff);
    } catch (err) {
      setError(getErrorMessage(err, "Could not update password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-cocoa/50 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl shadow-soft border border-biscuit p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-cocoa">Reset Password</h3>
            <p className="text-xs text-cocoa-muted mt-0.5">{staff.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-cocoa-muted hover:text-cocoa"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cocoa-muted mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-biscuit text-sm focus:outline-none focus:ring-2 focus:ring-berry/25 focus:border-berry"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-semibold text-cocoa-light hover:bg-cream transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-cocoa hover:bg-cocoa-light disabled:opacity-60 text-cream text-sm font-semibold transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminStaffPage() {
  const [staffList, setStaffList] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, branchesRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/branches"),
      ]);
      setStaffList(Array.isArray(usersRes.data) ? usersRes.data : []);
      setBranches(Array.isArray(branchesRes.data) ? branchesRes.data : []);
    } catch (err) {
      setToast({
        type: "error",
        message: getErrorMessage(err, "Failed to load shop logins."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreated = (newUser) => {
    setStaffList((prev) => [newUser, ...prev]);
    setCreateOpen(false);
    setToast({
      type: "success",
      message: `Login created for ${newUser.branch?.name || newUser.email}.`,
    });
  };

  const handlePasswordReset = (staff) => {
    setResetTarget(null);
    setToast({
      type: "success",
      message: `Password updated for ${staff.email}.`,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setStaffList((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      setToast({ type: "success", message: `Deleted login ${deleteTarget.email}.` });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        type: "error",
        message: getErrorMessage(err, "Failed to delete login."),
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa">
            Shop Logins
          </h1>
          <p className="text-sm text-cocoa-muted mt-0.5">
            Create isolated email &amp; password accounts so each shop only sees its own orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-berry hover:bg-berry-dark text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add Shop Login
        </button>
      </div>

      {/* Security info banner */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-sage-soft border border-emerald-200/70 text-xs sm:text-sm text-cocoa">
        <ShieldCheck className="w-5 h-5 text-sage shrink-0 mt-0.5" />
        <p>
          <strong>Strict isolation enabled:</strong> Each shop login can only view and update
          orders belonging to its assigned branch. Menu editing, branch settings, and shop logins
          remain locked to Super Admin.
        </p>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 bg-white rounded-2xl border border-biscuit animate-pulse"
            />
          ))}
        </div>
      ) : staffList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-biscuit p-12 text-center shadow-card">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blush text-berry flex items-center justify-center mb-3">
            <Users className="w-6 h-6" />
          </div>
          <p className="font-display text-xl font-bold text-cocoa">No shop logins yet</p>
          <p className="text-sm text-cocoa-muted mt-1">
            Click &ldquo;Add Shop Login&rdquo; to create separate access for each of your 5 shops.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {staffList.map((staff) => (
            <article
              key={staff._id}
              className="bg-white rounded-2xl border border-biscuit shadow-card p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-cocoa truncate">
                      {staff.name}
                    </h3>
                    {staff.branch ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-berry-soft border border-berry/25 text-berry-dark text-[11px] font-semibold">
                        <MapPin className="w-3 h-3" />
                        {staff.branch.name}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold">
                        Unassigned
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cocoa-muted mt-1 flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    {staff.email}
                  </p>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cream border border-biscuit text-cocoa-light shrink-0">
                  shop_admin
                </span>
              </div>

              <div className="pt-3 border-t border-biscuit/70 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(staff)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream border border-biscuit text-xs font-semibold text-cocoa hover:border-berry/40 transition"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(staff)}
                  className="p-2 rounded-xl text-cocoa-muted hover:text-red-600 hover:bg-red-50 transition"
                  aria-label={`Delete ${staff.email}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {createOpen && (
        <CreateStaffModal
          branches={branches}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          staff={resetTarget}
          onClose={() => setResetTarget(null)}
          onSaved={handlePasswordReset}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Shop Login?"
        message={`Remove login access for "${deleteTarget?.email}" (${deleteTarget?.branch?.name || "shop"})? They will be logged out immediately.`}
        confirmLabel="Delete Login"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
