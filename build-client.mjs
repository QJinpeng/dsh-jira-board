/**
 * Bundle the browser half's sources under client/ back into the single
 * client.js the host's ModuleLoader loads.
 *
 * React is not bundled: the host injects it through factory(require), so it is
 * marked external and stays a runtime global. DSH's shared UI atoms are
 * external for the same reason — the host serves them from its own client
 * rows. Everything else — dictionaries, CSS, icons, components, the panel — is
 * inlined.
 */
import { build } from 'esbuild'
import { rename } from 'node:fs/promises'

await build({
  entryPoints: ['client/main.js'],
  bundle: true,
  minify: false,
  format: 'iife',
  outfile: 'client.js.bundled',
  external: ['react', '@deepseek-ai/dsh-client-ui-primitives/client'],
  logLevel: 'info',
})

// esbuild refuses to write over its own entry file, so swap the files.
await rename('client.js.bundled', 'client.js')

console.log('client.js bundled from client/')
