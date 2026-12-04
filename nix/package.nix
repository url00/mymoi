{ pkgs, checkoutPath ? null }:
let
  inherit (pkgs) lib;
  runtime = import ./runtime.nix { inherit pkgs; };
in pkgs.writeShellApplication {
  name = "moi";
  runtimeInputs = [ runtime.bun pkgs.xdg-utils ];
  text = ''
    # Agent subprocesses must find this launcher even with an inherited release PATH.
    export PATH="''${BASH_SOURCE[0]%/*}:$PATH"
    checkout=${if checkoutPath == null then ''"$HOME/mymoi"'' else lib.escapeShellArg checkoutPath}
    checkout="''${MOI_CHECKOUT:-$checkout}"
    if [[ ! -f "$checkout/server/cli.ts" ]]; then
      echo "Moi checkout not found at $checkout" >&2
      echo "Set programs.mymoi.checkoutPath or MOI_CHECKOUT to your source checkout" >&2
      exit 1
    fi
    # First run on a fresh checkout: install dependencies from the lockfile.
    # A failed install removes the partial tree so the next run retries.
    if [[ ! -d "$checkout/node_modules" ]]; then
      echo "Moi dependencies are missing; running bun install --frozen-lockfile in $checkout" >&2
      if ! (cd "$checkout" && bun install --frozen-lockfile >&2); then
        rm -rf "$checkout/node_modules"
        echo "Moi dependency install failed; fix the error above and rerun" >&2
        exit 1
      fi
    fi
    # Preserve the caller's directory: workspace CLI commands resolve it here.
    # Development startup ignores stale dist/ and enables the reload supervisor.
    if [[ "''${1:-}" == start ]]; then
      set -- "$@" --dev
    fi
    exec ${lib.getExe runtime.bun} "$checkout/bin/moi.mjs" "$@"
  '';
  meta = {
    description = "Run Moi from a writable source checkout";
    license = lib.licenses.elastic20;
    platforms = [ "x86_64-linux" ];
    mainProgram = "moi";
  };
}
