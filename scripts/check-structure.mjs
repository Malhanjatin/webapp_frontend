/**
 * Fails the build when code breaks the separation rules in the README ("Structure").
 * Run it alone with: npm run check
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, posix, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const FEATURE_FOLDERS = ['api', 'components', 'contexts', 'hooks', 'pages', 'styles', 'utils']
const FEATURE_FILES = ['index.ts', 'routes.tsx']

const problems = []
const uses = new Map() // feature -> features it imports

const files = readdirSync(SRC, { recursive: true })
  .map((file) => file.split(sep).join('/'))
  .filter((file) => /\.(tsx?|css)$/.test(file))

/**
 * Finds which part of src a path belongs to: 'features/auth/api/http' -> { layer: 'features', feature:
 * 'auth', inside: true }.
 *
 * @param path - Path below src.
 * @returns The layer, and for a feature its name and whether the path is private to it.
 */
function locate(path) {
  const [layer, feature, ...rest] = path.split('/')
  return layer === 'features' ? { layer, feature, inside: rest.length > 0 && rest.join('/') !== 'index' } : { layer }
}

/**
 * Lists the project files a file imports.
 *
 * @param file - Path below src.
 * @returns Paths below src, without extensions. Packages are left out.
 */
function importsOf(file) {
  const code = readFileSync(join(SRC, file), 'utf8')
  const found = code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+)['"]([^'"]+)['"]/g)
  return [...found]
    .map(([, target]) => target)
    .filter((target) => /^(@\/|\.)/.test(target))
    .map((target) => (target.startsWith('@/') ? target.slice(2) : posix.join(dirname(file), target)))
}

for (const file of files) {
  const from = locate(file)

  if (from.layer === 'features') {
    const [, , part, ...rest] = file.split('/')
    if (!(rest.length ? FEATURE_FOLDERS : FEATURE_FILES).includes(part)) {
      problems.push(`${file}: a feature holds only ${[...FEATURE_FOLDERS, ...FEATURE_FILES].join(', ')}`)
    }
  }

  for (const target of importsOf(file)) {
    const to = locate(target)
    const fail = (why) => problems.push(`${file} imports ${target}: ${why}`)

    if (from.layer === 'config' && to.layer !== 'config') fail('config must not depend on other code')
    if (from.layer === 'shared' && !['shared', 'config'].includes(to.layer)) fail('shared must not know about features or app')
    if (from.layer === 'features' && to.layer === 'app') fail('features must not depend on app')
    if (to.layer === 'features' && to.feature !== from.feature) {
      if (to.inside) fail(`use '@/features/${to.feature}' instead of a file inside it`)
      if (from.feature) uses.set(from.feature, (uses.get(from.feature) ?? new Set()).add(to.feature))
    }
  }
}

/**
 * Looks for features that need each other. Such features can't be changed or removed separately.
 *
 * @param feature - Where to start.
 * @param trail - Features visited so far.
 * @returns The circle as a list of names, or undefined.
 */
function findCycle(feature, trail = []) {
  if (trail.includes(feature)) return [...trail.slice(trail.indexOf(feature)), feature]
  for (const next of uses.get(feature) ?? []) {
    const cycle = findCycle(next, [...trail, feature])
    if (cycle) return cycle
  }
}
for (const feature of uses.keys()) {
  const cycle = findCycle(feature)
  if (cycle) {
    problems.push(`features import each other in a circle: ${cycle.join(' -> ')}`)
    break
  }
}

if (problems.length) {
  console.error(`Structure problems:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`Structure OK: ${files.length} files checked`)
