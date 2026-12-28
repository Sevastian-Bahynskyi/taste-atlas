#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 bundle.py
python3 check-integrity.py
node test.cjs
node quotes.cjs
node moments.cjs
