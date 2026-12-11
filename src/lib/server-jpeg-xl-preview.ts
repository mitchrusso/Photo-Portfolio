import { readFile } from "node:fs/promises"
import { join } from "node:path"
import sharp from "sharp"

const MAX_JPEG_XL_PIXELS = 100_000_000
const MAX_PREVIEW_EDGE = 2_400
const JPEG_XL_DECODER_PATH = "public/codecs/jpeg-xl/jxl_dec.wasm"

type DecodedJpegXl = {
  data: Uint8ClampedArray
  height: number
  width: number
}

type JpegXlDecoder = (buffer: ArrayBuffer) => Promise<DecodedJpegXl>

type ServerJpegXlPreviewOptions = {
  decode?: JpegXlDecoder
  encodeWebp?: (image: DecodedJpegXl) => Promise<Uint8Array>
}

let decoderPromise: Promise<JpegXlDecoder> | undefined

async function loadDecoder() {
  if (!decoderPromise) {
    decoderPromise = (async () => {
      const [decoderModule, wasmBinary] = await Promise.all([
        import("@jsquash/jxl/decode.js"),
        readFile(join(process.cwd(), JPEG_XL_DECODER_PATH)),
      ])
      await decoderModule.init({
        wasmBinary: wasmBinary.buffer.slice(
          wasmBinary.byteOffset,
          wasmBinary.byteOffset + wasmBinary.byteLength,
        ) as ArrayBuffer,
      })
      return decoderModule.default as JpegXlDecoder
    })().catch((error) => {
      decoderPromise = undefined
      throw error
    })
  }
  return decoderPromise
}

async function encodeWebp(image: DecodedJpegXl) {
  const output = await sharp(
    Buffer.from(image.data.buffer, image.data.byteOffset, image.data.byteLength),
    {
      limitInputPixels: MAX_JPEG_XL_PIXELS,
      raw: { channels: 4, height: image.height, width: image.width },
    },
  )
    .resize({
      fit: "inside",
      height: MAX_PREVIEW_EDGE,
      width: MAX_PREVIEW_EDGE,
      withoutEnlargement: true,
    })
    .webp({ quality: 88 })
    .toBuffer()
  return new Uint8Array(output.buffer, output.byteOffset, output.byteLength)
}

export async function createServerJpegXlPreview(
  bytes: Uint8Array,
  options: ServerJpegXlPreviewOptions = {},
) {
  let image: DecodedJpegXl
  try {
    const decode = options.decode ?? await loadDecoder()
    image = await decode(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer)
  } catch {
    throw new Error("The JPEG XL file could not be decoded. Confirm that it is a valid .jxl image and try again.")
  }

  const pixels = image.width * image.height
  if (!Number.isSafeInteger(pixels) || image.width <= 0 || image.height <= 0 || pixels > MAX_JPEG_XL_PIXELS) {
    throw new Error("The JPEG XL image dimensions exceed the safe processing limit.")
  }
  if (image.data.byteLength !== pixels * 4) {
    throw new Error("The JPEG XL decoder returned an incomplete image.")
  }

  try {
    return await (options.encodeWebp ?? encodeWebp)(image)
  } catch {
    throw new Error("PhotoView could not prepare the JPEG XL display copy.")
  }
}
