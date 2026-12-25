const MAX_LENGTH = 120

const EXTENSIONS: Record<string, readonly string[]> = {
  'application/pdf': ['pdf'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
}

// El nombre lo escribe quien sube el archivo y lo recibe otra persona al descargarlo. Un carácter
// invisible puede disfrazar la extensión, y un PDF llamado .html se abriría como página.
export function cleanFileName(name: string, mime: string): string {
  const clean = name.replace(/\s+/g, ' ').replace(/\p{C}/gu, '')
  const extensions = EXTENSIONS[mime] ?? []
  const own = extensions.find((extension) => clean.toLowerCase().endsWith(`.${extension}`))
  const base = own ? clean.slice(0, -own.length - 1) : clean
  // Por caracteres y no por unidades UTF-16: cortar un emoji a la mitad deja un texto inválido.
  const short = Array.from(base.trim()).slice(0, MAX_LENGTH).join('').trim()
  return [short || 'archivo', own ?? extensions[0]].filter(Boolean).join('.')
}
