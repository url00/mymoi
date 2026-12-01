{
  description = "Moi development runtime and Home Manager integration";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/c3eea5b2156db11c7eeeada3dc737711255b253e";

  # Keep a small standalone entry point for local machine configurations.
  outputs = inputs: (import ./nix/flake.nix).outputs inputs;
}
