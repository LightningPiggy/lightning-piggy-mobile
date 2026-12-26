#!/usr/bin/env bash
# Enforce the "no source file over 1,000 lines" rule (CLAUDE.md → File size and
# modularity). Scans tracked JS/TS source (AsciiDoc/Markdown/JSON etc. are not
# code and are excluded by the extension filter).
#
# Grandfather-aware: the files already over the cap when the rule landed are
# baselined below. They are allowed to exist BUT MUST NOT GROW — extract, don't
# append (see issue #703). Any *new* file over the cap, or any baselined file
# that grows past its recorded size, fails the build.
set -euo pipefail

LIMIT=1000

# Baseline of pre-existing over-cap files (path → max allowed lines = the count
# when the rule landed, 2026-05-26). Shrink these over time and lower the number
# here; never raise it. Delete the entry once a file drops under the cap.
declare -A BASELINE=(
  ["src/contexts/NostrContext.tsx"]=1386
  ["src/screens/HuntCreateScreen.tsx"]=2016
  ["src/contexts/WalletContext.tsx"]=1495
  ["src/screens/HuntPiggyDetailScreen.tsx"]=1206
  ["src/components/TransferSheet.tsx"]=1244
)

# GitHub Actions error annotation when running in CI; plain echo locally.
emit_error() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error file=$1::$2"; else echo "ERROR: $1 — $2"; fi
}

# Count LF bytes like wc -l, without launching two processes per source file.
# Keep the loop in this shell so fail survives and pipefail catches read errors.
shopt -s lastpipe
fail=0
git ls-files -z -- '*.ts' '*.tsx' '*.js' '*.jsx' |
  perl -0ne '
    chomp;
    next unless -f $_;
    open my $fh, "<:raw", $_ or die "$_: $!";
    my $lines = 0;
    while (1) {
      my $n = read $fh, my $chunk, 65536;
      die "$_: $!" unless defined $n;
      last unless $n;
      $lines += $chunk =~ tr/\n//;
    }
    print "$lines\0$_\0";
  ' |
while IFS= read -r -d '' lines && IFS= read -r -d '' f; do
  base="${BASELINE[$f]:-}"
  if [ -n "$base" ]; then
    if [ "$lines" -gt "$base" ]; then
      emit_error "$f" "grew to ${lines} lines (baseline ${base}). Over-cap files must shrink, not grow — extract logic into its own module, don't append. See #703 + CLAUDE.md."
      fail=1
    fi
  elif [ "$lines" -gt "$LIMIT" ]; then
    emit_error "$f" "${lines} lines exceeds the ${LIMIT}-line cap. Split it into logically-cohesive modules (CLAUDE.md → File size and modularity)."
    fail=1
  fi
done

if [ "$fail" -eq 0 ]; then
  echo "✓ file-size check passed (no new files over ${LIMIT} lines; baselined files did not grow)"
fi
exit "$fail"
