import { useEffect, useMemo, useState } from 'react'
import ProductCard from './ProductCard.jsx'

export default function ProductList({ onAdd, busy }) {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ok | error
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/products', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('bad response')
        return res.json()
      })
      .then((json) => {
        setProducts(json.data)
        setStatus('ok')
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error')
      })
    return () => controller.abort()
  }, [])

  // Categorías que realmente tienen productos (para los botones de filtro)
  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category?.name).filter(Boolean))],
    [products]
  )
  const visible = products.filter(p => (filter === 'all' || p.category?.name === filter) && `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase().trim()))
  if (sort === 'asc') visible.sort((a,b) => a.price - b.price)
  if (sort === 'desc') visible.sort((a,b) => b.price - a.price)

  return (
    <section id="catalogo" className="catalog">
      <div className="catalog-head">
        <h2>Nuestro catálogo</h2>
        <p>Todo lo que tu pez necesita para los días de lluvia (y de sol).</p>
      </div>

      {status === 'ok' && <div className="catalog-tools"><input className="form-control" aria-label="Buscar productos" placeholder="Buscar productos…" value={search} onChange={e => setSearch(e.target.value)} /><select className="form-select" aria-label="Ordenar productos" value={sort} onChange={e => setSort(e.target.value)}><option value="default">Orden recomendado</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select><span>{visible.length} productos</span></div>}
      {status === 'ok' && categories.length > 1 && (
        <div className="chips" role="group" aria-label="Filtrar por categoría">
          {['all', ...categories].map((name) => (
            <button
              key={name}
              type="button"
              className={`chip ${filter === name ? 'active' : ''}`}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name === 'all' ? 'Todo' : name}
            </button>
          ))}
        </div>
      )}

      {status === 'loading' && (
        <div className="product-grid" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="product-card skeleton" />)}
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-danger" role="alert">
          No se han podido cargar los productos. Comprueba que el backend está en marcha
          (<code>npm run dev</code>) y que la base de datos tiene datos (<code>npm run seed</code>).
        </div>
      )}

      {status === 'ok' && visible.length === 0 && (
        <p className="catalog-empty">No se han encontrado productos. Prueba otra búsqueda o categoría.</p>
      )}

      {status === 'ok' && visible.length > 0 && (
        <div className="product-grid">
          {visible.map((p) => <div className="cart-product" key={p._id}><ProductCard product={p} /><button type="button" className="btn btn-primary" disabled={busy || p.stock <= 0} onClick={() => onAdd(p)}>Añadir al carrito</button></div>)}
        </div>
      )}
    </section>
  )
}
