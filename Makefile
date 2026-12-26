# Build the BennuGD64 editor extensions. Mirrors .github/workflows/ci.yml.
# Run `make help` for the targets.

VSCE_VERSION        ?= 4.1.1
TREE_SITTER_VERSION ?= 0.27.3
ZED_TARGET          ?= wasm32-wasip2

DIST    := dist-extensions
VERSION := $(shell node -p "require('./vscode/package.json').version" 2>/dev/null)

VSIX    := $(DIST)/bennugd64-vscode-$(VERSION).vsix
ZED_ZIP := $(DIST)/bennugd64-zed-$(VERSION).zip

.DEFAULT_GOAL := all
.PHONY: all help vscode vscode-deps zed zed-package parser parser-check \
        syntax version set-version check clean

all: vscode zed-package ## Package both extensions into dist-extensions/

help: ## Show this help
	@grep -hE '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

$(DIST):
	mkdir -p $@

# --- VS Code -----------------------------------------------------------------

vscode-deps: ## Install the VS Code extension's npm dependencies
	cd vscode && npm ci --ignore-scripts

vscode: vscode-deps | $(DIST) ## Package the VS Code extension (.vsix)
	cd vscode && npx --yes "@vscode/vsce@$(VSCE_VERSION)" package \
		--out "$(CURDIR)/$(VSIX)"

# --- Zed ---------------------------------------------------------------------

zed: ## Build the Zed extension (wasm) to check it compiles
	rustup target add $(ZED_TARGET)
	cd zed && cargo build --release --locked --target $(ZED_TARGET)

# Zed compiles dev extensions on install, so the zip holds the tracked sources
# at HEAD: commit your changes first.
zed-package: zed | $(DIST) ## Package the Zed extension sources (.zip, from HEAD)
	git archive --format=zip --prefix=zed-bennugd/ --output="$(ZED_ZIP)" HEAD:zed

# --- Tree-sitter -------------------------------------------------------------

parser: ## Regenerate the Tree-sitter parser in tree-sitter-bennugd/src
	cd tree-sitter-bennugd && npx --yes "tree-sitter-cli@$(TREE_SITTER_VERSION)" generate --abi 14

parser-check: parser ## Fail if the committed parser differs from grammar.js
	git diff --exit-code -- tree-sitter-bennugd/src

# --- Syntax and version ------------------------------------------------------

syntax: ## Regenerate grammars: make syntax BENNUGD=/path/to/BennuGD64
	@test -n "$(BENNUGD)" || { echo "usage: make syntax BENNUGD=/path/to/BennuGD64"; exit 1; }
	node scripts/gen-syntax.js "$(BENNUGD)"

version: ## Show the version in each file
	node scripts/set-version.js

set-version: ## Set the version everywhere: make set-version V=1.0.2
	@test -n "$(V)" || { echo "usage: make set-version V=MAJOR.MINOR.PATCH"; exit 1; }
	node scripts/set-version.js "$(V)"

# --- Misc --------------------------------------------------------------------

check: parser-check zed vscode ## Run the same checks as CI

clean: ## Remove packages and build output
	rm -rf $(DIST) vscode/*.vsix zed/target
