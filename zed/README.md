# BennuGD for Zed

Highlights `.prg` files, lists their processes and functions in the
outline, starts `bgdc-lsp` for language features, and registers the
`bennugd` Debug Adapter Protocol adapter, which launches `bgdi-dap`.

Zed builds the highlighting grammar from
[`tree-sitter-bennugd/`](../tree-sitter-bennugd/grammar.js) at the commit
that `extension.toml` names in `[grammars.bennugd]`, using the wasi-sdk it
downloads on first install. To try a grammar change before pushing it,
point `repository` at a local clone with a `file://` URL and set `rev` to a
commit of that clone.

## Language features

With `bgdc-lsp` on `PATH` next to `bgdc`, Zed gets completion, go to
definition, hover, signature help, document symbols and compiler errors as
you type, as in VS Code. See
[bgdc-lsp](https://github.com/humbertodias/BennuGD64/blob/main/doc/lsp.md)
for details and limits. For another location, or several programs in one
workspace, set it in Zed's `settings.json`:

```json
{
  "lsp": {
    "bgdc-lsp": {
      "binary": { "path": "/opt/bennugd64/bin/bgdc-lsp" },
      "initialization_options": {
        "compiler": "/opt/bennugd64/bin/bgdc",
        "mainFile": "src/main.prg"
      }
    }
  }
}
```

`compiler` replaces the `bgdc` next to `bgdc-lsp`. `mainFile` is the main
program, relative to the workspace folder; files it includes are analysed
through it. Leave both out to use the defaults.

## Requirements

- Zed with debugger-extension support.
- `bgdi-dap` installed and executable.
- `bgdi-dap` must speak Debug Adapter Protocol over stdin/stdout.
- Optional: `bgdc-lsp` with `bgdc` for language features.
- Rust installed with `rustup`. Zed compiles the extension to the
  `wasm32-wasip2` target on install (see below).

## Install as a development extension

1. Extract this ZIP.
2. Open Zed.
3. Open the Command Palette and run **zed: install dev extension**.
4. Select the extracted `zed-bennugd` directory.
5. Restart/reload the extension if Zed requests it.

The first install also downloads the wasi-sdk to compile the grammar.

### Rust and the `wasm32-wasip2` target

Zed compiles the extension to the `wasm32-wasip2` target and uses
`rustup` to add that target when it is missing. A Rust without `rustup`,
such as Homebrew's `rust` formula, cannot add targets, and the install
fails with "Failed to install dev extension: compiling Rust extension". Zed's
log (**zed: open log**) then says that the `wasm32-wasip2` target is not
installed and `rustup` is not available.

On macOS with Homebrew, replace the `rust` formula with `rustup`. The
`rustup` formula is keg-only, so put it on `PATH` ahead of
`/opt/homebrew/bin`:

```sh
brew uninstall rust
brew install rustup
echo 'export PATH="$(brew --prefix rustup)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
rustup default stable
rustup target add wasm32-wasip2
```

Quit and reopen Zed so that it sees the new `PATH`, then install the
extension again. `cargo` and `rustc` keep working for other projects
through `rustup`.

## Configure a project

Create `.zed/debug.json` in your BennuGD project:

```json
[
  {
    "label": "Debug current PRG",
    "adapter": "bennugd",
    "request": "launch",
    "program": "$ZED_FILE",
    "cwd": "$ZED_WORKTREE_ROOT"
  },
  {
    "label": "Attach to bgdi-debug",
    "adapter": "bennugd",
    "request": "attach",
    "port": 4711,
    "cwd": "$ZED_WORKTREE_ROOT"
  }
]
```

The attach configuration connects to a game started with
`bgdi-debug --debug --listen 4711 main.dcb` (Linux and macOS), from a
terminal, a script or another machine. Set `cwd` to the folder the DCB was
compiled from. Disconnecting leaves the game running and listening again;
stopping ends it. See [Attach over TCP](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md#attach-over-tcp).

If Zed cannot find `bgdi-dap` through `PATH`, configure its full path in the
debug adapter settings or use the `adapterPath` field in `.zed/debug.json`:

```json
{
  "label": "Debug current PRG",
  "adapter": "bennugd",
  "request": "launch",
  "program": "$ZED_FILE",
  "cwd": "$ZED_WORKTREE_ROOT",
  "adapterPath": "/opt/homebrew/bin/bgdi-dap"
}
```

## Debug on another machine

Add a `remote` object to a launch configuration to run the game on another
machine, such as a Linux PC or a Raspberry Pi, over SSH:

```json
{
  "label": "Debug on remote machine",
  "adapter": "bennugd",
  "request": "launch",
  "program": "$ZED_FILE",
  "cwd": "$ZED_WORKTREE_ROOT",
  "stopOnEntry": true,
  "remote": {
    "ssh": "user@host",
    "interpreter": "/home/user/BennuGD64/build-static/core/bgdi/src/bgdi-debug",
    "env": { "DISPLAY": ":0" }
  }
}
```

Requirements:

- Key-based SSH login. The adapter runs ssh with `BatchMode=yes`, so it
  cannot ask for a password. `ssh -o BatchMode=yes user@host true` must
  succeed without a prompt, and the host key must already be known.
- `ssh` and `tar` on this machine; POSIX `sh`, `tar` and `mktemp` on the
  remote one.
- A `bgdi-debug` on the remote machine built from the same BennuGD64
  version as the local `bgdc`, so it loads the DCB.
- A `bgdi-dap` with remote support (BennuGD64 after PR #52).

Each launch compiles the PRG here, uploads the files of `cwd` and starts a
fresh game: the VM state does not carry over between sessions. Breakpoints
use the local source paths. Stopping the session or losing the SSH
connection ends the remote game and removes its temporary directory. To
show the window on the remote desktop, keep a user logged in there and set
`DISPLAY`, or `WAYLAND_DISPLAY` and `XDG_RUNTIME_DIR`, in `env`; without a
desktop use `"SDL_VIDEO_DRIVER": "dummy"`. `embedded` is not supported. List
only what the game reads in `files` to keep uploads small.

| Property | Meaning |
| --- | --- |
| `ssh` | Required. Destination, such as `user@host` or a `Host` from `~/.ssh/config`. |
| `options` | Extra ssh arguments, such as `["-p", "2222", "-i", "/Users/me/.ssh/id_game"]`. Use absolute paths; `~` is not expanded. |
| `directory` | Remote directory for the files, kept after the session. Defaults to a temporary directory that is removed. |
| `files` | Paths relative to `cwd` to upload. Defaults to `["."]`. |
| `interpreter` | Remote `bgdi-debug`. Defaults to `bgdi-debug` on the remote PATH, which a non-interactive ssh session may not include; prefer an absolute path. |
| `env` | Environment variables for the game. |
| `command` | Local ssh executable. Defaults to `ssh`. |

See [Remote launch over SSH](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md#remote-launch-over-ssh)
for details.

## Current scope and limitations

This package ports the core DAP launch/attach registration only. It does not
yet port the VS Code-specific `bennugd.attachBrowser` command, active-editor
auto-detection, clipboard pairing prompt, or the `web-attach.js` helper.

The `attach` configuration starts `bgdi-dap`, which attaches over TCP to
`bgdi-debug --listen`. Attaching to div-ide in the browser needs the VS Code
`web-attach.js --vscode` helper, which has no Zed equivalent yet.

## Build notes

Zed compiles extensions to `wasm32-wasip2`; see
[Rust and the `wasm32-wasip2` target](#rust-and-the-wasm32-wasip2-target).
To check the build without Zed, run from this directory:

```sh
rustup target add wasm32-wasip2
cargo build --release --locked --target wasm32-wasip2
```

The API dependency is pinned to the 0.7 series; adjust it if your installed
Zed release requires a different `zed_extension_api` version.

This archive is a starter source project, not a precompiled Zed extension.
