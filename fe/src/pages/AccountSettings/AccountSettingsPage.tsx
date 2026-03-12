export function AccountSettingsPage() {
  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Cài đặt</h2>
      <p style={styles.description}>
        Trang này dùng để tùy chỉnh tùy chọn tài khoản và hệ thống theo nhu cầu của bạn.
      </p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '28px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 700,
    color: '#0f172a',
  },
  description: {
    marginTop: '12px',
    color: '#475569',
    lineHeight: 1.6,
  },
};
