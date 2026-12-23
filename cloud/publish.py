"""Run from a private terminal. Never write cloud keys to the repository."""
from pathlib import Path
import getpass, json, os, re, subprocess, tempfile
os.chdir(Path(__file__).resolve().parents[1])
cli = ['npx', '--yes', 'wrangler@4.173.1']
def run(*args):
    subprocess.run([*cli, *args], check=True)
subprocess.run(['node','cloud/build.cjs'],check=True)
run('deploy','--dry-run')
run('whoami')
url = input('Free Supabase project URL: ').strip().rstrip('/')
if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',url):
    raise SystemExit('Expected the project URL, without an API path.')
config = {'SUPABASE_URL':url}
for name,prefix in [('SUPABASE_PUBLISHABLE_KEY','sb_publishable_'),('SUPABASE_SECRET_KEY','sb_secret_')]:
    key=getpass.getpass(name+' (hidden): ').strip()
    if not key.startswith(prefix):
        raise SystemExit('Unexpected key format.')
    config[name]=key
with tempfile.NamedTemporaryFile(mode='w',suffix='.json') as temp:
    json.dump(config,temp)
    temp.flush()
    run('deploy','--secrets-file',temp.name)
