#!/bin/bash
# Runs every tests/*.js (harness files excluded). Exit code = number of failing test files.
cd "$(dirname "$0")/.."
fail=0
for f in tests/*.js; do
  case "$f" in *harness*) continue;; esac
  if timeout 300 node "$f" > /tmp/rt_$$.log 2>&1; then echo "PASS $f"; else echo "FAIL $f"; tail -25 /tmp/rt_$$.log | grep -v "agent-proxy\|accounts.google\|If a host\|Allowed domains\|Use the Read"; fail=$((fail+1)); fi
done
rm -f /tmp/rt_$$.log
echo "$fail failing test file(s)"
exit $fail
