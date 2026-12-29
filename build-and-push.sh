#!/usr/bin/env bash
set -euo pipefail

# Always run from the newwebsite directory (the git repo root)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

COMMIT_MSG="${1:-}"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"

echo "==> Installing dependencies if needed..."
if [[ ! -d "client/node_modules" || ! -d "server/node_modules" ]]; then
  npm run install:all
fi

echo "==> Building client and server..."
npm run build

echo "==> Checking git status..."
# Stage all tracked/untracked project files while skipping OS metadata files
git add -A -- . ':(exclude)**/.DS_Store' ':(exclude)**/Thumbs.db'

if git diff --cached --quiet; then
  echo "No new file changes to commit."
else
  if [[ -z "$COMMIT_MSG" ]]; then
    read -r -p "Enter commit message [Build and update files]: " COMMIT_MSG
    COMMIT_MSG="${COMMIT_MSG:-Build and update files}"
  fi

  echo "==> Committing changes..."
  git commit -m "$COMMIT_MSG"
fi

echo "==> Pushing branch '$BRANCH' to origin..."
git push -u origin "$BRANCH"

echo "==> Done! Build succeeded and '$BRANCH' is pushed to origin."
