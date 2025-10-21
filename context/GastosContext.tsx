
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Gasto } from '../types/types';

interface GastosContextType {
  gastos: Gasto[];
  agregarGasto: (g: Gasto) => void;
  eliminarGasto: (id: string) => void;
  refrescar: () => void;
}

const GastosContext = createContext<GastosContextType | undefined>(undefined);

export const useGastos = (): GastosContextType => {
  const ctx = useContext(GastosContext);
  if (!ctx) throw new Error('useGastos must be used within GastosProvider');
  return ctx;
};

export const GastosProvider = ({ children }: { children: ReactNode }) => {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const STORAGE_KEY = '@gastos';

  useEffect(() => {
    const cargar = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) setGastos(JSON.parse(json));
      } catch (e) {
        console.warn('Error cargando gastos', e);
      }
    };
    cargar();
  }, []);

  useEffect(() => {
    const guardar = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(gastos));
      } catch (e) {
        console.warn('Error guardando gastos', e);
      }
    };
    guardar();
  }, [gastos]);

  const agregarGasto = (g: Gasto) => setGastos(prev => [g, ...prev]);

  const eliminarGasto = (id: string) => setGastos(prev => prev.filter(x => x.id !== id));

  const refrescar = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) setGastos(JSON.parse(json));
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <GastosContext.Provider value={{ gastos, agregarGasto, eliminarGasto, refrescar }}>
      {children}
    </GastosContext.Provider>
  );
};
