#!/bin/bash
cd ~/Projects/habitone-site
caffeinate -dimsu -w $$ &
echo "$(date +%H:%M) launcher: fable design started" >> PROGRESS.md
claude -p "You are the design lead. Your working directory is ~/Projects/habitone-site. Read ~/Projects/habitone-site/briefs/COMMON.md, then ~/Projects/habitone-site/briefs/design.md and carry it out fully. Work autonomously to completion. If you were cut off before (progress lines or files from you exist), check what exists and continue instead of redoing work." --model claude-fable-5-2 --max-turns 400 --permission-mode bypassPermissions --disallowedTools Task --output-format stream-json --verbose > logs/design.log 2>&1
echo $? > logs/design.exit
echo "$(date +%H:%M) launcher: fable design exited $(cat logs/design.exit)" >> PROGRESS.md
