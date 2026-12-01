#!/usr/bin/env bash
# Run every end-to-end suite against the running stack (AUTH_MODE=mock, AI_MODE=mock).
# Suites are spaced 61 s apart: login is rate limited to 10/minute per client IP (a security
# control we keep on), and each suite signs in several test users from the same machine.
cd "$(dirname "$0")"
status=0
for suite in auth profile problems analysis showcase; do
  echo "################ $suite"
  bash "e2e_$suite.sh" | grep -E "FAIL|RESULT" || status=1
  [ "$suite" = showcase ] || sleep 61
done
exit $status
