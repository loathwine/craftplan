{
  description = "CraftPlan - Minecraft-style project planning";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f {
        pkgs = import nixpkgs { inherit system; };
      });
    in
    {
      devShells = forAllSystems ({ pkgs }: {
        default = pkgs.mkShell {
          buildInputs = [ pkgs.nodejs_22 ];
          shellHook = ''
            ln -sfnT ${self.packages.${pkgs.stdenv.hostPlatform.system}.nodeModules}/lib/node_modules node_modules
          '';
        };
        # For headless demo recording: chromium drives the page frame-by-frame
        # via CDP; ffmpeg stitches the captured PNGs into MP4.
        record = pkgs.mkShell {
          inputsFrom = [ self.devShells.${pkgs.stdenv.hostPlatform.system}.default ];
          buildInputs = [ pkgs.chromium pkgs.ffmpeg ];
        };
      });

      packages = forAllSystems ({ pkgs }:
        let
          npmDepsHash = "sha256-RotoC/2RhVMy9mjVElcNw+1xfwL15zdt4ye4K4EeWrc=";
        in
        rec {
          # Just node_modules, built from package.json + the lockfile only.
          # The dev shells link to this, so editing source or adding plan
          # files no longer rebuilds anything (the shell used to depend on the
          # full package, i.e. a fresh npm install + a 370 MB copy of public/
          # after every change).
          nodeModules = pkgs.buildNpmPackage {
            pname = "craftplan-node-modules";
            version = "0.1.0";
            src = pkgs.lib.fileset.toSource {
              root = ./.;
              fileset = pkgs.lib.fileset.unions [ ./package.json ./package-lock.json ];
            };
            inherit npmDepsHash;
            dontNpmBuild = true;
            installPhase = ''
              mkdir -p $out/lib
              cp -r node_modules $out/lib/
            '';
          };

          default = pkgs.stdenvNoCC.mkDerivation {
            pname = "craftplan";
            version = "0.1.0";
            # server.js imports ./scripts/{ai,geometry,sandbox-runner}.mjs, so
            # scripts/ must ship too (it was missing: `nix run` died on import).
            src = pkgs.lib.fileset.toSource {
              root = ./.;
              fileset = pkgs.lib.fileset.unions [ ./server.js ./package.json ./public ./scripts ];
            };
            dontBuild = true;
            installPhase = ''
              mkdir -p $out/{lib,bin}
              cp -r server.js package.json public scripts $out/lib/
              ln -s ${nodeModules}/lib/node_modules $out/lib/node_modules
              cat > $out/bin/craftplan <<EOF
              #!${pkgs.bash}/bin/bash
              exec ${pkgs.nodejs_22}/bin/node $out/lib/server.js "\$@"
              EOF
              chmod +x $out/bin/craftplan
            '';
            meta.mainProgram = "craftplan";
          };
        });
    };
}
