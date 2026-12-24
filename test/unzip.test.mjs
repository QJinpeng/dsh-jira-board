/**
 * Checks the in-place archive extraction against real archives on disk, using
 * a small stand-in for the browser's FileSystemDirectoryHandle so the module's
 * parsing and path handling can run under Node.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { tmpdir } from 'node:os'
import { extractArchivesInPlace, isArchiveName } from '../client/unzip.js'

/** Stand-in for a FileSystemFileHandle over one real path. */
class FakeFileHandle {
  constructor(path) {
    this.path = path
  }

  /** @returns {Promise<object>} the writable the module writes through. */
  async createWritable() {
    const chunks = []
    return {
      write: async chunk => { chunks.push(new Uint8Array(await chunk.arrayBuffer())) },
      close: async () => { await writeFile(this.path, Buffer.concat(chunks.map(chunk => Buffer.from(chunk)))) },
    }
  }

  /** @returns {Promise<File>} the file's current bytes. */
  async getFile() {
    return new File([await readFile(this.path)], basename(this.path))
  }
}

/** Stand-in for a FileSystemDirectoryHandle over one real directory. */
class FakeDirHandle {
  constructor(path) {
    this.path = path
    this.kind = 'directory'
  }

  async getDirectoryHandle(name, { create = false } = {}) {
    const target = join(this.path, name)
    if (create) await mkdir(target, { recursive: true })
    else if (!existsSync(target)) throw new Error(`no such directory: ${name}`)
    return new FakeDirHandle(target)
  }

  async getFileHandle(name, { create = false } = {}) {
    const target = join(this.path, name)
    if (!create && !existsSync(target)) throw new Error(`no such file: ${name}`)
    return new FakeFileHandle(target)
  }

  async removeEntry(name) {
    await rm(join(this.path, name), { recursive: true, force: true })
  }

  async *values() {
    for (const entry of await readdir(this.path, { withFileTypes: true })) {
      const path = join(this.path, entry.name)
      yield entry.isDirectory()
        ? new FakeDirHandle(path)
        : { kind: 'file', name: entry.name, getFile: async () => new File([await readFile(path)], entry.name) }
    }
  }
}

/** @returns {Promise<string>} a fresh directory to work in. */
async function workspace() {
  return mkdtemp(join(tmpdir(), 'dsh-jira-board-unzip-'))
}

/** @returns {boolean} whether an executable is on PATH. */
function has(command) {
  try {
    execFileSync('which', [command], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

test('zip: extracts nested files and removes the archive', { skip: !has('zip') }, async () => {
  const dir = await workspace()
  try {
    const stage = join(dir, 'stage')
    await mkdir(join(stage, 'nested'), { recursive: true })
    await writeFile(join(stage, 'root.txt'), 'root')
    await writeFile(join(stage, 'nested', 'inner.txt'), 'inner')
    execFileSync('zip', ['-qr', join(dir, 'bundle.zip'), '.'], { cwd: stage })

    const extracted = await extractArchivesInPlace(new FakeDirHandle(dir))

    assert.equal(extracted, 1)
    assert.equal(await readFile(join(dir, 'root.txt'), 'utf8'), 'root')
    assert.equal(await readFile(join(dir, 'nested', 'inner.txt'), 'utf8'), 'inner')
    assert.equal(existsSync(join(dir, 'bundle.zip')), false)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('zip: stored (uncompressed) entries extract too', { skip: !has('zip') }, async () => {
  const dir = await workspace()
  try {
    await writeFile(join(dir, 'plain.txt'), 'stored')
    execFileSync('zip', ['-q0', join(dir, 'stored.zip'), 'plain.txt'], { cwd: dir })

    assert.equal(await extractArchivesInPlace(new FakeDirHandle(dir)), 1)
    assert.equal(await readFile(join(dir, 'plain.txt'), 'utf8'), 'stored')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('tar.gz: extracts files and removes the archive', { skip: !has('tar') }, async () => {
  const dir = await workspace()
  try {
    const stage = join(dir, 'stage')
    await mkdir(join(stage, 'nested'), { recursive: true })
    await writeFile(join(stage, 'root.txt'), 'root')
    await writeFile(join(stage, 'nested', 'inner.txt'), 'inner')
    execFileSync('tar', ['-czf', join(dir, 'bundle.tar.gz'), '-C', stage, '.'])

    assert.equal(await extractArchivesInPlace(new FakeDirHandle(dir)), 1)
    assert.equal(await readFile(join(dir, 'root.txt'), 'utf8'), 'root')
    assert.equal(await readFile(join(dir, 'nested', 'inner.txt'), 'utf8'), 'inner')
    assert.equal(existsSync(join(dir, 'bundle.tar.gz')), false)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('zip: an entry escaping the target directory is refused', { skip: !has('python3') }, async () => {
  const dir = await workspace()
  try {
    const archive = join(dir, 'evil.zip')
    execFileSync('python3', ['-c', [
      'import sys, zipfile',
      'with zipfile.ZipFile(sys.argv[1], "w") as archive:',
      '    archive.writestr("../escaped.txt", "escaped")',
    ].join('\n'), archive])

    assert.equal(await extractArchivesInPlace(new FakeDirHandle(dir)), 0)
    assert.equal(existsSync(join(dir, '..', 'escaped.txt')), false)
    assert.equal(existsSync(archive), true)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('isArchiveName accepts the supported extensions only', () => {
  for (const name of ['a.zip', 'a.tar', 'a.tar.gz', 'a.TGZ']) assert.equal(isArchiveName(name), true)
  for (const name of ['a.txt', 'a.gz', 'a.zip.txt', 'a.tar.xz']) assert.equal(isArchiveName(name), false)
})
