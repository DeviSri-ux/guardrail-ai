#!/usr/bin/env bash
set -euo pipefail

echo "Running GuardRail AI Automated Setup..."
npm install
node scripts/setup.js
echo ""
echo "GuardRail AI setup succeeded. Start both services with: npm run dev"
