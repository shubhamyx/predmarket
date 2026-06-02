import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Markets from './pages/Markets'
import Portfolio from './pages/Portfolio'
import Navbar from './components/Navbar.jsx'

function App() {
  const token = localStorage.getItem('token')

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={token ? <Navigate to="/markets" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/markets" element={<Markets />} />
        <Route path="/portfolio" element={<Portfolio />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App