// Inyección de dependencias por contexto (ADR 0006): sin estado, solo entrega servicios.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { createProductionServices, type AppServices } from './composition';

const ServicesContext = createContext<AppServices | null>(null);

export const useServices = (): AppServices => {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices debe usarse dentro de <ServicesProvider>');
  return services;
};

type Props = { children: ReactNode; services?: AppServices };

/** En la app crea los servicios reales; en las pruebas se le pasan dobles por `services`. */
export function ServicesProvider({ children, services: injected }: Props) {
  const [services, setServices] = useState<AppServices | null>(injected ?? null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    if (injected) return;
    createProductionServices().then(setServices, (error: unknown) => setFailure(String(error)));
  }, [injected]);

  if (failure) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text accessibilityRole="alert">No se pudo abrir tus datos. Tu progreso no se ha tocado. Detalle: {failure}</Text>
      </View>
    );
  }
  if (!services) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </View>
    );
  }
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
