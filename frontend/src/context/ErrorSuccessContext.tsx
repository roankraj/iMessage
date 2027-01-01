import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { motion, AnimatePresence } from 'motion/react';

type ShowErrorSuccess = (message: string, color: string) => void;

type ErrorSuccessMessage = {
  message: string;
  color: string;
};

const ErrorSuccessContext = createContext<ShowErrorSuccess | null>(null);

export function ErrorSuccessProvider({ children }: { children: ReactNode }) {
  const [errorSuccessMessage, setErrorSuccessMessage] =
    useState<ErrorSuccessMessage | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showErrorSuccess = useCallback((message: string, color: string) => {
    clearTimeout(timerRef.current);
    setErrorSuccessMessage({ message, color });
    timerRef.current = setTimeout(() => setErrorSuccessMessage(null), 3000);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const isError = /\bred\b/i.test(errorSuccessMessage?.color ?? '');

  return (
    <ErrorSuccessContext.Provider value={showErrorSuccess}>
      {children}
      <div role="alert" className="sr-only">
        {errorSuccessMessage &&
          isError &&
          `Error: ${errorSuccessMessage.message}`}
      </div>
      <div role="status" className="sr-only">
        {errorSuccessMessage && !isError && errorSuccessMessage.message}
      </div>
      <AnimatePresence>
        {errorSuccessMessage && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`${errorSuccessMessage.color} text-2xl top-15 left-1/2 absolute -translate-x-1/2 p-5 py-2 rounded-sm`}
          >
            {isError
              ? `Error: ${errorSuccessMessage.message}`
              : errorSuccessMessage.message}
          </motion.div>
        )}
      </AnimatePresence>
    </ErrorSuccessContext.Provider>
  );
}

export function useErrorSuccess() {
  const context = useContext(ErrorSuccessContext);
  if (!context)
    throw new Error('useErrorSuccess must be used within ErrorSuccessProvider');
  return context;
}
