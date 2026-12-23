"""Run from a private terminal. Never write cloud keys to the repository."""
from pathlib import Path
import urllib.request, urllib.error
import getpass, json, os, subprocess, tempfile
os.chdir(Path(__file__).resolve().parents[1])
cli = ['npx', '--yes', 'wrangler@4.173.1']
def run(*args):
    subprocess.run([*cli, *args], check=True)
subprocess.run(['node','cloud/build.cjs'],check=True)
run('deploy','--dry-run')
run('whoami')
url = input('Free Supabase project URL: ').strip().rstrip('/')
if url != 'https://djhmqohavdxutgnmzbcs.supabase.co':
    raise SystemExit('Expected the Karata Supabase URL. Check the project before entering keys.')
config = {'SUPABASE_URL':url}
for name,prefix in [('SUPABASE_PUBLISHABLE_KEY','sb_publishable_'),('SUPABASE_SECRET_KEY','sb_secret_')]:
    key=getpass.getpass(name+' (hidden): ').strip()
    if not key.startswith(prefix):
        raise SystemExit('Unexpected key format.')
    config[name]=key
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

client = urllib.request.build_opener(NoRedirect())
def probe(path, key, allowed):
    req = urllib.request.Request(url + path, headers={'apikey': config[key]})
    try:
        with client.open(req, timeout=12) as response:
            code = response.status
    except urllib.error.HTTPError as error:
        code = error.code
    except urllib.error.URLError:
        raise SystemExit('Cannot reach Supabase. Check your network and project status.')
    if code not in allowed:
        raise SystemExit(f'Supabase check failed for {path.split("?")[0]} (HTTP {code}). Check the keys, migration and database permissions. Deployment stopped.')

table = '/rest/v1/karata_players?select=uid,name,best,version,revision,backup,game&limit=0'
probe('/auth/v1/settings', 'SUPABASE_PUBLISHABLE_KEY', {200})
probe(table, 'SUPABASE_SECRET_KEY', {200})
probe(table, 'SUPABASE_PUBLISHABLE_KEY', {401, 403})
print('Supabase checks passed. Publishing Karata.')
with tempfile.NamedTemporaryFile(mode='w',suffix='.json') as temp:
    json.dump(config,temp)
    temp.flush()
    run('deploy','--secrets-file',temp.name)
