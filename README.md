# dX website

[The site](https://dialect-x.com/) introduces [dX](https://github.com/dialect-x/dx), runs editable examples in the browser and indexes every standard library module from the [pinned release](tools/release.txt).

## Preview

Use Linux with Bash, Git, curl, Node.js 26 and Wasmtime 48.
Run the following commands from the repository root with a new output directory.

```sh
bash tools/build.sh _site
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
The [build checks](tests/site.mjs) compile the examples from their rendered HTML, run them and resolve every internal page link and fragment.
When updating the pin, keep the release version, full Git commit and compiler digest together.

## Publish

The [Pages workflow](.github/workflows/pages.yml) checks pull requests and publishes only the generated site from `main`.
Follow the [DNS and HTTPS guide](ops/README.md) to configure the domain.
The Pages custom domain lives in repository settings.

The site uses [CC0 1.0](LICENSE).
