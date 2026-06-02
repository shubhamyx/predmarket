import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Portfolio() {
  const [trades, setTrades] = useState([])
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [tradesRes, userRes] = await Promise.all([
        api.get('/trades/my'),
        api.get('/users/me')
      ])
      setTrades(tradesRes.data)
      setUser(userRes.data)
    } catch {
      navigate('/login')
    }
  }

  const totalSpent = trades.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Portfolio</h1>

      {/* Stats */}
      {user && (
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Balance</p>
            <p style={styles.statValue}>${user.balance.toFixed(2)}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Total Trades</p>
            <p style={styles.statValue}>{trades.length}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Total Spent</p>
            <p style={styles.statValue}>${totalSpent.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* Trades Table */}
      <div style={styles.tableContainer}>
        <h2 style={styles.subtitle}>Trade History</h2>
        {trades.length === 0 ? (
          <p style={styles.empty}>No trades yet. Go to Markets and place your first trade!</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Market ID</th>
                <th style={styles.th}>Position</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Contracts</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {trades.map(trade => (
                <tr key={trade.id} style={styles.tr}>
                  <td style={styles.td}>#{trade.market_id}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge,
                      background: trade.position === 'yes' ? '#166534' : '#7f1d1d'
                    }}>
                      {trade.position.toUpperCase()}
                    </span>
                  </td>
                  <td style={styles.td}>${trade.amount.toFixed(2)}</td>
                  <td style={styles.td}>{trade.contracts.toFixed(2)}</td>
                  <td style={styles.td}>{(trade.price_at_trade * 100).toFixed(0)}¢</td>
                  <td style={styles.td}>{new Date(trade.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  title: { fontSize: '28px', fontWeight: 'bold', marginBottom: '24px' },
  subtitle: { fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' },
  statCard: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '20px' },
  statLabel: { color: '#888', fontSize: '13px', marginBottom: '8px' },
  statValue: { fontSize: '24px', fontWeight: 'bold', color: '#6366f1' },
  tableContainer: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '24px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px', color: '#888', fontSize: '13px', borderBottom: '1px solid #2a2a2a' },
  tr: { borderBottom: '1px solid #2a2a2a' },
  td: { padding: '12px', fontSize: '14px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', color: '#fff' },
  empty: { color: '#888', fontSize: '14px', textAlign: 'center', padding: '32px' }
}