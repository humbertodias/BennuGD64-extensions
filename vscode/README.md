# BennuGD64 for VS Code

Open a saved `.prg`, set a breakpoint on an executable line and press
**F5**. Choose **BennuGD64** if prompted. The extension supplies syntax
highlighting, comment toggling, bracket pairs and a launch configuration
for the active file. Debugging requires a trusted desktop workspace.

Install matching `bgdi-dap`, `bgdc` and `bgdi-debug` binaries together using the
[build instructions](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md). The VSIX contains no runtime.
Discovery checks the open workspace's build-static, build-shared, build-dap,
build-unified and build directories first, then PATH and common macOS
installation directories (including
stage, Debug and Release). For other locations, set **BennuGD: Adapter Path**
(`bennugd.adapterPath`) to the absolute executable path in User Settings.
Restart VS Code after changing PATH.

## Language features

With `bgdc-lsp` installed next to `bgdc`, the extension adds completion,
go to definition, hover, signature help, the outline and compiler errors
as you type. Completion also offers the functions of modules you have not
imported and adds the `import` line, and an unknown name gets an
"Import mod_…" quick fix. The server runs `bgdc` on your unsaved text; it writes no DCB.
Discovery works as for `bgdi-dap`; otherwise set **BennuGD: Server Path**
(`bennugd.serverPath`). A file that another PRG includes is analysed
through that PRG. If the workspace has several programs, set
**BennuGD: Main File** (`bennugd.mainFile`). See
[bgdc-lsp](https://github.com/humbertodias/BennuGD64/blob/main/doc/lsp.md) for details and limits.

## Debugging

Use **Run and Debug** to inspect Variables, Watch and Call Stack. Each
game process appears as a thread. Right-click a breakpoint for conditions,
hit counts or log messages. Inspect output in the Debug Console. Reverse
stepping requires available VM history.

For a fixed entry point while editing other files, add this to
`.vscode/launch.json` and adjust the paths to your project.

```json
{
  "version": "0.2.0",
  "configurations": [{
    "name": "Debug game",
    "type": "bennugd",
    "request": "launch",
    "program": "${file}",
    "cwd": "${workspaceFolder}",
    "stopOnEntry": true
  }]
}
```

## Debug on another machine

Add a `remote` block to run the game on another machine, such as a Linux
PC or a Raspberry Pi, over SSH while you debug in VS Code as usual. The
snippet **BennuGD64: Launch on another machine over SSH** in
`launch.json` inserts this configuration:

```json
{
  "type": "bennugd",
  "request": "launch",
  "name": "Debug on remote machine",
  "program": "${file}",
  "cwd": "${fileDirname}",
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

## Attach to a running game over TCP

Start the game yourself, for example from a terminal, a script or on another
machine, with a `bgdi-debug` that supports `--listen` (Linux and macOS):

```sh
bgdc -g main.prg
bgdi-debug --debug --listen 4711 main.dcb
```

The game waits for a debugger before it starts. With `--listen-nowait`
it starts at once and you can attach later. Then add the snippet
**BennuGD64: Attach to bgdi-debug over TCP** to `.vscode/launch.json`:

```json
{
  "type": "bennugd",
  "request": "attach",
  "name": "Attach to bgdi-debug",
  "port": 4711,
  "cwd": "${workspaceFolder}"
}
```

| Property | Meaning |
| --- | --- |
| `port` | Required. The port given to `--listen`. |
| `host` | Address of the game. Defaults to `127.0.0.1`. |
| `cwd` | Folder the DCB was compiled from. Defaults to the workspace folder. |
| `stopOnEntry` | Pause when attaching. |

The debugger panels work as in a launch. **Disconnect** leaves the game
running and listening on the same port, so you can attach again; **Stop**
ends it. For a game on another device, keep it listening on `127.0.0.1`
and forward the port with `ssh -L 4711:127.0.0.1:4711 user@host`, or listen
on its network address only on a network you trust: the connection has no
authentication. See [Attach over TCP](https://github.com/humbertodias/BennuGD64/blob/main/doc/dap.md#attach-over-tcp).

## Attach to a browser game

1. Open the same game folder in VS Code and the web version of div-ide.
   For a standalone PRG open its parent folder in VS Code. Use matching
   source versions. The bridge does not upload or download source files.
2. In div-ide press **F5**. The game can be paused or running. F9 starts
   a game without debugger hooks and cannot be attached.
3. In the VS Code command palette run **BennuGD64: Attach to div-ide in Browser**.
   Click **Copy pairing code** in the notification.
4. In div-ide choose **Debug → External debugger…** or **Alt+Shift+D**.
   Paste the code and allow the browser to access localhost if prompted.
   Only pair with an IDE you trust. The code grants access to the game's
   state and execution controls. It expires after two minutes or one use.

The adapter pauses a running game on attach. Set line breakpoints and
continue. Changes to external breakpoints during execution request a pause.
Step the active process. Use div-ide for snapshot management, profiling
and visual debugging. Disconnect from either client to leave the game in
div-ide. To reconnect, start a fresh attach session.

With version 1.0.1 and a matching web editor, use the native debugger panels:

- **Variables** supports editing numeric values, strings, fields and array
  elements, except read-only VM locals. **Break on Value Change** sets a
  session-specific data breakpoint. Changes are checked between statements.
- **Watch** and the Debug Console evaluate expressions in the selected
  frame. Try `global.items[score % 4] * (score + 2)` or `lives > 0 && score >= 10`.
  Function calls and assignments are unavailable.
- **Edit Breakpoint** accepts conditions and hit counts such as `5`,
  `==5`, `>=5` and `%5`. A logpoint such as `score={score}, hit={$hit}`
  prints without suspending execution.
- **Step Back** returns to the preceding VM statement. Edits at that
  statement can be undone with it. **Reverse Continue** searches up to
  64 statements per request for matching external breakpoints, subject to
  available undo history and verified replay. It does not repeat log output.

For a different source root use this configuration in `.vscode/launch.json`.
A browser attach has no `port`.

```json
{
  "type": "bennugd",
  "request": "attach",
  "name": "Browser game",
  "webRoot": "${workspaceFolder}/game"
}
```

The extension includes the bridge. It requires no native BennuGD tools
for attach. The browser and extension host must run on the same machine.
Use an HTTPS page or a local development server on localhost or 127.0.0.1.
The bridge listens on a temporary IPv4 loopback port for one connection.

## Other DAP clients

Run `npm ci --ignore-scripts` in this directory and configure a stdio
adapter with `node /absolute/path/to/web-attach.js`. Send an `attach`
request with `webRoot` as the absolute local game directory. The bridge
prints the one-time pairing code to stderr. Keep stderr separate from DAP
stdout. Pair in div-ide as above, then send breakpoints and
`configurationDone` after the `initialized` event.

## Syntax highlighting

`grammar.json` is generated from the BennuGD64 sources: the reserved
words of `bgdc`, and the functions, constants and predefined globals and
locals that the core and the modules export. After adding or renaming a
module function, regenerate it, and the Zed highlights with it, from the
repository root:

```sh
node scripts/gen-syntax.js /path/to/BennuGD64
```

## Package and test

From this directory, with Node.js and the VS Code CLI installed, run

```sh
npm ci --ignore-scripts
npx @vscode/vsce package
code --install-extension bennugd64-1.0.1.vsix
```

To run the extension host test, put the three tools on PATH and use a
fresh test profile. Trust only the included demo folder when prompted.

```sh
tmp=$(mktemp -d)
mkdir "$tmp/game"
cp demo.prg "$tmp/game/"
code --new-window --disable-extensions --user-data-dir "$tmp/profile" \
  --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/test.js" "$tmp/game"
```

The test invokes the F5 command without launch.json, stops at line 6,
checks the stack, scopes and a watch expression, then resumes to exit.
