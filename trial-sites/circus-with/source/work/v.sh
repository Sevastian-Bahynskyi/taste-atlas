#!/bin/bash
export PLAYWRIGHT_FROM=/Users/seva/Developer/personal/Anna/it-takes-2/package.json
cmd=$1; url=$2; shift 2
node /Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/circus-2/guide/scripts/verify.mjs $cmd "http://127.0.0.1:48211/$url" "$@" --out /Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/circus-2/work/verify
