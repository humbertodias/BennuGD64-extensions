# BennuGD64 editor extensions

Editor support for [BennuGD64](https://github.com/humbertodias/BennuGD64) PRG projects.

| Folder | Editor | Features |
| --- | --- | --- |
| [`vscode/`](vscode/README.md) | VS Code | Syntax highlighting, `bgdc-lsp` language features, F5 debugging over `bgdi-dap`, attach to the web IDE |
| [`zed/`](zed/README.md) | Zed | Syntax highlighting and outline, `bgdc-lsp` language features, `bennugd` debug adapter over `bgdi-dap` |

The extensions contain no runtime. Install `bgdc`, `bgdi-debug`, `bgdi-dap` and `bgdc-lsp`
from a [BennuGD64 release](https://github.com/humbertodias/BennuGD64/releases) (static and
shared builds for Linux, Windows and macOS), or build them as the
[debugger](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md) and
[language server](https://github.com/humbertodias/BennuGD64/blob/main/doc/lsp.md) guides
describe.

## Syntax highlighting

Both editors highlight from the same word lists. `scripts/bennugd-words.js`
holds the reserved words of `bgdc`; `scripts/gen-syntax.js` adds the
functions, constants and predefined variables exported by a BennuGD64
source tree and writes `vscode/grammar.json` and
`zed/languages/bennugd/highlights.scm`:

```sh
node scripts/gen-syntax.js /path/to/BennuGD64
```

Zed parses with the Tree-sitter grammar in
[`tree-sitter-bennugd/`](tree-sitter-bennugd/grammar.js). After changing
`grammar.js` or the word lists, regenerate the parser that Zed builds and
commit `src/` with it:

```sh
cd tree-sitter-bennugd && npx tree-sitter-cli@0.27.3 generate --abi 14
```

## Build

```sh
cd vscode && npm ci --ignore-scripts && npx @vscode/vsce package
cd zed && rustup target add wasm32-wasip2 && cargo build --release --locked --target wasm32-wasip2
```

CI packages both on every push and pull request. A tag publishes them as a GitHub Release:

- `bennugd64-vscode-<version>.vsix`: run `code --install-extension <file>.vsix`
- `bennugd64-zed-<version>.zip`: extract, run **zed: install dev extension** and select
  `zed-bennugd/` (requires Rust installed with `rustup`; see [zed/README.md](zed/README.md#rust-and-the-wasm32-wasip2-target))
