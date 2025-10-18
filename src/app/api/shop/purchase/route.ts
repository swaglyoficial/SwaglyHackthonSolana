import { NextResponse } from "next/server"

/**
 * La tienda basada en Thirdweb ya no est? disponible.
 * Para compras con SWG en Solana se requiere un flujo firmado por el usuario.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: "La tienda est? temporalmente deshabilitada",
      details: "El mercado con Thirdweb/Scroll se retir?. Implementa un flujo firmado en Solana para habilitar compras.",
    },
    { status: 410 },
  )
}
