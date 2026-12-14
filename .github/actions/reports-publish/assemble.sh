#!/usr/bin/env bash
set -euo pipefail

remote=$1
shift

rm -rf .reports .site
mkdir -p .reports .site/_history

copy_family() {
  local source=$1
  local family=$2

  if [ -d "$source/$family" ]; then
    cp -R "$source/$family" ".site/$family"
  fi
  for own in "$source/_history/$family".*; do
    if [ -e "$own" ]; then cp "$own" .site/_history/; fi
  done
}

for family in "$@"; do
  for engine in custom allure; do
    branch="$engine-reports-$family"
    branch_ref=$(git ls-remote "$remote" "refs/heads/$branch" | cut -f1)

    if [ -n "$branch_ref" ]; then
      git clone -q --depth=1 --branch "$branch" "$remote" ".reports/$family"
      copy_family ".reports/$family" "$family"
      break
    fi
  done
done

node tooling/reports-index.ts index --site .site
touch .site/.nojekyll
node tooling/reports-index.ts budget --site .site --max-bytes "${PAGES_MAX_BYTES:-900000000}"
