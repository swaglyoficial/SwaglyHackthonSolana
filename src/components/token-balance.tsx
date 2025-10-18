'use client'

import { Badge } from '@/components/ui/badge'
import { Wallet, Loader2, AlertTriangle } from 'lucide-react'
import { useSwagBalance } from '@/hooks/useSwagBalance'

interface TokenBalanceProps {
  className?: string
}

export function TokenBalance({ className = '' }: TokenBalanceProps) {
  const { balance, isLoading, isError, isSolanaAccount } = useSwagBalance()

  if (!isSolanaAccount) {
    return (
      <Badge
        variant="outline"
        className={`inline-flex items-center gap-1.5 border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-amber-100 ${className}`}
      >
        <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="text-sm font-bold sm:text-base">Conecta tu wallet de Solana</span>
      </Badge>
    )
  }

  return (
    <Badge
      variant="outline"
      className={`inline-flex items-center gap-1.5 border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-cyan-100 ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
          <span className="text-sm font-bold sm:text-base">Cargando...</span>
        </>
      ) : isError ? (
        <>
          <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="text-sm font-bold sm:text-base">Balance no disponible</span>
        </>
      ) : (
        <>
          <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="text-sm font-bold sm:text-base">{balance.toFixed(2)} SWG</span>
        </>
      )}
    </Badge>
  )
}
