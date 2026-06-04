import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Markets() {
  const [markets, setMarkets] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', closes_at: '' })
  const [tradeModal, setTradeModal] = useState(null)
  const [tradeAmount, setTradeAmount] = useState('')
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchMarkets()
    fetchUser()
  }, [])

useEffect(() => {
  let ws

  const connect = () => {
    ws = new WebSocket('ws://localhost:8000/ws')

    ws.onopen = () => console.log('WebSocket connected!')

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'price_update') {
        setMarkets(prev => prev.map(m =>
          m.id === data.market_id
            ? { ...m, yes_price: data.yes_price, no_price: data.no_price }
            : m
        ))
      }
    }

    ws.onerror = (e) => console.log('WebSocket error:', e)

    ws.onclose = () => {
      console.log('WebSocket closed, reconnecting in 2s...')
      setTimeout(connect, 2000) // auto reconnect
    }
  }

  connect()

  return () => {
    if (ws) ws.close()
  }
}, [])

  const fetchMarkets = async () => {
    try {
      const res = await api.get('/markets/')
      setMarkets(res.data)
    } catch {
      navigate('/login')
    }
  }

  const fetchUser = async () => {
    try {
      const res = await api.get('/users/me')
      setUser(res.data)
    } catch {
      navigate('/login')
    }
  }

  const createMarket = async () => {
    try {
      await api.post('/markets/', form)
      setShowCreate(false)
      setForm({ title: '', description: '', closes_at: '' })
      fetchMarkets()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create market')
    }
  }

  const placeTrade = async (position) => {
    try {
      await api.post('/trades/', {
        market_id: tradeModal.id,
        position,
        amount: parseFloat(tradeAmount)
      })
      setTradeModal(null)
      setTradeAmount('')
      fetchMarkets()
      fetchUser()
      alert(`Trade placed! You bought ${position.toUpperCase()} contracts.`)
    } catch (err) {
      alert(err.response?.data?.detail || 'Trade failed')
    }
  }

  const resolveMarket = async (marketId, outcome) => {
  try {
    await api.post(`/markets/${marketId}/resolve?outcome=${outcome}`)
    fetchMarkets()
    fetchUser()
    alert(`Market resolved ${outcome ? 'YES' : 'NO'}! Payouts sent to winners.`)
  } catch (err) {
    alert(err.response?.data?.detail || 'Failed to resolve market')
  }
}

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Markets</h1>
        <div style={styles.headerRight}>
          {user && <span style={styles.balance}>💰 ${user.balance.toFixed(2)}</span>}
          <button style={styles.createBtn} onClick={() => setShowCreate(!showCreate)}>
            + New Market
          </button>
        </div>
      </div>

      {/* Create Market Form */}
      {showCreate && (
        <div style={styles.createForm}>
          <h3 style={{ marginBottom: '16px' }}>Create New Market</h3>
          <input
            style={styles.input}
            placeholder="Market question (e.g. Will India win the World Cup?)"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="Description (optional)"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
          <input
            style={styles.input}
            type="datetime-local"
            value={form.closes_at}
            onChange={e => setForm({ ...form, closes_at: e.target.value })}
          />
          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={styles.createBtn} onClick={createMarket}>Create</button>
            <button style={styles.cancelBtn} onClick={() => setShowCreate(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Markets List */}
      <div style={styles.grid}>
        {markets.map(market => (
          <div key={market.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={{
                ...styles.status,                background: market.status === 'open' ? '#166534' : '#7f1d1d'
              }}>
                {market.status}
              </span>
            </div>
            <h3 style={styles.cardTitle}>{market.title}</h3>
            {market.description && (
              <p style={styles.cardDesc}>{market.description}</p>
            )}

            {/* Prices */}
            <div style={styles.prices}>
              <div style={styles.yesPrice}>
                <span>YES</span>
                <span style={{ fontWeight: 'bold' }}>{(market.yes_price * 100).toFixed(0)}¢</span>
              </div>
              <div style={styles.noPrice}>
                <span>NO</span>
                <span style={{ fontWeight: 'bold' }}>{(market.no_price * 100).toFixed(0)}¢</span>
              </div>
            </div>

            <p style={styles.closes}>
              Closes: {new Date(market.closes_at).toLocaleDateString()}
            </p>

            {market.status === 'open' && (
              <button style={styles.tradeBtn} onClick={() => setTradeModal(market)}>
                Trade
              </button>
            )}
               
            {market.status === 'open' && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button style={styles.resolveYes} onClick={() => resolveMarket(market.id, true)}>
                  Resolve YES
                </button>
                <button style={styles.resolveNo} onClick={() => resolveMarket(market.id, false)}>
                  Resolve NO
                </button>
              </div>
            )}

            {market.status === 'resolved' && (
              <div style={styles.resolved}>
                Resolved: {market.resolved_outcome ? '✅ YES' : '❌ NO'}
              </div>
            )}

            

          </div>
        ))}
      </div>

      {/* Trade Modal */}
      {tradeModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={{ marginBottom: '8px' }}>Place Trade</h3>
            <p style={styles.modalQuestion}>{tradeModal.title}</p>

            <div style={styles.modalPrices}>
              <span>YES: {(tradeModal.yes_price * 100).toFixed(0)}¢</span>
              <span>NO: {(tradeModal.no_price * 100).toFixed(0)}¢</span>
            </div>

            <input
              style={styles.input}
              type="number"
              placeholder="Amount in $ (e.g. 50)"
              value={tradeAmount}
              onChange={e => setTradeAmount(e.target.value)}
            />

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button style={styles.yesBtn} onClick={() => placeTrade('yes')}>
                Buy YES
              </button>
              <button style={styles.noBtn} onClick={() => placeTrade('no')}>
                Buy NO
              </button>
              <button style={styles.cancelBtn} onClick={() => setTradeModal(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { padding: '32px', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  headerRight: { display: 'flex', gap: '16px', alignItems: 'center' },
  title: { fontSize: '28px', fontWeight: 'bold' },
  balance: { color: '#6366f1', fontWeight: 'bold', fontSize: '16px' },
  createBtn: { background: '#6366f1', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px' },
  cancelBtn: { background: '#2a2a2a', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px' },
  createForm: { background: '#1a1a1a', padding: '24px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #2a2a2a' },
  input: { width: '100%', padding: '12px', marginBottom: '12px', background: '#0f0f0f', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#fff', fontSize: '14px', display: 'block' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' },
  card: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '12px', padding: '20px' },
  cardHeader: { marginBottom: '12px' },
  status: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', color: '#fff' },
  cardTitle: { fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', lineHeight: '1.4' },
  cardDesc: { color: '#888', fontSize: '13px', marginBottom: '12px' },
  prices: { display: 'flex', gap: '12px', marginBottom: '12px' },
  yesPrice: { flex: 1, background: '#166534', padding: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  noPrice: { flex: 1, background: '#7f1d1d', padding: '10px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  closes: { color: '#888', fontSize: '12px', marginBottom: '12px' },
  tradeBtn: { width: '100%', padding: '10px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px' },
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modal: { background: '#1a1a1a', padding: '32px', borderRadius: '12px', width: '100%', maxWidth: '420px', border: '1px solid #2a2a2a' },
  modalQuestion: { color: '#888', fontSize: '14px', marginBottom: '16px' },
  modalPrices: { display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#aaa', fontSize: '14px' },
  yesBtn: { flex: 1, padding: '10px', background: '#166534', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px' },
  noBtn: { flex: 1, padding: '10px', background: '#7f1d1d', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px' },
  resolveYes: { flex: 1, padding: '8px', background: '#14532d', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px' },
  resolveNo: { flex: 1, padding: '8px', background: '#450a0a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px' },
  resolved: { textAlign: 'center', padding: '8px', background: '#1e293b', borderRadius: '8px', fontSize: '14px', color: '#94a3b8' }
}