#!/usr/bin/env node
// Prints the version of each extension, or sets all of them to one:
//   node scripts/set-version.js            # print
//   node scripts/set-version.js 1.2.3      # set
// Edits the files in place and leaves every other line as it is.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const repo = path.join(__dirname, '..');
const semver = '[0-9]+\\.[0-9]+\\.[0-9]+(?:-[0-9A-Za-z.-]+)?';

// Each pattern captures the text before the version, the version, and the text after.
const targets = [
    ['vscode/package.json', `^(\\s*"version":\\s*")(${semver})(")`],
    ['vscode/package-lock.json', `^(\\{\\s*"name":\\s*"bennugd64",\\s*"version":\\s*")(${semver})(")`],
    ['vscode/package-lock.json', `("packages":\\s*\\{\\s*"":\\s*\\{\\s*"name":\\s*"bennugd64",\\s*"version":\\s*")(${semver})(")`],
    ['vscode/README.md', `(code --install-extension bennugd64-)(${semver})(\\.vsix)`],
    ['zed/extension.toml', `^(version = ")(${semver})(")`],
    ['zed/Cargo.toml', `^(version = ")(${semver})(")`],
    ['zed/Cargo.lock', `(name = "zed-bennugd"\\nversion = ")(${semver})(")`],
    ['tree-sitter-bennugd/tree-sitter.json', `("metadata":\\s*\\{\\s*"version":\\s*")(${semver})(")`]
];

const version = process.argv[2];
if (version !== undefined && !new RegExp(`^${semver}$`).test(version)) {
    console.error(`Not a version: ${version} (expected MAJOR.MINOR.PATCH, e.g. 1.0.2)`);
    process.exit(1);
}

// Check every file before writing any, so a missing pattern changes nothing.
const contents = new Map();
const found = [];
for (const [file, pattern] of targets) {
    const text = contents.get(file) ?? fs.readFileSync(path.join(repo, file), 'utf8');
    const re = new RegExp(pattern, 'm');
    const match = re.exec(text);
    if (!match) {
        console.error(`${file}: version not found (pattern ${pattern})`);
        process.exit(1);
    }
    found.push([file, match[2]]);
    contents.set(file, version === undefined ? text : text.replace(re, `$1${version}$3`));
}

if (version === undefined) {
    for (const [file, current] of found) console.log(`${current.padEnd(12)} ${file}`);
    process.exit(0);
}
for (const [file, text] of contents) fs.writeFileSync(path.join(repo, file), text);
for (const [file, current] of found)
    console.log(`${file}: ${current} -> ${version}`);
