import { copyFileSync, mkdirSync, realpathSync } from 'node:fs'
import { resolve, dirname, sep } from 'node:path'
import { publicFiles } from './public-files.mjs'
const root = realpathSync('public') + sep
for (const path of publicFiles) {
  const src = realpathSync(resolve('public', path))
  const dest = resolve('dist', path)
  if (!src.startsWith(root) || !dest.startsWith(resolve('dist') + sep)) throw Error(path)
  mkdirSync(dirname(dest), { recursive: true })
  copyFileSync(src, dest)
}
console.log('Included ' + publicFiles.length + ' reviewed public assets.')
