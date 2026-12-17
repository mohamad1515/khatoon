"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";

const userSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  emailVerifiedAt: z.string().nullable(),
  createdAt: z.string(),
  roles: z.array(z.string()),
});
const usersSchema = z.array(userSchema);
type AdminUser = z.infer<typeof userSchema>;

const roleLabels: Record<string, string> = {
  Customer: "مشتری",
  Admin: "مدیر",
  "Super Admin": "مدیر ارشد",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  async function loadUsers() {
    setLoading(true);
    setError("");
    try {
      setUsers(await apiGet("/admin/users", usersSchema));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "دریافت کاربران ناموفق بود.");
      setAccessDenied(cause instanceof Error && (
        cause.message.includes("(401)") || cause.message.includes("(403)")
      ));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiGet("/admin/users", usersSchema)
      .then(setUsers)
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : "دریافت کاربران ناموفق بود.");
        setAccessDenied(cause instanceof Error && (
          cause.message.includes("(401)") || cause.message.includes("(403)")
        ));
      })
      .finally(() => setLoading(false));
  }, []);

  const visibleUsers = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return users;
    return users.filter((user) =>
      user.fullName.toLocaleLowerCase().includes(term)
      || user.email.toLocaleLowerCase().includes(term),
    );
  }, [users, search]);

  async function updateRoles(user: AdminUser, roleNames: string[]) {
    setSavingId(user.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/admin/users/${encodeURIComponent(user.id)}/roles`,
        "PATCH",
        z.object({ id: z.string(), roles: z.array(z.string()) }),
        { roleNames },
      );
      setNotice(`نقش‌های ${user.fullName} به‌روزرسانی شد.`);
      await loadUsers();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "به‌روزرسانی نقش‌ها ناموفق بود.");
    } finally {
      setSavingId("");
    }
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>مدیریت کاربران</h1>
        <p className="form-error" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>مدیریت کاربران</h1>
      <p>نقش‌ها سمت سرور و با مجوزهای مشخص اعتبارسنجی می‌شوند.</p>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>کاربران</h2>
          <label>
            جستجو
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام یا ایمیل"
            />
          </label>
        </div>

        {loading ? <p role="status">در حال دریافت کاربران…</p> : visibleUsers.length === 0 ? (
          <p>{users.length ? "کاربری با این جستجو پیدا نشد." : "کاربری ثبت نشده است."}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>کاربر</th>
                  <th>وضعیت ایمیل</th>
                  <th>نقش‌ها</th>
                  <th>تاریخ عضویت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.fullName}</strong>
                      <small>{user.email}</small>
                    </td>
                    <td>{user.emailVerifiedAt ? "تأیید شده" : "تأیید نشده"}</td>
                    <td>{user.roles.map((role) => roleLabels[role] ?? role).join("، ") || "بدون نقش"}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString("fa-IR")}</td>
                    <td>
                      <div className="admin-row-actions">
                        {(["Customer", "Admin", "Super Admin"] as const).map((role) => (
                          <button
                            key={role}
                            type="button"
                            className={user.roles.includes(role) ? "primary" : "admin-secondary"}
                            disabled={savingId === user.id}
                            onClick={() => {
                              const next = user.roles.includes(role)
                                ? user.roles.filter((current) => current !== role)
                                : [...user.roles, role];
                              if (next.length) void updateRoles(user, next);
                            }}
                          >
                            {roleLabels[role]}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
