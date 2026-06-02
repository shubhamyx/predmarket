import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = new URLSearchParams()
      data.append('username', form.username)
      data.append('password', form.password)

      const res = await api.post('/users/login', data)
      localStorage.setItem('token', res.data.access_token)
      navigate('/markets')
    } catch (err) {
      setError('Invalid username or password')
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Welcome back</h2>
        <p style={styles.subtitle}>Log in to your account</p>

        {error && <p style={styles.error}>{error}</p>}

        <div>
          <input
            style={styles.input}
            placeholder="Username"
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          <button style={styles.button} onClick={handleSubmit}>Log In</button>
        </div>

        <p style={styles.link}>
          Don't have an account? <Link to="/register" style={styles.a}>Register</Link>
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '90vh'
  },
  card: {
    background: '#1a1a1a',
    padding: '40px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '400px',
    border: '1px solid #2a2a2a'
  },
  title: {
    fontSize: '24px',
    marginBottom: '8px'
  },
  subtitle: {
    color: '#888',
    marginBottom: '24px'
  },
  input: {
    width: '100%',
    padding: '12px',
    marginBottom: '12px',
    background: '#0f0f0f',
    border: '1px solid #2a2a2a',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '14px',
    display: 'block'
  },
  button: {
    width: '100%',
    padding: '12px',
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    marginTop: '8px'
  },
  error: {
    color: '#f87171',
    marginBottom: '16px',
    fontSize: '14px'
  },
  link: {
    marginTop: '20px',
    color: '#888',
    fontSize: '14px',
    textAlign: 'center'
  },
  a: {
    color: '#6366f1'
  }
}