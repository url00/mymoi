# NixOS development installation

The flake provides Bun 1.4.4, its native-addon libraries, a development shell,
and a Home Manager module that installs `moi` from a writable checkout. It does
not compile or install production assets. The current runtime targets x86-64 Linux.

Import `homeManagerModules.default` and configure:

```nix
programs.mymoi = {
  enable = true;
  checkoutPath = "/home/nathanb/Residence/mymoi";
};
```

The module also installs the patched Bun. Install checkout dependencies once,
and again after dependency changes:

```sh
cd /home/nathanb/Residence/mymoi
nix develop --command bun install --frozen-lockfile
```

Run `moi start` from any directory. The launcher adds `--dev`, enabling frontend
reloads and server restarts without a Nix rebuild. It preserves the calling
directory for commands such as `moi bundle`. Existing `dist/` assets are ignored
in development mode. The launcher never installs dependencies automatically.

For a temporary checkout override, set `MOI_CHECKOUT`. Without Home Manager,
`nix build .#moi` produces a launcher defaulting to `$HOME/mymoi`, also overridable
with `MOI_CHECKOUT`. `nix develop` makes the patched Bun available for repository
commands such as `bun run dev` and `bun run check:repo`.

## Consuming the flake locally

For a separate machine configuration flake, reference the small standalone
flake under `nix/`:

```nix
inputs.mymoi = {
  url = "path:/home/nathanb/Residence/mymoi/nix";
  inputs.nixpkgs.follows = "nixpkgs";
};
```

Import `mymoi.homeManagerModules.default` in Home Manager, or add it to
`home-manager.sharedModules` when using the NixOS Home Manager module. Configure
the checkout path for each machine. The input URL must point to the `nix/`
directory of an existing checkout on the machine evaluating the configuration; override it or edit the
URL for machines using another location. Only the `nix/` directory is
snapshotted, excluding application source, dependencies, and generated assets. The repository-root flake exposes the same outputs.

The lockfile pins the Nix integration. After changing the flake or files under
`nix/`, run `nix flake update mymoi` in the consuming configuration and rebuild.
Edits to application source run directly from the checkout and need no lockfile
update or Nix rebuild. Keep the integration files in version control when
transferring to another machine.

## Switching an existing installation

Build and activate the machine configuration to replace the old `moi` package.
An already running server keeps using its existing code until restarted. Stop
it through the mechanism that started it, then run the new `moi start`. Both
versions use the same default ports, so only one can run at a time. This module
does not install a background service; the upstream `moi service` command refuses
source checkouts. Keep application data and workspace files when switching.
