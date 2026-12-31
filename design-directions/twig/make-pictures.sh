#!/bin/sh
# Draws Twig's pictures for the site from a released app, with no window and nothing of yours touched.
#   make-pictures.sh PATH/TO/Twig.app PATH/TO/docs/demo OUT_FOLDER
# docs/demo comes from the grove repository at the same tag as the app. Needs cwebp (brew install webp).
set -eu
app=$1 demo=$2 out=$3
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
mkdir -p "$out" "$work/home"
shot() { # NAME [--shot options]
  name=$1; shift
  rm -rf "$work/notes"; cp -R "$demo" "$work/notes"
  env -i PATH=/usr/bin:/bin HOME="$work/home" XDG_CONFIG_HOME="$work/home/.config" TMPDIR="$work" GROVE_GRAPH="$work/notes" GROVE_NO_OPEN=1 \
    "$app/Contents/MacOS/Twig" --shot "$work/$name.png" --size "$size" "$@"
  cwebp -quiet -q 88 -resize 1600 0 "$work/$name.png" -o "$out/$name.webp"
  [ -z "${KEEP_PNG:-}" ] || cp "$work/$name.png" "$out/"
}
both() { name=$1; shift; shot "$name" "$@"; shot "$name-dark" --dark "$@"; }
# The large picture shows a wide window; the four small ones a narrow window, so their words stay readable.
size=1120x700
both page       --day 2026-12-04 --page "Garden plan"
size=800x500
both today      --day 2026-12-04
both references --day 2026-12-04 --page "Garden plan" --do "wheel:500,-2000"
both search     --day 2026-12-04 --do "key:Cmd+K" --do "text:garden"
both settings   --day 2026-12-04 --tab Appearance
