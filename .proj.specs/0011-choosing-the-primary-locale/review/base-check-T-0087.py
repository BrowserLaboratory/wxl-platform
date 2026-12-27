#!/usr/bin/env python3
"""Runs T-0087's finished create-wxl tests on the code as it was before the ticket, in a temporary copy, and
prints which of its cases pass there. POSIX only; the checkout is only read. From the repository root, after
both installs:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/base-check-T-0087.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

BASE = 'eb715c33e33c3cb3f89019d9a0b72cbbf6c9d59c'


def git(*args):
    return subprocess.run(['git', *args], check=True, capture_output=True).stdout


root = os.path.realpath(tempfile.mkdtemp(prefix='wxl-base-'))
try:
    git('checkout-index', '-a', f'--prefix={root}/')
    old = ['create-wxl/src', 'create-wxl/bin', 'README.md', 'README.en.md', 'GLOSSARY.md']
    for path in git('diff', '--name-only', BASE, '--', *old).decode().split():
        with open(f'{root}/{path}', 'wb') as f:
            f.write(git('show', f'{BASE}:{path}'))
    clone = ['cp', '-Rc'] if sys.platform == 'darwin' else ['cp', '-a']
    for path in ('node_modules', 'create-wxl/node_modules'):
        subprocess.run([*clone, path, f'{root}/{path}'], check=True)
    tests = [p for p in git('diff', '--name-only', BASE, '--', 'create-wxl/test').decode().split() if p.endswith('.test.mjs')]
    subprocess.run(['node_modules/.bin/vitest', 'run', *[p[len('create-wxl/'):] for p in tests], '--reporter=json', f'--outputFile={root}/r.json'],
                   cwd=f'{root}/create-wxl', capture_output=True, timeout=280)
    with open(f'{root}/r.json', encoding='utf8') as f:
        cases = [(os.path.basename(s['name']), a['fullName'], a['status']) for s in json.load(f)['testResults'] for a in s['assertionResults']]
    count = lambda status: sum(c[2] == status for c in cases)
    print(f'{len(tests)} test files on {BASE[:7]}: {count("failed")} red, {count("passed")} green')
    print('Green there, of the cases named after spec 0011 (L8 of T-0084 left out):')
    for file, name, status in cases:
        if status == 'passed' and '0011' in name and 'copies (spec 0011 L8)' not in name:
            print(f'  {file}: {name}')
finally:
    shutil.rmtree(root, ignore_errors=True)
