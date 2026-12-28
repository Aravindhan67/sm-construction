/**
 * Lightweight structural wrapper.
 * Renders content immediately and cleanly without scroll-linked fade/blur gimmicks.
 */
export default function Reveal({ children, className = '', as: Tag = 'div' }) {
  return <Tag className={className}>{children}</Tag>;
}
