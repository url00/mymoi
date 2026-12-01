{
  description = "Moi development runtime and Home Manager integration";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/c3eea5b2156db11c7eeeada3dc737711255b253e";

  outputs = { self, nixpkgs }: let
    system = "x86_64-linux";
    pkgs = import nixpkgs {
      inherit system;
      config.allowUnfreePredicate = pkg: nixpkgs.lib.getName pkg == "moi";
    };
    runtime = import ./runtime.nix { inherit pkgs; };
  in {
    lib.mkMoi = args: import ./package.nix args;
    homeManagerModules.default = import ./home-manager.nix;
    packages.${system} = {
      default = self.packages.${system}.moi;
      moi = self.lib.mkMoi { inherit pkgs; };
      bun = runtime.bun;
    };
    devShells.${system}.default = pkgs.mkShell {
      packages = [ runtime.bun pkgs.xdg-utils ];
    };
  };
}
