import { cookieStorage, createStorage } from "@wagmi/core"
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi"
import { mainnet, arbitrum, base, polygon, solanaDevnet } from "@reown/appkit/networks"

export const projectId = process.env.NEXT_PUBLIC_PROJECT_ID

if (!projectId) {
  throw new Error("Project ID is not defined")
}

// Redes EVM para WagmiAdapter
const evmNetworks = [
  mainnet,
  arbitrum,
  base,
  polygon,
] as const

// Todas las redes (EVM + Solana) para AppKit
export const networks = [
  mainnet,
  arbitrum,
  base,
  polygon,
  solanaDevnet,
] 

export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  projectId,
  networks: [mainnet, arbitrum, base, polygon],
})

export const config = wagmiAdapter.wagmiConfig
