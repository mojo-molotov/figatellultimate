#!/usr/bin/env bash
set -euo pipefail

remote=$1
branch="allure-reports-$FAMILY"
base=$(git ls-remote "$remote" "refs/heads/$branch" | cut -f1)

rm -rf .allure-reports
mkdir -p .allure-reports
cp -R .publication/. .allure-reports/
touch .allure-reports/.nojekyll

# Vercel builds every pushed branch from examples/next; this branch holds reports only.
mkdir -p .allure-reports/examples/next
echo '{ "git": { "deploymentEnabled": false } }' > .allure-reports/examples/next/vercel.json

large=$(find .allure-reports -type f -size +90M -print)
if [ -n "$large" ]; then
  echo "::error::Over 90 MB, near GitHub's 100 MB limit (lower historyLimit in allurerc.mjs): $large"
  exit 1
fi

cd .allure-reports
git init -q
git checkout -q --orphan "$branch"
git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
git add -A
git -c commit.gpgsign=false commit -q -m "chore: reports, $FAMILY (run #$RUN_NUMBER)"
git push -q --force-with-lease="$branch:$base" "$remote" "$branch"
