import { Connection, Keypair, PublicKey, clusterApiUrl, type Commitment } from "@solana/web3.js"
import {
  TOKEN_2022_PROGRAM_ID,
  getOrCreateAssociatedTokenAccount,
  mintToChecked,
} from "@solana/spl-token"
import bs58 from "bs58"

const RPC_URL =
  process.env.SOLANA_RPC_URL ??
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ??
  clusterApiUrl("devnet")

const COMMITMENT = (process.env.SOLANA_COMMITMENT as Commitment) ?? "confirmed"

const MINT_ADDRESS = process.env.NEXT_PUBLIC_SOLANA_TOKEN_MINT
if (!MINT_ADDRESS) {
  throw new Error("NEXT_PUBLIC_SOLANA_TOKEN_MINT must be defined in the environment")
}

const TOKEN_DECIMALS = Number(
  process.env.SOLANA_TOKEN_DECIMALS ??
    process.env.NEXT_PUBLIC_SOLANA_TOKEN_DECIMALS ??
    9,
)

const TOKEN_PROGRAM_ID = process.env.SOLANA_TOKEN_PROGRAM_ID
  ? new PublicKey(process.env.SOLANA_TOKEN_PROGRAM_ID)
  : TOKEN_2022_PROGRAM_ID

const connection = new Connection(RPC_URL, COMMITMENT)
const mintPublicKey = new PublicKey(MINT_ADDRESS)

let cachedMintAuthority: Keypair | null = null

function parseSecretKey(secret: string): Uint8Array {
  const trimmed = secret.trim()

  if (trimmed.startsWith("[")) {
    try {
      const json = JSON.parse(trimmed) as number[]
      return Uint8Array.from(json)
    } catch (error) {
      throw new Error("Invalid JSON format for SOLANA_MINT_AUTHORITY_SECRET")
    }
  }

  try {
    return bs58.decode(trimmed)
  } catch (error) {
    throw new Error("Invalid base58 format for SOLANA_MINT_AUTHORITY_SECRET")
  }
}

export function getMintAuthorityKeypair(): Keypair {
  if (cachedMintAuthority) {
    return cachedMintAuthority
  }

  const secret = process.env.SOLANA_MINT_AUTHORITY_SECRET
  if (!secret || secret.trim().length === 0) {
    throw new Error("SOLANA_MINT_AUTHORITY_SECRET must be defined in the environment")
  }

  const secretKey = parseSecretKey(secret)
  cachedMintAuthority = Keypair.fromSecretKey(secretKey)
  return cachedMintAuthority
}

function computeAmount(quantity: number): bigint {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("quantity must be a positive number")
  }

  if (!Number.isInteger(quantity)) {
    throw new Error("quantity must be an integer number of tokens")
  }

  const multiplier = BigInt(10) ** BigInt(TOKEN_DECIMALS)
  return BigInt(quantity) * multiplier
}

export async function mintSwagTokens(params: {
  receiver: string
  quantity: number
}): Promise<{
  signature: string
  amount: bigint
  ata: string
}> {
  const { receiver, quantity } = params

  const receiverPublicKey = new PublicKey(receiver)
  const mintAuthority = getMintAuthorityKeypair()

  const tokenAccount = await getOrCreateAssociatedTokenAccount(
    connection,
    mintAuthority,
    mintPublicKey,
    receiverPublicKey,
    true,
    COMMITMENT,
    undefined,
    TOKEN_PROGRAM_ID
  )

  const amount = computeAmount(quantity)

  const signature = await mintToChecked(
    connection,
    mintAuthority,
    mintPublicKey,
    tokenAccount.address,
    mintAuthority,
    amount,
    TOKEN_DECIMALS,
    [],
    { commitment: COMMITMENT },
    TOKEN_PROGRAM_ID
  )

  return {
    signature,
    amount,
    ata: tokenAccount.address.toBase58()
  }
}

export function getSolanaConnection(): Connection {
  return connection
}

export const SWAG_TOKEN_DECIMALS = TOKEN_DECIMALS
export const SWAG_TOKEN_MINT = mintPublicKey
export const SWAG_TOKEN_PROGRAM_ID = TOKEN_PROGRAM_ID
export const SOLANA_COMMITMENT = COMMITMENT
export const SOLANA_RPC_ENDPOINT = RPC_URL
