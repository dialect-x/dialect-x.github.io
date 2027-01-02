# dX website

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="static/brand/lockup-dark.svg">
  <img align="right" width="196" src="static/brand/lockup-light.svg" alt="dialect-X">
</picture>

[The site](https://dialect-x.com/) introduces [dX](https://github.com/dialect-x/dx), runs editable examples in the browser and indexes every standard library module from the [pinned release](tools/release.txt) together with the public modules from the [pinned package collection](tools/pkg.txt).

## Preview

Use Linux with dX, Git, curl, Node.js 26, Wasmtime 48 and wasm-tools 1.264.0.
Run the following commands from the repository root with a new output directory.

```sh
dx run --write-dir / --allow-run /bin/sh --env PATH --env HOME --env PWD --env TMPDIR tools/build.dx _site
python3 -m http.server --bind 127.0.0.1 --directory _site
```

Open [the local preview](http://127.0.0.1:8000/).
You can supply a local dX repository as the second argument to reuse the pinned source revision.
The build checks the release compiler's SHA-256 digest before using it.

The [browser worker](static/worker.js) compiles each edited example to WebAssembly using the matching dX compiler adapter.
The examples use one file and export a zero-argument `main`.
The browser supplies no host imports, and edits stay in the current tab.
Use the installed dX command for projects that import libraries or use WASI.

The [reference command](tools/reference.dx) uses the dX documentation renderer and generates search targets from the same declarations.
The [highlighter](tools/highlight.dx) colors dX signatures and examples on those pages.
Package pages come from `dx deps --json --registry` in the pinned [package collection](https://github.com/dialect-x/pkg).
The [build checks](tests/site.mjs) compile the examples from their rendered HTML, run them and resolve every internal page link and fragment.
The pinned dX link checker verifies GitHub source links and Markdown headings against the same release.
Keep documentation links on `@version@` and the installer link on `main` to match the install command.
When updating the dX pin, keep the release version, full Git commit and compiler digest together.
When updating packages, record the full Git commit from `dialect-x/pkg`.
The build reads the editor version from the pinned dX revision and checks the downloaded VSIX manifest before linking it from the home page.

## Install the dX skill

Choose an agent and a project or user installation in the [skill setup](https://dialect-x.com/#agents).
Run the displayed command in a terminal with dX on your search path.
Start a new session and ask the agent to use the dX skill to write and run a test.

## Install the VS Code extension

Install [dialect-X](https://marketplace.visualstudio.com/items?itemName=dialect-x.dialect-x) from VS Code or run `code --install-extension dialect-x.dialect-x`.
Use `code-insiders` in place of `code` for Insiders.

Open a trusted workspace and [create a command](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#start-a-project) with **dX: New Project...**.
Use [**dX: Run Active File...**](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#run-a-command) to try unsaved changes on desktop or the web.
The [first package walkthrough](https://github.com/dialect-x/dx/blob/v0.58.0/docs/guide/first-package.md) adds a local library and a Git dependency from the terminal.
[Find a package by its public API](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.55.0.md#find-the-html-library) and try an import before accepting the dependency.
[Trace a shared library](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.56.0.md#trace-a-shared-library) and check what breaks if you remove a direct dependency offline.
[Run a report from a pipe](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.57.0.md#read-a-list-of-reports) or [edit its name at the terminal](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.57.0.md#edit-a-report-name).
[Run a report from another directory](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.58.0.md#run-a-report-in-another-directory) and [resume a stopped job](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.58.0.md#stop-one-report-and-run-another).
Use [Go to Definition and Find All References](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.56.0.md#navigate-editable-dependencies) across local packages in VS Code.
In a local checkout, run [**dX: Find Workspace Package...**](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#find-a-workspace-package) to open a package declaration.

[Prepare an offline project](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.54.0.md#prepare-an-offline-project) on a connected machine.
Use the saved files to install dX and [select the same compiler offline](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#install-a-compiler-offline) in VS Code.

[Run project tasks](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.53.0.md#install-a-project-toolchain) with a copy of dX installed under the project.
In VS Code, [select the same release](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#select-a-workspace-compiler) for builds, command runs and tests.

[Find a missing import](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.52.0.md#choose-between-two-providers) with `dx fix --suggest-import main.dx`.
In VS Code, [complete a qualified call](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#add-a-missing-import) or use **Quick Fix** to choose a module.
Follow the call to its definition before saving.

[Preview a parameter rename](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.51.0.md#see-what-a-rename-changes) in the terminal and run the updated callers.
In VS Code, [insert an argument label](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#insert-an-argument-label) or choose **Add argument labels** for the whole call.
[Rename the parameter](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#rename-a-named-parameter) with F2 to update its named uses.

[Try a function before saving](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.49.0.md#try-a-change-before-saving) with **dX: Try Expression** in a trusted workspace.
Change a value in the editor and repeat the call to see the new result.
The [terminal prompt](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.49.0.md#try-an-offer) reads the saved version.

Enable `dx.lint.unusedLocals` to [find unread names before saving](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#find-unread-names-before-saving).
Try the same [checked preview in the terminal](https://github.com/dialect-x/dx/blob/v0.58.0/docs/guide/cli.md#preview-a-fix-for-an-unread-name) with `dx lint --preview-fix FILE.dx`.

Enable `dx.lint.flow` to [trace units and repeated encoding](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#trace-units-and-repeated-encoding) through unsaved code.
The [job URL example](https://github.com/dialect-x/dx/blob/v0.58.0/releases/v0.48.0.md#trace-a-job-url) shows the same two warnings with `dx lint --rule flow --explain job.dx`.

The [0.18.0 package](https://dialect-x.com/downloads/dialect-x-0.18.0.vsix) matches the [tested editor build](https://github.com/dialect-x/dx/actions/runs/53296306316) byte for byte.
Use its [SHA-256 checksum](static/downloads/dialect-x-0.18.0.vsix.sha256) to verify the file.
The [v0.58.0 release](https://github.com/dialect-x/dx/releases/tag/v0.58.0) includes the same VSIX and the standalone language server for [Neovim and other LSP clients](https://github.com/dialect-x/dx/blob/v0.58.0/plugins/vscode/README.md#use-another-lsp-client).
Keep the versioned download available when linking a newer release.

## Brand assets

The [shared page metadata](static/identity.html) selects the lynx favicon and social preview for every page.
The [header](static/logo.html) uses the full wordmark on wide screens and the short dX mark on narrow screens.
Use the light variants on light backgrounds and the dark variants on dark backgrounds.
Keep the original proportions and leave clear space around the artwork.

To refresh [the social preview](static/brand/social.png), capture the [preview page](tools/social.html) in a 1280 × 640 viewport at a device scale of one.
The build checks the image dimensions, web app icons and links in both themes.

## Publish

The [Pages workflow](.github/workflows/pages.yml) checks pull requests and publishes only the generated site from `main`.
Follow the [DNS and HTTPS guide](ops/README.md) to configure the domain.
The Pages custom domain lives in repository settings.

The site uses [CC0 1.0](LICENSE).
