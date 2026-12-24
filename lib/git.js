/**
 * Read-only Git branch discovery for the Jira panel's analysis setup.
 *
 * Only local refs are read, with plain filesystem calls: no shell, no hooks and
 * no writes. A `.git` file (worktree or submodule) is followed to its gitdir.
 * Packed refs and loose refs are merged, and the checked-out branch is marked.
 */
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, resolve, isAbsolute } from 'node:path'

/** Longest path this helper accepts from the browser. */
const MAX_PATH_CHARS = 4096

/** Longest packed-refs file parsed; anything larger is reported as unknown. */
const MAX_PACKED_BYTES = 8 * 1024 * 1024

/**
 * Reject paths the browser should not be able to ask about.
 * @param {unknown} raw request value.
 * @returns {string} an absolute directory path.
 */
export function normalizeRepoPath(raw) {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (value === '' || value.length > MAX_PATH_CHARS || value.includes('\0')) {
    throw new Error('Choose a source directory first.')
  }
  if (!isAbsolute(value)) throw new Error('The source path must be absolute.')
  return resolve(value)
}

/**
 * Resolve a repository's git directory, following a `.git` indirection file.
 * @param {string} repoPath repository root.
 * @returns {Promise<string | null>} the git directory, or null when absent.
 */
async function gitDirOf(repoPath) {
  const dotGit = join(repoPath, '.git')
  let info
  try {
    info = await stat(dotGit)
  } catch {
    return null
  }
  if (info.isDirectory()) return dotGit
  if (!info.isFile()) return null
  let text
  try {
    text = await readFile(dotGit, 'utf8')
  } catch {
    return null
  }
  const match = /^gitdir:\s*(.+?)\s*$/m.exec(text)
  if (match === null) return null
  return resolve(repoPath, match[1])
}

/**
 * Read the checked-out branch from HEAD.
 * @param {string} gitDir git directory.
 * @returns {Promise<string | null>} branch name, or null when detached or absent.
 */
async function currentBranchOf(gitDir) {
  let head
  try {
    head = await readFile(join(gitDir, 'HEAD'), 'utf8')
  } catch {
    return null
  }
  const match = /^ref:\s*refs\/heads\/(.+?)\s*$/m.exec(head)
  return match === null ? null : match[1]
}

/**
 * Walk loose refs under `<gitDir>/refs/heads`, skipping lock files.
 * @param {string} gitDir git directory.
 * @returns {Promise<string[]>} branch names.
 */
async function looseBranches(gitDir) {
  const root = join(gitDir, 'refs', 'heads')
  const found = []
  async function walk(dir, prefix) {
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name.endsWith('.lock')) continue
      const name = prefix === '' ? entry.name : `${prefix}/${entry.name}`
      if (entry.isDirectory()) await walk(join(dir, entry.name), name)
      else if (entry.isFile()) found.push(name)
    }
  }
  await walk(root, '')
  return found
}

/**
 * Read branch names listed in packed-refs.
 * @param {string} gitDir git directory.
 * @returns {Promise<string[]>} branch names.
 */
async function packedBranches(gitDir) {
  let text
  try {
    const info = await stat(join(gitDir, 'packed-refs'))
    if (info.size > MAX_PACKED_BYTES) return []
    text = await readFile(join(gitDir, 'packed-refs'), 'utf8')
  } catch {
    return []
  }
  const prefix = 'refs/heads/'
  const found = []
  for (const line of text.split('\n')) {
    if (line === '' || line.startsWith('#') || line.startsWith('^')) continue
    const parts = line.trim().split(/\s+/)
    if (parts.length < 2 || !parts[1].startsWith(prefix)) continue
    const name = parts[1].slice(prefix.length)
    if (name !== '') found.push(name)
  }
  return found
}

/**
 * List the local branches of one repository for the analysis setup.
 * @param {string} repoPath repository root.
 * @returns {Promise<{path: string, current: string | null, branches: string[]}>} branch facts.
 */
export async function readBranches(repoPath) {
  const gitDir = await gitDirOf(repoPath)
  if (gitDir === null) throw new Error('No Git repository was found in this folder.')
  const [current, loose, packed] = await Promise.all([
    currentBranchOf(gitDir),
    looseBranches(gitDir),
    packedBranches(gitDir),
  ])
  const branches = [...new Set([...loose, ...packed])].sort((a, b) => a.localeCompare(b))
  if (branches.length === 0) throw new Error('This repository has no local branches yet.')
  return { path: repoPath, current, branches }
}
