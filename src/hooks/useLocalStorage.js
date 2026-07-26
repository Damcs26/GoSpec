import { useState, useEffect } from 'react'

export function useLocalStorage(key, initialValue) {
  // Inicialização preguiçosa (lazy initial state): rodamos uma função no useState para ler o localStorage só uma vez no setup inicial
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      // Se já tiver o dado gravado, converte de string JSON para objeto. Senão, usa o valor padrão recebido
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Erro ao ler chave "${key}" no localStorage:`, error)
      return initialValue
    }
  })

  // Função setter customizada para substituir o set padrão do React, sincronizando com o localStorage
  const setValue = (value) => {
    try {
      // Suporta receber o valor direto ou passar uma função de callback (como o setState padrão)
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.warn(`Erro ao salvar chave "${key}" no localStorage:`, error)
    }
  }

  return [storedValue, setValue]
}
