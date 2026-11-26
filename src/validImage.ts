export function isImage(file: File): boolean {
  return Boolean(file.type.match('image.*'))
}
