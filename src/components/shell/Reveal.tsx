'use client';

import { motion, useReducedMotion } from 'motion/react';

/** Fades content in once when it scrolls into view; instant under reduced motion. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      // 'some' + a bottom margin, not a fraction: 15% of a long inning can be taller than a phone screen,
      // which left whole innings invisible on mobile.
      viewport={{ once: true, amount: 'some', margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
