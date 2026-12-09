import { useState, useEffect } from 'react'
import { euro } from './lib/products.js'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

export default function App() {
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('cart') || '[]') } catch { return [] } })
  const [open, setOpen] = useState(false)
  const add = (product) => setCart(items => {
    if (product.stock <= 0) return items
    const existing = items.find(item => item._id === product._id)
    if (existing) return items.map(item => item._id === product._id
      ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item)
    return [...items, { ...product, quantity: 1 }]
  })
  const remove = id => setCart(items => items.filter(item => item._id !== id))
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])
  const [user, setUser] = useState(() => localStorage.getItem('accessToken') ? localStorage.getItem('userName') : null)
  const navigate = useNavigate()
  function login(user) {
    localStorage.setItem('userName', user.name)
    setUser(user.name)
  }
  function logout() {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) fetch('/api/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) }).catch(() => {})
    for (const key of ['accessToken', 'refreshToken', 'userName']) localStorage.removeItem(key)
    setUser(null)
    navigate('/')
  }
  const cartPanel = (
      <div className="cart-wrap">
        <button className="btn btn-primary" type="button" aria-expanded={open}
          aria-controls="cart-panel" onClick={() => setOpen(value => !value)}>
          🛒 Carrito ({count}) {open ? '▴' : '▾'}
        </button>
        {open && <section id="cart-panel" className="cart-panel" aria-label="Carrito de compra">
          <h2>Tu carrito</h2>
          {cart.length === 0 ? <p>Tu carrito está vacío.</p> : cart.map(item => (
            <div className="cart-item" key={item._id}>
              <div><strong>{item.name}</strong><div>{item.quantity} × {euro.format(item.price)}</div></div>
              <button type="button" className="btn btn-outline-light btn-sm" onClick={() => remove(item._id)}>Quitar</button>
            </div>
          ))}
          <div className="cart-total">Total: {euro.format(total)}</div>
        </section>}
      </div>
  )
  return (
    <>
      <nav className="navbar navbar-expand navbar-dark bg-dark px-3">
        <NavLink className="navbar-brand" to="/">Xubasquers</NavLink>
        <div className="navbar-nav ms-auto align-items-center">
          <NavLink className="nav-link" to="/">Inicio</NavLink>
          {user ? <><span className="nav-link">Hola, {user}</span><button className="btn btn-outline-light" onClick={logout}>Cerrar sesión</button></> : <><NavLink className="nav-link" to="/login">Login</NavLink><NavLink className="nav-link" to="/register">Registro</NavLink></>}
        </div>
        {cartPanel}
      </nav>
      <main className="container py-5">
        <Outlet context={{ user, login, add, cart, cartPanel }} />
      </main>
      <footer className="store-footer"><div><strong>Xubasquers</strong><p>Un mundo de accesorios para tus peces.</p></div><div><NavLink to="/">Catálogo</NavLink> · <NavLink to="/login">Mi cuenta</NavLink><p>© {new Date().getFullYear()} Xubasquers</p></div></footer>
    </>
  )
}