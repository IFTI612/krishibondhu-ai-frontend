import { cn } from '../lib/cn'

// Uploaded photo when there is one, otherwise a crop emoji tile.
export default function ProductImage({ product, className = 'h-20 w-20', emojiSize = 'text-4xl', rounded = 'rounded-xl' }) {
  return product.image ? (
    <img src={product.image} alt={product.name} className={cn('shrink-0 object-cover', rounded, className)} />
  ) : (
    <span className={cn('flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-100 to-accent-100', emojiSize, rounded, className)} role="img" aria-label={product.name}>
      {product.emoji}
    </span>
  )
}
