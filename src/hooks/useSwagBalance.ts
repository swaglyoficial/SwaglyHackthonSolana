import { useAppKitAccount } from "@reown/appkit/react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Connection, PublicKey } from "@solana/web3.js"
import { getAssociatedTokenAddress } from "@solana/spl-token"
import {
  SOLANA_COMMITMENT,
  SOLANA_RPC_ENDPOINT,
  SWAG_TOKEN_DECIMALS,
  SWAG_TOKEN_MINT,
  SWAG_TOKEN_PROGRAM_ID,
} from "@/lib/solana-client"

interface BalanceState {
  balance: number
  isLoading: boolean
  isError: boolean
}

const INITIAL_STATE: BalanceState = {
  balance: 0,
  isLoading: false,
  isError: false,
}

export function useSwagBalance() {
  const { address, caipAddress, isConnected } = useAppKitAccount()
  const [state, setState] = useState<BalanceState>(INITIAL_STATE)

  const isSolanaAccount = useMemo(
    () => Boolean(caipAddress?.startsWith("solana:")),
    [caipAddress],
  )

  const fetchBalance = useCallback(async () => {
    if (!address || !isConnected || !isSolanaAccount) {
      setState(prev => ({ ...prev, balance: 0 }))
      return
    }

    const connection = new Connection(SOLANA_RPC_ENDPOINT, SOLANA_COMMITMENT)

    try {
      setState(prev => ({ ...prev, isLoading: true, isError: false }))

      const owner = new PublicKey(address)
      const ata = await getAssociatedTokenAddress(
        SWAG_TOKEN_MINT,
        owner,
        true,
        SWAG_TOKEN_PROGRAM_ID,
      )

      const accountInfo = await connection.getTokenAccountBalance(ata, SOLANA_COMMITMENT)
      const rawAmount = accountInfo.value?.amount ?? "0"
      const decimals = accountInfo.value?.decimals ?? SWAG_TOKEN_DECIMALS
      const divisor = 10 ** decimals
      const balance = Number(rawAmount) / divisor

      setState({ balance, isLoading: false, isError: false })
    } catch (error) {
      // Si el ATA no existe, es equivalente a balance 0
      if (error instanceof Error && (error.message.includes("does not exist") || error.message.includes("could not find account"))) {
        setState({ balance: 0, isLoading: false, isError: false })
        return
      }

      console.error("Error al leer balance en Solana:", error)
      setState({ balance: 0, isLoading: false, isError: true })
    }
  }, [address, isConnected, isSolanaAccount])

  useEffect(() => {
    fetchBalance()
  }, [fetchBalance])

  return {
    balance: state.balance,
    isLoading: state.isLoading,
    isError: state.isError,
    refetch: fetchBalance,
    isSolanaAccount,
  }
}
