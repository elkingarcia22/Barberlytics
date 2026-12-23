/**
 * Upload & Files Utilities using native HTML5 File API.
 */

import { formatFileSize, getFileExtension, getFileKind } from './fileInfo'
import type { FileValidationRules, FileValidationResult } from './uploadTypes'

export { formatFileSize, getFileExtension, getFileKind }

/**
 * Lista legible de lo que un `accept` realmente permite.
 *
 * Derivada en vez de escrita a mano porque el mensaje que alimenta lo muestran
 * todas las zonas de carga de la app y no aceptan lo mismo: la de evidencias
 * toma PDF e imágenes, la de objetivos solo hojas de cálculo. Una frase fija
 * estaría mal para una de las dos por construcción.
 */
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.heic']

/** Extensiones que se nombran por familia en vez de una por una. */
const ACCEPT_FAMILIES: Array<{ label: string; matches: string[] }> = [
  { label: 'Excel', matches: ['.xlsx', '.xls'] },
  { label: 'CSV', matches: ['.csv'] },
  { label: 'PDF', matches: ['.pdf'] },
  { label: 'imágenes', matches: IMAGE_EXTENSIONS },
]

function describeAccepted(accept: string): string {
  const types = accept.split(',').map((entry) => entry.trim().toLowerCase())
  const labels: string[] = []

  ACCEPT_FAMILIES.forEach(({ label, matches }) => {
    const matchesImages = matches === IMAGE_EXTENSIONS && types.some((type) => type.startsWith('image/'))
    if (matchesImages || matches.some((extension) => types.includes(extension))) {
      labels.push(label)
    }
  })

  // Lo que ninguna familia reclama se nombra por su extensión, para que un tipo
  // recién aceptado nunca desaparezca del mensaje en silencio.
  const claimed = new Set(ACCEPT_FAMILIES.flatMap((family) => family.matches))
  types
    .filter((type) => type.startsWith('.') && !claimed.has(type))
    .forEach((type) => labels.push(type))

  if (labels.length === 0) return ''
  if (labels.length === 1) return labels[0]
  return `${labels.slice(0, -1).join(', ')} o ${labels[labels.length - 1]}`
}

/** Lo que hace falta saber de un archivo para validarlo: el `File` del navegador o el de la app. */
export type ValidatableFile = Pick<File, 'name' | 'size' | 'type'>

/**
 * Validate a list of files against rules.
 */
export function validateFiles(
  files: readonly ValidatableFile[],
  rules: FileValidationRules,
  currentCount: number = 0
): FileValidationResult {
  const { accept, maxSizeMB, maxFiles, multiple } = rules

  // 1. Check quantity
  if (!multiple && files.length > 1) {
    return { isValid: false, error: 'Solo se permite un archivo.' }
  }

  if (maxFiles && currentCount + files.length > maxFiles) {
    return { isValid: false, error: `Máximo ${maxFiles} archivos permitidos.` }
  }

  // 2. Validate each file
  for (const file of files) {
    // Check size
    if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
      return { 
        isValid: false, 
        error: `"${file.name}" supera el límite de ${maxSizeMB} MB.`
      }
    }

    // Check type/extension
    if (accept) {
      const extension = `.${getFileExtension(file.name)}`
      const mimeType = file.type
      const acceptedTypes = accept.split(',').map((t) => t.trim().toLowerCase())
      
      const isAccepted = acceptedTypes.some((type) => {
        if (type.startsWith('.')) {
          return extension === type
        }
        if (type.endsWith('/*')) {
          const baseType = type.split('/')[0]
          return mimeType.startsWith(`${baseType}/`)
        }
        return mimeType === type
      })

      if (!isAccepted) {
        const accepted = describeAccepted(accept)
        return {
          isValid: false,
          error: accepted
            ? `El tipo de archivo "${extension}" no está permitido. Acepta ${accepted}.`
            : `El tipo de archivo "${extension}" no está permitido.`,
        }
      }
    }
  }

  return { isValid: true }
}

