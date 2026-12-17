export default function AuthLoading() {
  return (
    <div className="auth-card" role="status" aria-busy="true" aria-label="در حال بارگذاری صفحه">
      <span className="skeleton skeleton--title" />
      <span className="skeleton skeleton--text" />
      <span className="skeleton" style={{ height: 48, borderRadius: 12 }} />
      <span className="skeleton" style={{ height: 48, borderRadius: 12 }} />
    </div>
  );
}
