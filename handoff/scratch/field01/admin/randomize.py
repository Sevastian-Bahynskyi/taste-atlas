from pathlib import Path
import json, secrets
directory=Path(__file__).parent
keys=['north','east','west']
secrets.SystemRandom().shuffle(keys)
with (directory/'key.json').open('x') as out:
    json.dump(dict(zip('ABC',keys)),out)
