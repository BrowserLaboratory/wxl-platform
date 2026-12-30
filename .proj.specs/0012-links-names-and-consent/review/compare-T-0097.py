#!/usr/bin/env python3
"""T-0097, E9: the same commands on ordinary values, before and after, every byte compared.

Usage: compare-T-0097.py <scratch folder> <base commit> <head commit>   (from the repository's root)

Each side is a `git archive` of its commit in a folder of the same length of path, so that paths can be compared once
the folder's name is taken out. Prints each command whose status or output differs, with the lines.
"""
import difflib, os, re, shutil, subprocess, sys
ROOT, OUT = os.getcwd(), os.path.abspath(sys.argv[1])
SIDES = {'old': sys.argv[2], 'new': sys.argv[3]}
NAMES = ['door-two', 'Up_Case', '題目 一', 'a"b']
DECL = 'number: {n}\nbackend: flask\ndifficulty: easy\ncategory: 網頁\napp: app.py\ntags: [中文, "引\\"號", 🎉]\n'
BRIEF = '---\ntitle: 👨‍👩‍👧‍👦 「開門」 "a" \\\nlayout: challenge\n---\n\nText.\n'


def side(name):
    root = f'{OUT}/{name}'
    shutil.rmtree(root, ignore_errors=True); os.makedirs(root)
    archive = subprocess.run(['git', 'archive', SIDES[name]], cwd=ROOT, capture_output=True, check=True).stdout
    subprocess.run(['tar', 'x'], cwd=root, input=archive, check=True)
    os.symlink(f'{ROOT}/node_modules', f'{root}/node_modules')
    subprocess.run(['cp', '-R', f'{ROOT}/.vitepress/wasm', f'{root}/.vitepress/wasm'], check=True)
    env = {k: v for k, v in os.environ.items() if not re.match(r'GIT_|WXL_|GITHUB_|NODE_OPTIONS', k)}
    env.update(GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_NOSYSTEM='1', LC_ALL='C', TMPDIR=f'{OUT}/tmp')
    os.makedirs(env['TMPDIR'], exist_ok=True)
    seen = {}

    def put(rel, text):
        os.makedirs(os.path.dirname(f'{root}/{rel}'), exist_ok=True); open(f'{root}/{rel}', 'w').write(text)

    def run(label, *args, tsx=False):
        cmd = ['node_modules/.bin/tsx', *args] if tsx else ['node', '--experimental-strip-types', *args]
        if args[0].startswith('pnpm'): cmd = list(args)
        r = subprocess.run(cmd, cwd=root, env=env, capture_output=True, text=True)
        text = f'exit {r.returncode}\n--- stdout\n{r.stdout}--- stderr\n{r.stderr}'.replace(root, '<root>').replace(f'/{name}/', '/<side>/')
        seen[label] = re.sub(r'\(node:\d+\)', '(node:<pid>)', re.sub(r'\b[0-9a-f]{8}\b(?=\})', '<hex>', text))

    def challenges():
        for i, slug in enumerate(NAMES):
            put(f'platform/challenge/{slug}/challenge.yaml', DECL.format(n=50 + i))
            put(f'platform/challenge/{slug}/src/app.py', 'x = 1\n'); put(f'platform/challenge/{slug}/src/a 檔.txt', 'localhost')
            put(f'platform/challenge/{slug}/src/flag.txt', 'FLAG{long_enough}\n'); put(f'platform/zh-TW/challenge/{slug}/index.md', BRIEF)

    c = lambda n: f'scripts/{n}.ts'
    challenges()
    for slug in ['', *NAMES, 'nope']:
        a = [slug] if slug else []
        run(f'validate {slug}', c('challenge-validate'), *a); run(f'analyze {slug}', c('challenge-analyze'), *a)
        if slug:
            run(f'verify L1 {slug}', c('challenge-verify'), slug, '--layers', 'L1', tsx=True)
            run(f'verify L3 {slug}', c('challenge-verify'), slug + 'x', '--layers', 'L3', tsx=True)
            run(f'verify json {slug}', c('challenge-verify'), slug, '--layers', 'L1', '--json', tsx=True)
            run(f'keygen {slug}', c('challenge-keygen'), slug); run(f'keygen again {slug}', c('challenge-keygen'), slug)
            run(f'retype {slug}', c('challenge-retype'), slug, '--tags', '中文,"a"', '--category', '👨‍👩‍👧‍👦', tsx=True)
    run('redirects', c('generate-redirects'))
    for slug in NAMES[1:]:
        shutil.rmtree(f'{root}/platform/challenge/{slug}'); shutil.rmtree(f'{root}/platform/zh-TW/challenge/{slug}')
    run('redirects, good', c('generate-redirects'))
    put('platform/challenge/bad/challenge.yaml', 'number: "五"\nbackend: ruby\napp: app.py\n')
    for n in ('challenge-validate', 'challenge-analyze', 'challenge-keygen'): run(f'{n} bad', c(n), 'bad')
    run('redirects bad', c('generate-redirects'))
    put('platform/challenge/bad/challenge.yaml', 'number: 60\nbackend: flask\napp: 沒有.py\nflag: "f\\"l.txt"\nsource_visible: "yes"\n')
    for n in ('challenge-validate', 'challenge-analyze', 'challenge-keygen'): run(f'{n} bad 2', c(n), 'bad')
    put('platform/challenge/bad/challenge.yaml', 'a: b: c\n')
    for n in ('challenge-validate', 'challenge-analyze', 'challenge-keygen'): run(f'{n} malformed', c(n), 'bad')
    run('verify L2 malformed', c('challenge-verify'), 'bad', '--layers', 'L2', tsx=True)
    shutil.rmtree(f'{root}/platform/challenge/bad')
    for args in (['--name', 'Bad'], ['--name', 'x', '--backend', 'ruby'], ['--nope'], ['extra'], ['--name', '--title', 'x'], [], ['--name', 'door-two']):
        run(f'create {args}', c('create-challenge'), *args)
    for args in (['--name', 'Bad', '--locale', 'en'], ['--name', 'x', '--locale', '日文'], ['--name', 'nope', '--locale', 'en'], ['--name', '--locale'], ['--name', 'door-two', '--locale', 'en'], ['--name', 'door-two', '--locale', 'en']):
        run(f'translate {args}', c('create-translation'), *args)
    run('create fresh', c('create-challenge'), '--name', 'fresh', '--title', '新 "題"', '--flag', 'FLAG{fixed_one}')
    run('retype unknown flag', c('challenge-retype'), 'x', '--nope', tsx=True)
    run('retype help', c('challenge-retype'), '--help', tsx=True); run('verify help', c('challenge-verify'), '--help', tsx=True)
    A = ['--author', '林 "A"', '--repo', 'ada/r']
    for extra in ([], ['--site-name', '靶場 👨‍👩‍👧‍👦'], ['--host', 'github-pages'], ['--rebrand', 'acme'], ['--primary-locale', 'en'], ['--base', 'x'], ['--nope'], ['多的']):
        run(f'fork {extra}', c('fork-init'), *A, '--dry-run', *extra, tsx=True)
    return seen


old, new = side('old'), side('new')
assert old.keys() == new.keys()
same = [k for k in old if old[k] == new[k]]
print(f'{len(old)} commands, {len(same)} the same byte for byte\n')
for k in old:
    if old[k] != new[k]:
        print(f'## {k}')
        print('\n'.join(l for l in difflib.unified_diff(old[k].split('\n'), new[k].split('\n'), lineterm='', n=0) if not l.startswith(('---', '+++', '@@'))) + '\n')
