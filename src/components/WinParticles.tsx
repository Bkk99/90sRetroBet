import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export const WinParticles = () => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 100 }).map((_, i) => ({
      id: i,
      x: Math.random() * 200 - 100, // wider spread
      y: Math.random() * -200 - 50, // higher
      scale: Math.random() * 0.8 + 0.2,
      rotation: Math.random() * 360,
      color: ['#FFD700', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#A855F7'][Math.floor(Math.random() * 6)],
      delay: Math.random() * 0.2,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: p.x * (window.innerWidth / 100),
            y: p.y * (window.innerHeight / 100),
            scale: p.scale,
            rotate: p.rotation + 720,
          }}
          transition={{
            duration: 2.5 + Math.random(),
            delay: p.delay,
            ease: "easeOut"
          }}
          className="absolute w-3 h-3 rounded-sm shadow-sm"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
};
