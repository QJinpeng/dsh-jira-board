/**
 * Extract downloaded archives in place, using the browser's native streams —
 * no archive library. Called after the panel writes attachments into
 * `<chosen folder>/<issue key>/`, so any archive among them (or produced by a
 * later download) unpacks into that same directory and is then removed.
 *
 * Ceiling: zip64 archives and tar pax/long-name headers are not parsed; an
 * archive that needs them fails extraction and stays in place. Upgrade path:
 * read the zip64 EOCD locator and tar pax headers when one shows up.
 */

/** Archive extensions this module can extract. */
const ARCHIVE_EXTENSIONS = ['.zip', '.tar', '.tar.gz', '.tgz']

const decoder = new TextDecoder()

/**
 * Read one UTF-8 field out of a byte buffer.
 * @param {Uint8Array} bytes the buffer.
 * @param {number} start field start.
 * @param {number} length field length.
 * @returns {string} the decoded text.
 */
function decodeField(bytes, start, length) {
  return decoder.decode(bytes.subarray(start, start + length))
}

/**
 * @param {string} name file name from a directory handle.
 * @returns {boolean} whether the name is an archive this module extracts.
 */
export function isArchiveName(name) {
  const lower = name.toLowerCase()
  return ARCHIVE_EXTENSIONS.some(extension => lower.endsWith(extension))
}

/**
 * Split an entry name into path segments, rejecting traversal so an archive
 * entry cannot escape the target directory. `./`, a leading `/` and a trailing
 * `/` are normalised away, as tar and zip both write them.
 * @param {string} name entry name from the archive.
 * @returns {string[]} the safe segments, empty for a directory or the root.
 */
function safeSegments(name) {
  const parts = name.replaceAll('\\', '/').split('/').filter(part => part !== '' && part !== '.')
  if (parts.includes('..')) throw new Error(`unsafe path: ${name}`)
  return parts
}

/**
 * Resolve the directory handle for an entry's parent path.
 * @param {FileSystemDirectoryHandle} dirHandle the directory to extract into.
 * @param {string[]} segments the entry's safe path segments.
 * @returns {Promise<FileSystemDirectoryHandle>} the parent directory handle.
 */
async function parentHandleOf(dirHandle, segments) {
  let handle = dirHandle
  for (const segment of segments.slice(0, -1)) {
    handle = await handle.getDirectoryHandle(segment, { create: true })
  }
  return handle
}

/**
 * Write one entry's bytes, inflating when the archive stored it deflated.
 * @param {FileSystemDirectoryHandle} dirHandle the directory to extract into.
 * @param {string} name the entry name.
 * @param {number} method 0 = stored, 8 = deflate (zip).
 * @param {Uint8Array} data the entry's compressed bytes.
 * @returns {Promise<void>} once the file is written.
 */
async function writeEntry(dirHandle, name, method, data) {
  const segments = safeSegments(name)
  if (segments.length === 0) return // directory entry
  const parent = await parentHandleOf(dirHandle, segments)
  const fileHandle = await parent.getFileHandle(segments[segments.length - 1], { create: true })
  const stream = method === 0
    ? new Blob([data]).stream()
    : new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const writable = await fileHandle.createWritable()
  await writable.write(await new Response(stream).blob())
  await writable.close()
}

/**
 * Extract a zip archive from its bytes.
 * @param {ArrayBuffer} buffer the archive bytes.
 * @param {FileSystemDirectoryHandle} dirHandle the directory to extract into.
 * @returns {Promise<void>} once every entry is written.
 */
async function extractZip(buffer, dirHandle) {
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)
  // End of central directory: scan the trailing 64 KiB for its signature.
  let eocd = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65536); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) throw new Error('not a zip')
  const entryCount = view.getUint16(eocd + 10, true)
  let offset = view.getUint32(eocd + 16, true)
  for (let n = 0; n < entryCount; n += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('bad central directory')
    const method = view.getUint16(offset + 10, true)
    const compressedSize = view.getUint32(offset + 20, true)
    const nameLength = view.getUint16(offset + 28, true)
    const extraLength = view.getUint16(offset + 30, true)
    const localOffset = view.getUint32(offset + 42, true)
    const name = decodeField(bytes, offset + 46, nameLength)
    offset += 46 + nameLength + extraLength
    if (name.endsWith('/')) continue // directory entry
    if (method !== 0 && method !== 8) throw new Error(`unsupported zip method ${method}: ${name}`)
    if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('bad local header')
    const dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true)
    await writeEntry(dirHandle, name, method, bytes.subarray(dataStart, dataStart + compressedSize))
  }
}

/**
 * Extract a tar (optionally gzip-compressed) archive from its bytes.
 * @param {ArrayBuffer} buffer the archive bytes.
 * @param {FileSystemDirectoryHandle} dirHandle the directory to extract into.
 * @param {boolean} gunzip whether the bytes are gzip-compressed.
 * @returns {Promise<void>} once every entry is written.
 */
async function extractTar(buffer, dirHandle, gunzip) {
  let bytes = new Uint8Array(buffer)
  if (gunzip === true) {
    bytes = new Uint8Array(await new Response(
      new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer())
  }
  let offset = 0
  while (offset + 512 <= bytes.length) {
    const name = decodeField(bytes, offset, 100).replace(/\0.*$/, '')
    if (name === '') break // two zero blocks end the archive
    const size = Number.parseInt(decodeField(bytes, offset + 124, 12).replace(/\0.*$/, '').trim() || '0', 8)
    if (!Number.isFinite(size)) throw new Error(`bad tar size: ${name}`)
    const type = String.fromCharCode(bytes[offset + 156])
    if ((type === '0' || type === '\0') && size > 0) {
      await writeEntry(dirHandle, name, 0, bytes.subarray(offset + 512, offset + 512 + size))
    }
    offset += 512 + size + ((512 - (size % 512)) % 512)
  }
}

/**
 * Extract every archive in dirHandle in place, deleting each one after a
 * successful extraction so a later download does not unpack it again.
 * @param {FileSystemDirectoryHandle} dirHandle the directory to scan.
 * @returns {Promise<number>} how many archives were extracted.
 */
export async function extractArchivesInPlace(dirHandle) {
  let count = 0
  for await (const entry of dirHandle.values()) {
    if (entry.kind !== 'file' || !isArchiveName(entry.name)) continue
    try {
      const lower = entry.name.toLowerCase()
      const file = await entry.getFile()
      if (lower.endsWith('.zip')) await extractZip(await file.arrayBuffer(), dirHandle)
      else await extractTar(await file.arrayBuffer(), dirHandle, lower.endsWith('.gz') || lower.endsWith('.tgz'))
      await dirHandle.removeEntry(entry.name)
      count += 1
    } catch (error) {
      console.warn('dsh-jira-board: archive extraction failed', entry.name, error)
    }
  }
  return count
}
