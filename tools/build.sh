#!/usr/bin/env bash
# Builds the public document tree from a pinned dX release.
set -euCo pipefail
unset CDPATH
export LC_ALL=C
root=$(cd -P -- "${BASH_SOURCE[0]%/*}/.." && pwd)
if (( $# < 1 || $# > 2 )) || [[ -z $1 || -e $1 || -L $1 ]]; then
  echo "Usage: tools/build.sh NEW_DIRECTORY [LOCAL_DX_REPOSITORY]" >&2
  exit 2
fi
out=$1
[[ $out == /* ]] || out=$PWD/$out
read -r version commit sha < "$root/tools/release.txt"
[[ $version =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ && $commit =~ ^[0-9a-f]{64}$ && $sha =~ ^[0-9a-f]{64}$ ]]
job=$(mktemp -d "${TMPDIR:-/tmp}/dx-website-XXXXXXXX")
stage=
trap 'rm -rf -- "$job" ${stage:+"$stage"}' EXIT
export DX_CACHE_DIR="$job/cache"
source=$job/dx
mkdir "$source"
if [[ $# == 2 ]]; then
  git -C "$2" archive "$commit" | tar xf - -C "$source"
else
  git init -q --object-format=sha256 "$source"
  git -C "$source" fetch -q --depth=1 https://github.com/dialect-x/dx.git "$commit"
  git -C "$source" checkout -q --detach "$commit"
fi
cd "$source"
[[ $(cat tools/version.txt) == "$version" ]]
export DX_COMPILER=$source/lib/dx.wasm
mkdir -p lib
curl -fsSL --retry 2 "https://github.com/dialect-x/dx/releases/download/$version/dx.wasm" -o "$DX_COMPILER"
printf '%s  %s\n' "$sha" lib/dx.wasm | sha256sum --check
mkdir -p "${out%/*}"
stage=$(mktemp -d "${out%/*}/.public-XXXXXXXX")
mkdir "$stage/library" "$stage/brand" "$stage/downloads"
install -m 644 "$root"/static/downloads/*.vsix{,.sha256} "$stage/downloads/"
(
  cd "$stage/downloads"
  for file in *.vsix; do
    sha256sum "$file" | cmp - "$file.sha256" || { echo "Invalid checksum for $file" >&2; exit 1; }
  done
)
install -m 644 "$root"/static/*.{css,js,ico,webmanifest} "$stage/"
install -m 644 "$root"/static/brand/*.{css,svg,png} "$stage/brand/"
install -m 644 "$root"/static/library/*.{css,js} "$stage/library/"
install -m 644 tools/in-memory.mjs "$stage/"
./dx build --module compiler/adapter.dx -o "$stage/compiler.wasm"
# Build beside the renderer so the support library resolves its pinned documentation and HTML packages.
test ! -e support/site-reference.dx
cp "$root/tools/reference.dx" support/site-reference.dx
./dx build support/site-reference.dx -o "$job/reference.wasm"
render() {
  wasmtime run -W gc=y,function-references=y,tail-call=y "$job/reference.wasm" "$@"
}

# The compiler and editor have separate versions in the same release.
extension=$(render extension < plugins/vscode/package.json)
[[ $extension =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
vsix=dialect-x-$extension.vsix
if [[ ! -f $stage/downloads/$vsix ]] ||
   ! packaged=$(unzip -p "$stage/downloads/$vsix" extension/package.json | render extension) ||
   [[ $packaged != "$extension" ]]; then
  echo "Expected the editor download $vsix for dX $version." >&2
  exit 1
fi

insert_identity() {
  sed -e "/<!-- identity -->/r $root/static/identity.html" -e "/<!-- logo -->/r $root/static/logo.html"
}

for f in std/*.dx; do
  slug=${f#std/}
  slug=${slug%.dx}
  [[ $slug =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]
  render page "$slug" < "$f" | sed "s/@version@/$version/g" | insert_identity > "$stage/library/$slug.html"
  render index "$slug" < "$f" >> "$job/modules"
done
count=$(wc -l < "$job/modules")
(( count > 0 ))
for demo in math match recursion; do
  file="$root/examples/$demo.dx"
  printf '<template id="%s">' "$demo" >> "$job/examples"
  sed -e 's/\&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' "$file" >> "$job/examples"
  printf '</template>\n' >> "$job/examples"
done

write_page() {
  sed -e "s/@version@/$version/g" -e "s/@modules@/$count/g" -e "s/@vsix@/$vsix/g" \
    -e "/<!-- module-list -->/r $job/modules" -e "/<!-- examples -->/r $job/examples" \
    "$root/static/$1" | insert_identity > "$stage/$1"
}
write_page index.html
write_page library/index.html
write_page 404.html
grep -Fq "href=\"/downloads/$vsix\"" "$stage/index.html" || { echo "Missing link to $vsix" >&2; exit 1; }
chmod 755 "$stage"
chmod 644 "$stage/compiler.wasm"
node "$root/tests/site.mjs" "$stage"
mv -T "$stage" "$out"
stage=
echo "Built $count module pages with dX $version."
