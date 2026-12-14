import { Link, useOutletContext } from 'react-router-dom'
import ProductList from '../components/ProductList.jsx'
import hero from '../assets/hero.png'

export default function Home() {
  const { user, add, busy } = useOutletContext()
  return (
    <div className="container store-home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">EL ESTILO TAMBIÉN NADA</span>
          <h1>Un océano de posibilidades.</h1>
          <p>Descubre chubasqueros, botas y accesorios llenos de personalidad para tus peces.</p>
          <div className="hero-actions">
            <a href="#catalogo" className="btn btn-primary px-4">Explorar colección →</a>
            {!user && <Link to="/login" className="btn btn-outline-light px-4">Mi cuenta</Link>}
          </div>
        </div>
        <div className="hero-visual"><img src={hero} alt="Colección Xubasquers" /></div>
      </section>
      <div className="store-benefits"><span>✦ Accesorios originales</span><span>◈ Variedad de estilos</span><span>✓ Consulta de stock</span></div>
      <ProductList onAdd={add} busy={busy} />
    </div>
  )
}
