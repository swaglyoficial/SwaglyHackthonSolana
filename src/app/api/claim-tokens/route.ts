import { NextRequest, NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"
import {
  SOLANA_COMMITMENT,
  SOLANA_RPC_ENDPOINT,
  SWAG_TOKEN_DECIMALS,
  SWAG_TOKEN_MINT,
  mintSwagTokens,
} from "@/lib/solana-client"

interface ClaimRequestBody {
  receiverAddress: string
  quantity: number
  activityName?: string
}

const EXPLORER_CLUSTER = process.env.SOLANA_EXPLORER_CLUSTER ?? "devnet"

function validateBody(body: ClaimRequestBody) {
  if (!body.receiverAddress || typeof body.receiverAddress !== "string") {
    throw new Error("receiverAddress es requerido")
  }

  if (body.quantity === undefined || body.quantity === null) {
    throw new Error("quantity es requerido")
  }

  if (!Number.isInteger(body.quantity) || body.quantity <= 0) {
    throw new Error("quantity debe ser un entero positivo")
  }

  try {
    // Validar que la direcci?n sea una public key de Solana
    // Esto lanza un error si el formato es incorrecto
    // eslint-disable-next-line no-new
    new PublicKey(body.receiverAddress)
  } catch (error) {
    throw new Error("receiverAddress no es una direcci?n de Solana v?lida")
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ClaimRequestBody
    validateBody(body)

    const { receiverAddress, quantity, activityName } = body

    console.log("====================================")
    console.log("?? INICIANDO MINT DE TOKENS SWAG (SOLANA)")
    console.log("====================================")
    console.log("?? Receptor:", receiverAddress)
    console.log("?? Cantidad (tokens):", quantity)
    console.log("??? Actividad:", activityName ?? "No especificada")
    console.log("?? Mint:", SWAG_TOKEN_MINT.toBase58())
    console.log("?? Decimales:", SWAG_TOKEN_DECIMALS)
    console.log("?? RPC:", SOLANA_RPC_ENDPOINT)
    console.log("====================================")

    const { signature, amount, ata } = await mintSwagTokens({
      receiver: receiverAddress,
      quantity,
    })

    const explorerUrl = `https://explorer.solana.com/tx/${signature}?cluster=${EXPLORER_CLUSTER}`

    console.log("? TOKENS MINTED SUCCESSFULLY")
    console.log("?? Signature:", signature)
    console.log("?? ATA del receptor:", ata)
    console.log("?? Cantidad (lamports):", amount.toString())
    console.log("?? Explorer:", explorerUrl)
    console.log("====================================")

    return NextResponse.json({
      success: true,
      message: `${quantity} tokens SWG enviados a ${receiverAddress}`,
      data: {
        receiverAddress,
        quantity,
        amount: amount.toString(),
        signature,
        associatedTokenAccount: ata,
        tokenMint: SWAG_TOKEN_MINT.toBase58(),
        tokenDecimals: SWAG_TOKEN_DECIMALS,
        explorerUrl,
        activityName,
      },
    })
  } catch (error) {
    console.error("? ERROR AL MINTAR TOKENS EN SOLANA:", error)

    const message = error instanceof Error ? error.message : "Error desconocido"

    return NextResponse.json(
      {
        success: false,
        error: "Error al enviar tokens en Solana",
        details: message,
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Endpoint para mint de tokens SWG en Solana",
    tokenMint: SWAG_TOKEN_MINT.toBase58(),
    tokenDecimals: SWAG_TOKEN_DECIMALS,
    rpcEndpoint: SOLANA_RPC_ENDPOINT,
    commitment: SOLANA_COMMITMENT,
    explorerCluster: EXPLORER_CLUSTER,
    usage: {
      method: "POST",
      body: {
        receiverAddress: "string (requerido) - Wallet Solana receptor",
        quantity: "number (requerido) - cantidad de tokens entero",
        activityName: "string (opcional) - nombre de la actividad para logs",
      },
    },
    notes: [
      "El backend usa la clave privada SOLANA_MINT_AUTHORITY_SECRET",
      "El mint est? desplegado bajo Token-2022",
      "Los usuarios reciben los tokens en su ATA (Associated Token Account)",
    ],
  })
}
