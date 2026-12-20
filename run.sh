#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
JAVA=java
JAVAC=javac
if [ -n "${JAVA_HOME:-}" ]; then JAVA="$JAVA_HOME/bin/java"; JAVAC="$JAVA_HOME/bin/javac"; fi
"$JAVA" -version
"$JAVAC" --release 17 -d out src/main/java/fogsafe/*.java src/test/java/fogsafe/*.java
"$JAVA" -cp out fogsafe.RiskTest
"$JAVA" -cp out fogsafe.App "${1:-8080}"
