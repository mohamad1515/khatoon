"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { PageState } from "@/components/page-state";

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

function fetchUsers() {
  return apiGet("/admin/users", usersSchema);
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  async function loadUsers() {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    setAccessDenied(false);
    try {
      setUsers(await fetchUsers());
      setError("");
      setLoadFailed(false);
      setAccessDenied(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "دریافت کاربران ناموفق بود.");
      setLoadFailed(true);
      setAccessDenied(cause instanceof Error && (
        cause.message.includes("(401)") || cause.message.includes("(403)")
      ));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchUsers().then((result) => {
      if (active) setUsers(result);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(cause instanceof Error ? cause.message : "دریافت کاربران ناموفق بود.");
      setLoadFailed(true);
      setAccessDenied(cause instanceof Error && (
        cause.message.includes("(401)") || cause.message.includes("(403)")
      ));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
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
      setLoading(true);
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
        <PageState kind="error" title="دسترسی به کاربران ممکن نیست" description={error}>
          <Link className="admin-secondary" href="/login">ورود به حساب مدیر</Link>
        </PageState>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>مدیریت کاربران</h1>
      <p>نقش‌ها سمت سرور و با مجوزهای مشخص اعتبارسنجی می‌شوند.</p>

      {error && !loadFailed && <p className="form-error" role="alert">{error}</p>}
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

        {loading ? <PageState kind="loading" title="در حال دریافت کاربران" /> : loadFailed ? (
          <PageState kind="error" title="فهرست کاربران در دسترس نیست" description={error}>
            <button className="primary" type="button" onClick={() => void loadUsers()}>تلاش دوباره</button>
          </PageState>
        ) : visibleUsers.length === 0 ? (
          <PageState
            kind="empty"
            title={users.length ? "کاربری با این جستجو پیدا نشد" : "هنوز کاربری ثبت نشده"}
            description={users.length ? "نام یا ایمیل دیگری را جستجو کن." : "حساب‌های ساخته‌شده در این بخش نمایش داده می‌شوند."}
          >
            {users.length
              ? <button className="admin-secondary" type="button" onClick={() => setSearch("")}>پاک‌کردن جستجو</button>
              : <Link className="admin-secondary" href="/admin/reports">دیدن گزارش‌ها</Link>}
          </PageState>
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
