export default function AdminLoading() {
  return (
    <div className="admin-page" role="status" aria-busy="true" aria-label="در حال آماده‌سازی پنل مدیریت">
      <span className="skeleton skeleton--text" style={{ width: 160 }} />
      <span className="skeleton skeleton--title" />
      <div className="admin-panel">
        <span className="skeleton skeleton--text" style={{ width: "35%" }} />
        <span className="skeleton" style={{ height: 180, borderRadius: 16 }} />
      </div>
    </div>
  );
}
