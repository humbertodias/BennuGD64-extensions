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
    "label": "Attach to div-ide",
    "adapter": "bennugd",
    "request": "attach",
    "webRoot": "$ZED_WORKTREE_ROOT"
  }
]
```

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

## Current scope and limitations

This package ports the core DAP launch/attach registration only. It does not
yet port the VS Code-specific `bennugd.attachBrowser` command, active-editor
auto-detection, clipboard pairing prompt, or the `web-attach.js` helper.

In particular, the `attach` configuration currently starts `bgdi-dap` just
like `launch`; the adapter itself must implement the attach request. The
VS Code implementation's separate `web-attach.js --vscode` path needs a
Zed-compatible helper or a change to `bgdi-dap` before the div-ide pairing
workflow can be considered equivalent.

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
