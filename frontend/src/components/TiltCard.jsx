/**
 * Clean, grounded architectural card surface.
 * Quiet hover lift via CSS — no 3D cursor tilt or glowing sheen gimmicks.
 */
export default function TiltCard({ children, className = '' }) {
  return <article className={`card-surface ${className}`}>{children}</article>;
}
