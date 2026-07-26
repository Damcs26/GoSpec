import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertTriangle } from 'lucide-react'

export function Toast({ message, type = 'success', isVisible, onClose }) {
  // useEffect para fechar o toast automaticamente após 3 segundos (3000ms)
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose()
      }, 3000)
      
      // Função de cleanup: é essencial limpar o timer se o componente desmontar
      // antes do tempo acabar, evitando vazamentos de memória (memory leaks)!
      return () => clearTimeout(timer)
    }
  }, [isVisible, onClose])

  return (
    // AnimatePresence do framer-motion permite animar a saída (exit) de componentes quando eles saem da tela
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold text-white pointer-events-auto ${
            type === 'success'
              ? 'bg-emerald-600 border-emerald-500 shadow-emerald-950/20'
              : 'bg-amber-600 border-amber-500 shadow-amber-950/20'
          }`}
        >
          {type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-white" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-white" />
          )}
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
