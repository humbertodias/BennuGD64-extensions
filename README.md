# BennuGD64 editor extensions

Editor support for [BennuGD64](https://github.com/humbertodias/BennuGD64) PRG projects.

| Folder | Editor | Features |
| --- | --- | --- |
| [`vscode/`](vscode/README.md) | VS Code | Syntax highlighting, `bgdc-lsp` language features, F5 debugging over `bgdi-dap`, attach to the web IDE |
| [`zed/`](zed/README.md) | Zed | `bennugd` debug adapter over `bgdi-dap` |

The extensions contain no runtime. Install `bgdc`, `bgdi-debug`, `bgdi-dap` and `bgdc-lsp`
from a [BennuGD64 release](https://github.com/humbertodias/BennuGD64/releases) (static and
shared builds for Linux, Windows and macOS), or build them as the
[debugger](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md) and
[language server](https://github.com/humbertodias/BennuGD64/blob/main/doc/lsp.md) guides
describe.

## Build

```sh
cd vscode && npm ci --ignore-scripts && npx @vscode/vsce package
cd zed && rustup target add wasm32-wasip2 && cargo build --release --locked --target wasm32-wasip2
```

CI packages both on every push and pull request. A tag publishes them as a GitHub Release:

- `bennugd64-vscode-<version>.vsix`: run `code --install-extension <file>.vsix`
- `bennugd64-zed-<version>.zip`: extract, run **zed: install dev extension** and select
  `zed-bennugd/` (requires Rust)
