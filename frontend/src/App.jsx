import { useState, useEffect } from 'react'
import { euro } from './lib/products.js'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

export default function App() {
  const [cart, setCart] = useState([])
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [busy, setBusy] = useState(false)
  const [user, setUser] = useState(() => localStorage.getItem('accessToken') ? localStorage.getItem('userName') : null)
  const [guestId] = useState(() => {
    const id = localStorage.getItem('cartId') || crypto.randomUUID()
    localStorage.setItem('cartId', id)
    return id
  })
  async function request(path = '', quantity, signal) {
    const token = localStorage.getItem('accessToken')
    const res = await fetch('/api/cart' + path, {
      method: quantity === undefined ? 'GET' : 'PUT', signal,
      headers: { 'Content-Type': 'application/json', 'X-Cart-Id': guestId, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: quantity === undefined ? undefined : JSON.stringify({ quantity })
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error?.message || 'No se ha podido actualizar el carrito')
    return json.data
  }
  useEffect(() => {
    const controller = new AbortController()
    setCart([]); setBusy(true); setFeedback(null)
    request('', undefined, controller.signal).then(setCart).catch(err => {
      if (!controller.signal.aborted) setFeedback({ error: true, text: err.message })
    }).finally(() => { if (!controller.signal.aborted) setBusy(false) })
    return () => controller.abort()
  }, [user, guestId])
  async function change(id, quantity) {
    if (busy) return
    setBusy(true)
    try {
      setCart(await request('/' + id, quantity))
      setFeedback({ text: quantity ? 'Carrito actualizado correctamente.' : 'Producto eliminado del carrito.' })
    } catch (err) { setFeedback({ error: true, text: err.message }) }
    finally { setBusy(false) }
  }
  const add = product => change(product._id, (cart.find(item => item._id === product._id)?.quantity || 0) + 1)
  const remove = id => change(id, 0)
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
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
              <div className="d-flex gap-1"><button disabled={busy} className="btn btn-outline-light btn-sm" onClick={() => change(item._id, item.quantity - 1)}>−</button><button disabled={busy} className="btn btn-outline-light btn-sm" onClick={() => change(item._id, item.quantity + 1)}>+</button><button disabled={busy} className="btn btn-outline-light btn-sm" onClick={() => remove(item._id)}>Quitar</button></div>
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
        {feedback && <div role={feedback.error ? 'alert' : 'status'} className={`alert ${feedback.error ? 'alert-danger' : 'alert-success'}`}>{feedback.text}</div>}
        <Outlet context={{ user, login, add, cart, cartPanel, busy }} />
      </main>
      <footer className="store-footer"><div><strong>Xubasquers</strong><p>Un mundo de accesorios para tus peces.</p></div><div><NavLink to="/">Catálogo</NavLink> · <NavLink to="/login">Mi cuenta</NavLink><p>© {new Date().getFullYear()} Xubasquers</p></div></footer>
    </>
  )
}