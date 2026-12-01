{ pkgs }:
{
  # Keep the baseline binary and native-addon fix used by the NixOS package.
  bun = pkgs.bun.overrideAttrs (finalAttrs: previousAttrs: {
    version = "1.4.4";
    src = pkgs.fetchurl {
      url = "https://github.com/oven-sh/bun/releases/download/bun-v${finalAttrs.version}/bun-linux-x64-baseline.zip";
      hash = "sha256-4ERutVmVdy65iUvrrppr42jZhai5Jx7hJEhvmUbu3XY=";
    };
    buildInputs = previousAttrs.buildInputs ++ [ pkgs.stdenv.cc.cc.lib ];
    postInstall = (previousAttrs.postInstall or "") + ''
      ${pkgs.patchelf}/bin/patchelf --add-needed libstdc++.so.6 "$out/bin/bun"
    '';
  });
}
