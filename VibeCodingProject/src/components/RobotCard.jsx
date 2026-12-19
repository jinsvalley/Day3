import { ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../data/catalog.js'
import { useShopStore } from '../store/useShopStore.js'
import RobotArtwork from './RobotArtwork.jsx'

export default function RobotCard({ product, featured = false }) {
  const addToCart = useShopStore((state) => state.addToCart)

  return (
    <article className={`robot-card${featured ? ' robot-card--featured' : ''}`}>
      <Link className="robot-card__image-link" to={`/robots/${product.slug}`} aria-label={`${product.name} ${product.tier} 상세 보기`}>
        <RobotArtwork category={product.category} color={product.color} />
        <span className="robot-card__badge">{product.badge}</span>
        <span className="robot-card__open"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="robot-card__body">
        <div className="robot-card__meta">
          <span>{product.categoryLabel}</span>
          <span className={`tier tier--${product.tier.toLowerCase()}`}>{product.tier}</span>
        </div>
        <div className="robot-card__title-row">
          <div>
            <h3>{product.name}</h3>
            <p>{product.model} <span>·</span> {product.tier} Edition</p>
          </div>
          <strong>{formatPrice(product.price)}</strong>
        </div>
        <button className="button button--dark robot-card__button" onClick={() => addToCart(product)}>
          <Plus size={16} /> 장바구니 담기
        </button>
      </div>
    </article>
  )
}
