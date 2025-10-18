import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * POST /api/scans
 * Escanear merch - Verificar NFC, crear scan y mintear tokens en Solana
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, nfcId, walletAddress } = body

    if (!userId || !nfcId || !walletAddress) {
      return NextResponse.json(
        { error: "userId, nfcId y walletAddress son requeridos" },
        { status: 400 }
      )
    }

    const existingScan = await prisma.scan.findFirst({
      where: { nfcId },
    })

    if (existingScan) {
      return NextResponse.json(
        { error: "Esta merch ya fue escaneada" },
        { status: 400 }
      )
    }

    const nfc = await prisma.nFC.findUnique({
      where: { id: nfcId },
      include: { activity: true },
    })

    if (!nfc) {
      return NextResponse.json(
        { error: "NFC no encontrado" },
        { status: 404 }
      )
    }

    const scan = await prisma.scan.create({
      data: {
        userId,
        nfcId,
        isValid: true,
      },
    })

    await prisma.nFC.update({
      where: { id: nfcId },
      data: { status: "scanned" },
    })

    const passport = await prisma.passport.findFirst({
      where: {
        userId,
        eventId: nfc.eventId,
      },
    })

    if (passport) {
      await prisma.passportActivity.update({
        where: {
          passportId_activityId: {
            passportId: passport.id,
            activityId: nfc.activityId,
          },
        },
        data: { status: "completed" },
      })

      const allActivities = await prisma.passportActivity.findMany({
        where: { passportId: passport.id },
      })
      const completedCount = allActivities.filter(activity => activity.status === "completed").length
      const progress = Math.round((completedCount / allActivities.length) * 100)

      await prisma.passport.update({
        where: { id: passport.id },
        data: { progress },
      })
    }

    console.log("====================================")
    console.log("? SCAN REGISTRADO EN BASE DE DATOS")
    console.log("====================================")
    console.log("?? Usuario:", userId)
    console.log("?? Wallet:", walletAddress)
    console.log("??? Actividad:", nfc.activity.name)
    console.log("?? Tokens:", nfc.activity.numOfTokens)
    console.log("====================================")

    try {
      const protocol = request.headers.get("x-forwarded-proto") || "http"
      const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost:3000"
      const baseUrl = `${protocol}://${host}`

      const claimResponse = await fetch(`${baseUrl}/api/claim-tokens`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverAddress: walletAddress,
          quantity: nfc.activity.numOfTokens,
          activityName: nfc.activity.name,
        }),
      })

      const claimData = await claimResponse.json()

      if (!claimResponse.ok || !claimData.success) {
        console.error("? Error al mintear tokens en Solana:", claimData)
        return NextResponse.json(
          {
            success: false,
            error: "Scan registrado pero error al enviar tokens",
            details: claimData.error || "Error desconocido al enviar tokens",
            scan,
            scanData: {
              walletAddress,
              tokens: nfc.activity.numOfTokens,
              activityId: nfc.activityId,
              activityName: nfc.activity.name,
              nfcId,
            },
          },
          { status: 500 },
        )
      }

      console.log("====================================")
      console.log("?? TOKENS ENVIADOS - SOLANA DEVNET")
      console.log("====================================")
      console.log("?? Tokens:", nfc.activity.numOfTokens)
      console.log("?? Receptor:", walletAddress)
      console.log("?? Signature:", claimData.data?.signature ?? "N/A")
      console.log("====================================")

      return NextResponse.json({
        success: true,
        message: `Merch escaneada exitosamente. ${nfc.activity.numOfTokens} tokens enviados a tu wallet en Solana.`,
        scan,
        claimResult: claimData.data,
        scanData: {
          walletAddress,
          tokens: nfc.activity.numOfTokens,
          activityId: nfc.activityId,
          activityName: nfc.activity.name,
          nfcId,
          signature: claimData.data?.signature,
        },
      })
    } catch (claimError) {
      console.error("? Error inesperado al enviar tokens en Solana:", claimError)
      return NextResponse.json(
        {
          success: false,
          error: "Scan registrado pero error al enviar tokens",
          details: claimError instanceof Error ? claimError.message : "Error desconocido",
          scan,
          scanData: {
            walletAddress,
            tokens: nfc.activity.numOfTokens,
            activityId: nfc.activityId,
            activityName: nfc.activity.name,
            nfcId,
          },
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Error al escanear merch:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 },
    )
  }
}

/**
 * GET /api/scans?userId=xxx
 * Obtener todos los scans de un usuario
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      )
    }

    const scans = await prisma.scan.findMany({
      where: { userId },
      include: {
        nfc: {
          include: {
            activity: true,
            event: true,
          },
        },
      },
      orderBy: { timestamp: "desc" },
    })

    return NextResponse.json({ scans })
  } catch (error) {
    console.error("Error al obtener scans:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 },
    )
  }
}
