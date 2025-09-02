import { motion } from 'motion/react'

export function ShinyButton({ children, className = '', ...props }) {
  return (
    <motion.button
      className={`shiny-btn ${className}`}
      initial={{ scale: 0.98 }}
      whileHover={{ scale: 1 }}
      whileTap={{ scale: 0.97 }}
      {...props}
    >
      <span className="shiny-inner">{children}</span>
      <span className="shiny-glare" />
    </motion.button>
  )
}


