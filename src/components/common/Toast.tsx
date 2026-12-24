import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useCloudWise } from '../../context/CloudWiseContext';

export const Toast: React.FC = () => {
  const { toast, clearToast } = useCloudWise();

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
    warning: <TriangleAlert className="h-4 w-4 text-amber-500" />,
    error: <AlertCircle className="h-4 w-4 text-rose-500" />,
    info: <Info className="h-4 w-4 text-blue-500" />,
  };

  const borderMap = {
    success: 'border-emerald-200 dark:border-emerald-800/70',
    warning: 'border-amber-200 dark:border-amber-800/70',
    error: 'border-rose-200 dark:border-rose-800/70',
    info: 'border-blue-200 dark:border-blue-800/70',
  };

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg dark:bg-slate-900 ${borderMap[toast.type]}`}
            role="status"
            aria-live="polite"
          >
            <div className="mt-0.5 shrink-0">{iconMap[toast.type]}</div>
            <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">
              {toast.text}
            </p>
            <button
              onClick={clearToast}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
