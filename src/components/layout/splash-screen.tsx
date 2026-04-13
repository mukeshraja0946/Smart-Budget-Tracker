
'use client';

import { motion } from 'framer-motion';
import { LogoFull } from '../icons/logo-full';

type SplashScreenProps = {
  message?: string;
};

export default function SplashScreen({ message = "Loading..." }: SplashScreenProps) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className="flex flex-col items-center gap-4"
      >
        <LogoFull className="h-24 w-auto text-primary" />
        <p className="text-lg font-medium text-muted-foreground">{message}</p>
      </motion.div>
    </div>
  );
}
