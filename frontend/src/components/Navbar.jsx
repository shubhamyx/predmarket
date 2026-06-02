import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <nav style={styles.nav}>
      <Link to="/markets" style={styles.logo}>PredMarket</Link>

      <div style={styles.links}>
        {token ? (
          <>
            <Link to="/markets" style={styles.link}>Markets</Link>
            <Link to="/portfolio" style={styles.link}>Portfolio</Link>
            <button onClick={handleLogout} style={styles.logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    background: '#1a1a1a',
    borderBottom: '1px solid #2a2a2a'
  },
  logo: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#6366f1',
    textDecoration: 'none'
  },
  links: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center'
  },
  link: {
    color: '#888',
    textDecoration: 'none',
    fontSize: '14px'
  },
  logout: {
    background: 'transparent',
    border: '1px solid #2a2a2a',
    color: '#888',
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '14px'
  }
}