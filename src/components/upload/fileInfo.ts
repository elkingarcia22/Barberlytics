/** Qué es un archivo y cuánto pesa, por su nombre y su tipo. Lo usan la web y la app. */
export type FileKind = 'image' | 'pdf' | 'spreadsheet' | 'document' | 'archive' | 'audio' | 'video' | 'other'

/**
 * Format file size in bytes to human readable string (KB, MB).
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Get file extension from file name.
 */
export function getFileExtension(fileName: string): string {
  return fileName.slice(((fileName.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase()
}

/**
 * Categorize file by its type or extension.
 */
export function getFileKind(file: { name: string; type: string }): FileKind {
  const mimeType = file.type
  const extension = getFileExtension(file.name)

  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType === 'application/pdf' || extension === 'pdf') return 'pdf'
  
  if (
    mimeType === 'application/vnd.ms-excel' || 
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    ['csv', 'xls', 'xlsx'].includes(extension)
  ) {
    return 'spreadsheet'
  }

  if (
    mimeType === 'application/msword' || 
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ['doc', 'docx', 'txt', 'rtf'].includes(extension)
  ) {
    return 'document'
  }

  if (
    ['zip', 'rar', '7z', 'tar', 'gz'].includes(extension) ||
    mimeType === 'application/zip' ||
    mimeType === 'application/x-rar-compressed'
  ) {
    return 'archive'
  }

  if (mimeType.startsWith('audio/')) return 'audio'
  if (mimeType.startsWith('video/')) return 'video'

  return 'other'
}
