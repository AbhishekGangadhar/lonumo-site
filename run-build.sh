#!/bin/bash
cd ~/Projects/habitone-site
caffeinate -dimsu -w $$ &
echo "$(date +%H:%M) launcher: opus build started" >> PROGRESS.md
claude -p "You are the site builder. Your working directory is ~/Projects/habitone-site. Read ~/Projects/habitone-site/briefs/COMMON.md, then ~/Projects/habitone-site/briefs/build.md and carry it out fully. Work autonomously to completion. If you were cut off before (progress lines or files from you exist), check what exists and continue instead of redoing work." --model opus --max-turns 400 --permission-mode bypassPermissions --disallowedTools Task --output-format stream-json --verbose > logs/build.log 2>&1
echo $? > logs/build.exit
echo "$(date +%H:%M) launcher: opus build exited $(cat logs/build.exit)" >> PROGRESS.md
