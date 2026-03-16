import { useAppSelector } from '../../hooks';

export function AccountProfilePage() {
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div style={styles.page}>
      <h2 style={styles.title}>Thông tin tài khoản</h2>
      <div style={styles.card}>
        <p style={styles.row}><strong>Username:</strong> {user?.username ?? '-'}</p>
        <p style={styles.row}><strong>Họ tên:</strong> {user?.full_name ?? '-'}</p>
        <p style={styles.row}><strong>Email:</strong> {user?.email ?? '-'}</p>
        <p style={styles.row}><strong>Mô tả:</strong> {user?.description ?? '-'}</p>
        <p style={styles.row}><strong>Người tạo:</strong> {user?.created_by_name ?? '-'}</p>
        <p style={styles.row}><strong>Vai trò:</strong> {user?.role ?? '-'}</p>
      </div>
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
  card: {
    marginTop: '16px',
    maxWidth: '520px',
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '16px 18px',
  },
  row: {
    margin: '8px 0',
    color: '#334155',
  },
};
