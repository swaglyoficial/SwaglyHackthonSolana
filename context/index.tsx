'use client'

import { wagmiAdapter, projectId, networks } from '@/../config'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createAppKit, type CreateAppKit } from '@reown/appkit/react'
import { solanaDevnet } from '@reown/appkit/networks'
import React, { type ReactNode, useEffect, useState } from 'react'
import { cookieToInitialState, WagmiProvider, type Config } from 'wagmi'
import { SolanaAdapter } from '@reown/appkit-adapter-solana/react'

const queryClient = new QueryClient()

if (!projectId) {
  throw new Error('Project ID is not defined')
}

const solanaAdapter = new SolanaAdapter()

const solanaTokenMint = process.env.NEXT_PUBLIC_SOLANA_TOKEN_MINT
if (!solanaTokenMint) {
  throw new Error('NEXT_PUBLIC_SOLANA_TOKEN_MINT is not defined')
}

const tokens = {
  'solana:8E9rvCKLFQia2Y35HXjjpWzj8weVo44K': {
    address: 'mntrJeiyBF2FhaHUKSm3sHYucLAzMkCJYceN5XoqGBU'
  },
}

const metadata = {
  name: 'Swagly',
  description: 'Swagly',
  url: 'https://www.swagly.xyz/',
  icons: ['https://avatars.githubusercontent.com/u/179229932'],
}

const appKitConfig: CreateAppKit = {
  adapters: [wagmiAdapter, solanaAdapter],
  projectId,
  networks:[solanaDevnet],
  defaultNetwork: solanaDevnet,
  metadata,
  tokens,
  themeMode: 'dark',
}

function ContextProvider({ children, cookies }: { children: ReactNode; cookies: string | null }) {
  const [appKitInitialized, setAppKitInitialized] = useState(false)

  useEffect(() => {
    if (!appKitInitialized) {
      createAppKit(appKitConfig)
      setAppKitInitialized(true)
    }
  }, [appKitInitialized])

  const initialState = cookieToInitialState(wagmiAdapter.wagmiConfig as Config, cookies)

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  )
}

export default ContextProvider



