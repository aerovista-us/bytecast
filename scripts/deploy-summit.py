#!/usr/bin/env python3
"""Build a scoped Summit candidate over the current production tree.
Usage: deploy-summit.py LIVE_ROOT COMMIT CANDIDATE_ROOT
Never resets production or replaces its canonical journeys/catalog.
"""
import hashlib, json, shutil, subprocess, sys
from pathlib import Path
live, revision, target = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
if target.exists(): raise SystemExit('Candidate already exists; choose a new directory.')
def git(*args): return subprocess.check_output(['git', '-C', str(live), *args])
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
shutil.copytree(live, target, ignore=shutil.ignore_patterns('.git'), symlinks=True)
files=git('ls-tree','-r','--name-only',revision,'summit-learning').decode().splitlines()
files += ['assets/shared/summit-return.js']
for name in files:
 p=target/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(git('show',f'{revision}:{name}'))
# Apply only the shared-engine and home-navigation delta, preserving runtime changes.
patch=git('diff','e2671aa1a857ac090014603322962158b5326b56',revision,'--','assets/shared/bytecast_loop.js','episodes/training_hub/index.html')
subprocess.run(['git','apply','--check','-'],cwd=target,input=patch,check=True)
subprocess.run(['git','apply','-'],cwd=target,input=patch,check=True)
files += ['assets/shared/bytecast_loop.js','episodes/training_hub/index.html']
catalog=json.loads((target/'data/catalog.json').read_text())
source=json.loads(git('show',f'{revision}:data/catalog.json'))
module=next(m for m in source['training_hub_manifest']['modules'] if m['id']=='summit_learning')
modules=catalog['training_hub_manifest']['modules'];modules[:]=[m for m in modules if m['id']!='summit_learning'];modules.append(module)
(target/'data/catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
subprocess.run(['node','scripts/sync-catalog.mjs'],cwd=target,check=True)
files += ['data/catalog.json','data/episode_registry.json','.CODEX/episode_registry.json','episodes/training_hub/data/modules.json','episodes/training_hub/modules.json','data/pulse.json']
config=target/'nginx-public.conf'
if config.exists():
 s=config.read_text(); marker='    location = /index.html'
 if marker not in s: raise SystemExit('Unsupported nginx layout; inspect before deployment.')
 names=['index.html','practice.html','climb.css','climb.js','climb-model.js','mountain.svg']
 rules='    location = /summit-learning/ { try_files /summit-learning/index.html =404; }\n'+''.join(f'    location = /summit-learning/{name} {{ try_files $uri =404; }}\n' for name in names)
 config.write_text(s.replace(marker,rules+'\n'+marker,1));files.append('nginx-public.conf')
changes=[{'path':name,'before':digest(live/name),'after':digest(target/name)} for name in sorted(set(files)) if digest(live/name)!=digest(target/name)]
(target/'summit-release.json').write_text(json.dumps({'revision':revision,'live':str(live),'changes':changes},indent=2)+'\n')
subprocess.run(['node','--test','summit-learning/climb.test.cjs','summit-learning/progress.test.cjs'],cwd=target,check=True)
print(json.dumps({'candidate':str(target),'files':len(changes),'journey_config_preserved':digest(live/'data/journey_steps.json')==digest(target/'data/journey_steps.json')}))
