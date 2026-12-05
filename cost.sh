#!/bin/bash
# usage: cost.sh logs/design.log
python3 - "$1" <<'PY'
import sys,json
for l in open(sys.argv[1]):
    try: d=json.loads(l)
    except: continue
    if d.get('type')=='result': print(d.get('subtype'),'cost',d.get('total_cost_usd'),'turns',d.get('num_turns'),'dur_min',round(d.get('duration_ms',0)/60000,1))
    if d.get('type')=='system' and d.get('subtype')=='init': print('model',d.get('model'))
PY
