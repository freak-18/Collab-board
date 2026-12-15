import { AnimatePresence, motion } from 'framer-motion';
import { WifiOff, Loader2 } from 'lucide-react';
import type { SocketStatus } from '@/hooks/useRealtimeBoard';

export default function ConnectionBanner({ status }: { status: SocketStatus }) {
  const visible = status !== 'connected';

  const config = {
    disconnected: {
      icon: <WifiOff className="w-3.5 h-3.5" />,
      text: "Disconnected — changes won't sync",
      className: 'bg-red-500/90',
    },
    reconnecting: {
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
      text: 'Reconnecting…',
      className: 'bg-amber-500/90',
    },
    connected: null,
  }[status];

  return (
    <AnimatePresence>
      {visible && config && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={`fixed top-0 left-0 right-0 z-[9999] flex items-center justify-center gap-2 py-1.5 text-white text-xs font-medium ${config.className} backdrop-blur-sm`}
        >
          {config.icon}
          {config.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
