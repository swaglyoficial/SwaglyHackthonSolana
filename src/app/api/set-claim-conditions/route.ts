import { NextRequest, NextResponse } from "next/server"

/**
 * Los claims de Scroll/Thirdweb ya no est?n soportados.
 * El mint de tokens ahora se realiza directamente en Solana devnet.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: "Esta ruta ya no est? disponible",
      details: "El flujo de tokens ahora se gestiona directamente en Solana, sin Thirdweb.",
    },
    { status: 410 },
  )
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  url.pathname = "/api/claim-tokens"

  return NextResponse.json(
    {
      message: "Consulta /api/claim-tokens para ver la configuraci?n actual basada en Solana.",
      claimTokensEndpoint: url.toString(),
    },
    { status: 200 },
  )
}
