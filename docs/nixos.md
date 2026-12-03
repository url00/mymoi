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

The module also installs the patched Bun. On first run, the launcher installs
checkout dependencies with `bun install --frozen-lockfile` when `node_modules`
is missing. After dependency changes, reinstall them manually:

```sh
cd /home/nathanb/Residence/mymoi
nix develop --command bun install --frozen-lockfile
```

Run `moi start` from any directory. The launcher adds `--dev`, enabling frontend
hot reload and loading backend code from the checkout at startup. It preserves
the calling directory for commands such as `moi bundle`. Existing `dist/` assets
are ignored in development mode.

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
it through the mechanism that started it, then start the fork through the host's
configured service or run `moi start` for a manual launch. Both versions use
the same default ports, so only one can run at a time. Keep application data and
workspace files when switching. For startup at login, declare a service in the
host configuration. The upstream `moi service install` command requires a
global installation.

## Residence laptop service

On the `current-laptop` NixOS configuration (hostname `nixos`), Home Manager
enables `mymoi.service` for `nathanb` at user login. The unit is defined in
`/home/nathanb/Residence/mynix/hosts/current-laptop/default.nix`. It runs
`/etc/profiles/per-user/nathanb/bin/moi start`, whose launcher adds `--dev`
and loads the writable `/home/nathanb/Residence/mymoi` checkout. Use the existing
service when working on this host. A second `moi start` would contend for the
same HTTP port (`13337`) and control port (`13059`).

- **Backend changes** take effect at service startup. Finish and check the
  batch of edits, wait for active Moi agent runs to finish, and restart once
  before testing. A restart ends runs hosted by the service, so use a terminal
  or agent session outside Moi to issue the restart and verify the result.
- **Frontend and workspace applets** keep their usual workflows. Client changes
  hot-reload in the browser. Dynamic view creation and applet bundling use
  `moi views create` and `moi bundle` while the server is running.
- **Dependencies and startup files** also take effect at service startup. After
  dependency changes, run `nix develop --command bun install --frozen-lockfile`
  from the fork checkout, then restart the service.
- **Nix integration** updates under this checkout's `nix/` directory require
  `nix flake update mymoi` from `/home/nathanb/Residence/mynix`, followed by
  `sudo nixos-rebuild switch`. If the launcher or Bun changes, restart the
  service after activation. The current unit uses a stable profile path, so a
  new launcher behind that path leaves the unit definition identical. To have
  Home Manager restart the service when the launcher changes, the host unit can
  reference the launcher's Nix store path in `ExecStart` or `X-Restart-Triggers`.

Check `curl -fsS http://127.0.0.1:13337/status` for busy harnesses before
restarting. Once active runs have finished, run these as `nathanb` to restart
the unit and confirm it is serving requests.

```sh
systemctl --user restart mymoi.service
systemctl --user status mymoi.service
curl -fsS http://127.0.0.1:13337/status
```

If startup fails, check `journalctl --user -u mymoi.service -n 50 --no-pager`.
