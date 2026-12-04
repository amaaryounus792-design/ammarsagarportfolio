import { motion } from 'framer-motion'

export default function GlowButton({
  as = 'button',
  href,
  children,
  variant = 'primary',
  className = '',
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70'

  const styles =
    variant === 'primary'
      ? 'text-white bg-gradient-to-r from-primary to-accent shadow-glow hover:shadow-glow-cyan'
      : variant === 'ghost'
      ? 'border border-white/10 text-ink hover:bg-white/5'
      : 'bg-white/5 text-ink border border-white/10 hover:bg-white/10'

  const Comp = as === 'a' ? motion.a : motion.button

  return (
    <Comp
      href={href}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`${base} ${styles} ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  )
}