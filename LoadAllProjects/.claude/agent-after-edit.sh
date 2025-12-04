#!/bin/bash
# Runs after Edit/Write - auto-fix and show warnings with JSON output

# === JS/TS (define "check" in package.json) ===
# CHECK_OUTPUT=$(bun run check 2>&1)
# CHECK_EXIT=$?
#
# if [ $CHECK_EXIT -ne 0 ]; then
#   REASON=$(printf "Linting failed. Please fix the following issues:\n\n%s" "$CHECK_OUTPUT" | jq -Rs .)
#   cat <<EOJSON
# {
#   "decision": "block",
#   "reason": $REASON,
#   "hookSpecificOutput": {
#     "hookEventName": "PostToolUse",
#     "additionalContext": "The file was written but linting failed."
#   }
# }
# EOJSON
#   exit 0
# else
#   exit 0
# fi

# === .NET ===
# dotnet format

# === Custom ===
