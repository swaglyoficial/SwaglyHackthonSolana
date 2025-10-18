# 🪙 Swagly — Token SWG en Solana

## 📌 Descripción

`SWG` es un token **de solana** (en devnet). Este repo incluye scripts/Comandos para:

* Crear el **mint** del token
* Configurar **metadata** (nombre, símbolo e icono)
* **Mintear**, **transferir** y **congelar/descongelar** (opcional)
* **Revocar** permisos (para tokenomics más seguras)

> **Nota:** Por defecto trabajamos en **devnet** para no gastar SOL reales. Cambia a `mainnet-beta` cuando estés listo.

## 🧾 Especificaciones del token (ejemplo)

* **Nombre**: `<TOKEN_NAME>`
* **Símbolo**: `<SYMBOL>`
* **Decimales**: `<DECIMALS>` (9 es lo típico en Solana)
* **Suministro inicial**: `<INITIAL_SUPPLY>`
* **Dirección del mint**: `<MINT_ADDRESS>`

## ✅ Requisitos

* **Docker** *o* instalación nativa de **Solana CLI** y **SPL Token CLI**
* **Git** y **Node 18+** (opcional si automatizas tareas)

### Opción A) Usar Docker (recomendado)

```bash
# 1) Crea y entra a la carpeta del proyecto
mkdir <your-token> && cd <your-token>

# 2) Contenedor con solana-cli + spl-token (ajústalo a tu SO si lo necesitas)
# Usa una imagen que incluya solana-tools o construye desde ubuntu:latest
cat > Dockerfile <<'EOF'
FROM ubuntu:22.04
RUN apt-get update && apt-get install -y curl libssl-dev pkg-config build-essential ca-certificates && \
    curl -sSf https://release.solana.com/stable/install | bash && \
    ln -s /root/.local/share/solana/install/active_release/bin/solana /usr/local/bin/solana && \
    curl -L https://github.com/solana-labs/solana-program-library/releases/latest/download/spl-token-linux-amd64.tar.gz | \
    tar xz && mv spl-token /usr/local/bin/
WORKDIR /workspace
EOF

docker build -t solana-cli .
# Monta el repo adentro del contenedor
docker run --rm -it -v "$PWD":/workspace solana-cli bash
```

### Opción B) Instalación nativa

```bash
# Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
# SPL Token CLI (binario precompilado para tu SO)
# Revisa la página de releases del SPL-Token y agrega a tu PATH el binario `spl-token`
```

## 🔧 Configuración inicial

```bash
# Apunta a devnet
solana config set --url https://api.devnet.solana.com

# Genera una wallet (keypair) para el dueño del token
solana-keygen new --outfile owner.json
solana config set --keypair owner.json

# Airdrop para pagar rentas/fees en devnet
solana airdrop 2
solana balance
```

## 🏭 Crear el mint del token

> **Elige decimales** (p. ej. 9) y, si quieres, usa una key separada como "mint authority".

```bash
# 1) (Opcional) Genera una key para el mint y otra para la freeze authority
solana-keygen new --outfile mint.json

# 2) Crea el token (mint). Con SPL-Token clásico:
spl-token create-token --decimals <DECIMALS> mint.json
# Salida: token: <MINT_ADDRESS>
```

> **Token-2022 + metadata:** Si quieres metadata nativa desde el inicio, usa el **programa Token-2022** con `--enable-metadata`.

```bash
# Programa Token-2022 (ID fijo) y metadata habilitada
spl-token create-token \
  --program-id TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb \
  --enable-metadata \
  --decimals <DECIMALS> \
  mint.json
```

## 🧩 Metadata (nombre, símbolo, icono)

> La metadata apunta a un **URI** con un JSON estático (IPFS/Arweave/GitHub RAW). Ejemplo de `metadata.json`:

```json
{
  "name": "<TOKEN_NAME>",
  "symbol": "<SYMBOL>",
  "description": "<BREVE_DESCRIPCION>",
  "image": "<URL_ICONO_512x512>",
  "extensions": {
    "website": "<URL_WEB>",
    "twitter": "<URL_X>",
    "telegram": "<URL_TG>"
  }
}
```

### Asignar metadata con SPL-Token (Token-2022)

```bash
spl-token initialize-metadata <MINT_ADDRESS> \
  --update-authority owner.json \
  --name "<TOKEN_NAME>" \
  --symbol "<SYMBOL>" \
  --uri "<URL_METADATA_JSON>"
```

> Si usaste el programa SPL-Token **clásico**, puedes cargar metadata vía **Metaplex** (Token Metadata Program). Revisa la CLI de Metaplex o librerías JS.

## 💰 Cuentas y minteo

```bash
# Crea la Associated Token Account (ATA) del owner para este mint
spl-token create-account <MINT_ADDRESS> --owner owner.json

# Mintea suministro inicial (ej. 1,000,000 unidades con 9 decimales => pasa la cifra en base a decimales)
spl-token mint <MINT_ADDRESS> <AMOUNT_IN_BASE_UNITS> --recipient <OWNER_ATA>

# Transferencias
spl-token transfer <MINT_ADDRESS> <AMOUNT_IN_BASE_UNITS> <RECIPIENT_WALLET> --fund-recipient
```

## 🔒 Seguridad (revocar permisos)

> Para evitar inflación y controles centralizados:

```bash
# Deshabilitar el minteo (IRREVERSIBLE)
spl-token authorize <MINT_ADDRESS> mint --disable

# Deshabilitar la freeze authority (IRREVERSIBLE)
spl-token authorize <MINT_ADDRESS> freeze --disable
```

## 🔎 Verifica en el Explorer

* Devnet: [https://explorer.solana.com/address/](https://explorer.solana.com/address/)<MINT_ADDRESS>?cluster=devnet
* Mainnet: [https://explorer.solana.com/address/](https://explorer.solana.com/address/)<MINT_ADDRESS>

## 🧪 Scripts útiles (opcional)

```bash
# .env
RPC_URL=https://api.devnet.solana.com
KEYPAIR=owner.json
MINT=<MINT_ADDRESS>
```

```bash
# scripts/airdrop.sh
solana config set --url ${RPC_URL}
solana config set --keypair ${KEYPAIR}
solana airdrop 2
```

```bash
# scripts/mint.sh
spl-token mint ${MINT} $1 --recipient $2
```

## 🧭 Cambiar a mainnet

```bash
solana config set --url https://api.mainnet-beta.solana.com
# Asegúrate de tener SOL y entiende las implicaciones antes de ejecutar comandos en mainnet
```

## 📚 Recursos

* Tutorial de NetworkChuck (https://blog.networkchuck.com/posts/create-a-solana-token/)
* Documentación oficial de Solana y SPL-Token

##  Transacciones de Tokens realizadas en el proyecto de Swagly
```bash
https://explorer.solana.com/address/mntrJeiyBF2FhaHUKSm3sHYucLAzMkCJYceN5XoqGBU?cluster=devnet
# Se manda la dirección del programa y las transacciones que se hicierón en ella. "mntrJeiyBF2FhaHUKSm3sHYucLAzMkCJYceN5XoqGBU"
```
##  Modificación de las variables de entorno para la aplicación
```bash
NEXT_PUBLIC_PROJECT_ID=IDREOWN
DATABASE_URL="DIRECCIONDATABASE"
DIRECT_URL="DIRECCIONDATABASEURL"
NEXT_PUBLIC_APP_URL=URLDETUAPPENPRODUCCION
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_TOKEN_MINT=IDDETUPROGRAMA(TOKEN DE LA WALLET DEL TOKEN GENERADO)
NEXT_PUBLIC_SOLANA_TOKEN_DECIMALS=9
SOLANA_TOKEN_PROGRAM_ID=TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb
SOLANA_MINT_AUTHORITY_SECRET=LALLAVESECRETACONFIGURADA
```

