#!/usr/bin/env bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

"$SCRIPT_DIR/build-and-push.sh" "$@"
EXIT_CODE=$?

echo ""
if [[ $EXIT_CODE -eq 0 ]]; then
  echo "Finished successfully."
else
  echo "Failed with exit code $EXIT_CODE."
fi

read -r -p "Press Enter to close..."
exit "$EXIT_CODE"
