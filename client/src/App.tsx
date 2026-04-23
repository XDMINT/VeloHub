import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppLayout } from '@/components/layout/AppLayout'
import { ImpressumPage } from '@/components/legal/ImpressumPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Live-friendly defaults: still cached, but faster recovery on network changes.
      staleTime: 60_000,
      gcTime: 15 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
})

export default function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/'
  const isImpressumRoute =
    path === '/legal/impressum' || path === '/legal/impressum/'

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isImpressumRoute ? <ImpressumPage /> : <AppLayout />}
      </TooltipProvider>
    </QueryClientProvider>
  )
}
