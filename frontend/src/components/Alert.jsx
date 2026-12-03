export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return (
    <div className={`notice notice--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}