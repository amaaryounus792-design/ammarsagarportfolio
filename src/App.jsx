import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import AdminApp from './admin/AdminApp.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin1212/*" element={<AdminApp />} />
    </Routes>
  )
}