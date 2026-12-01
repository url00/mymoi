{ config, lib, pkgs, ... }:
let
  cfg = config.programs.mymoi;
  runtime = import ./runtime.nix { inherit pkgs; };
in {
  options.programs.mymoi = {
    enable = lib.mkEnableOption "Moi from a writable source checkout";
    checkoutPath = lib.mkOption {
      type = lib.types.strMatching "/.*";
      default = "${config.home.homeDirectory}/mymoi";
      description = "Absolute path to the writable Moi checkout, with dependencies installed using Bun.";
    };
  };
  config = lib.mkIf cfg.enable {
    home.packages = [
      runtime.bun
      (import ./package.nix { inherit pkgs; inherit (cfg) checkoutPath; })
    ];
  };
}
