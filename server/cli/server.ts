import { isBundled, serverEntry } from '../package-paths'
import { packageManager } from '../../package.json'

export function assertDevRuntime(version = Bun.version): void {
  if (isBundled) throw new Error('Development mode requires a Moi source checkout')
  // Reuse CI's baseline; packageManager does not select the local executable.
  const requiredVersion = packageManager.slice('bun@'.length)
  if (!Bun.semver.satisfies(version, `>=${requiredVersion}`)) {
    throw new Error(
      `Moi development requires Bun ${requiredVersion} or newer (running ${version}). ` +
        `Run \`bun upgrade --version ${requiredVersion}\`, then restart \`bun run dev\`.`
    )
  }
}

// Spawn the server as a child. MOI_SERVER=1 tells the child it is the actual
// server process. Both launch modes run it without a file watcher.
export function spawnServer(
  cwd: string,
  env: Record<string, string | undefined> = process.env,
  args: string[] = []
): ReturnType<typeof Bun.spawn> {
  // Keep the checked runtime instead of resolving a different Bun on PATH.
  const argv = [process.execPath, serverEntry('cli.ts'), 'start', ...args]
  return Bun.spawn(argv, {
    stdin: 'inherit',
    stdout: 'inherit',
    stderr: 'inherit',
    cwd,
    env: {
      ...env,
      MOI_SERVER: '1'
    }
  })
}

export function runDevServer(
  projectRoot: string,
  env: Record<string, string | undefined>
): Promise<number> {
  const child = spawnServer(projectRoot, env)

  // Let the child close its listeners and workers before the launcher exits.
  for (const sig of ['SIGINT', 'SIGTERM'] as const) {
    process.on(sig, () => {
      try {
        child.kill('SIGTERM')
      } catch {}
    })
  }

  return child.exited
}
