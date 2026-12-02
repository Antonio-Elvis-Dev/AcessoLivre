import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { useFonts } from 'expo-font'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useAuth } from '../src/store/auth'
import '../src/utils/perf' // inicia o relógio do RNF03 o mais cedo possível
import { FONT_FILES, useTheme } from '../src/theme'

export default function RootLayout() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15_000 } } }),
  )
  const hydrate = useAuth((s) => s.hydrate)
  const { colors, highContrast, font, boldFont } = useTheme()
  // Carrega a OpenDyslexic em segundo plano. Enquanto não carrega (ou se falhar), o
  // React Native usa a fonte do sistema, então o app nunca fica travado esperando.
  useFonts(FONT_FILES)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={highContrast ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontSize: font(18), ...boldFont('700') },
            contentStyle: { backgroundColor: colors.background },
            headerBackButtonDisplayMode: 'minimal',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Início' }} />
          <Stack.Screen name="local/[id]" options={{ title: 'Local' }} />
          <Stack.Screen name="local/novo" options={{ title: 'Cadastrar local' }} />
          <Stack.Screen name="avaliar/[id]" options={{ title: 'Avaliar local' }} />
          <Stack.Screen name="rota/[id]" options={{ title: 'Rota acessível' }} />
          <Stack.Screen name="login" options={{ title: 'Entrar' }} />
          <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
          <Stack.Screen name="termos" options={{ title: 'Termo de uso e privacidade' }} />
          <Stack.Screen name="meus-dados" options={{ title: 'Meus dados' }} />
          <Stack.Screen name="excluir-conta" options={{ title: 'Excluir conta' }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
