#!/usr/bin/env python3
"""The file system calls under T-0090, on macOS and on Linux. Temporary folders only; not as root.

    python3 .proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py
    docker run --rm -i --network none --user 1000:1000 --entrypoint python3 python:3.12-slim - \\
      < .proj.specs/0011-choosing-the-primary-locale/review/probe-calls-T-0090.py

On macOS it also denies reading the target's own attributes with an access list.
"""
import errno
import os
import platform
import pwd
import shutil
import subprocess
import tempfile


def code(act):
    try:
        act()
        return 'ok'
    except OSError as e:
        return errno.errorcode[e.errno]


if os.getuid() == 0:
    raise SystemExit('run this as a normal user')
print(platform.system(), platform.release(), 'uid', os.getuid())
print('| folder above | target | lstat target | names listed | mkdir target |\n|---|---|---|---|---|')
for mode in (0o755, 0o555, 0o444, 0o111, 0):
    for target in ('nothing', 'folder', 'file', 'link', 'dangling link'):
        d = tempfile.mkdtemp()
        above, path = d + '/challenge', d + '/challenge/x'
        os.mkdir(above)
        if target == 'folder':
            os.mkdir(path)
        if target == 'file':
            open(path, 'w').close()
        if target == 'link':
            os.symlink(d, path)
        if target == 'dangling link':
            os.symlink(d + '/nowhere', path)
        os.chmod(above, mode)
        try:
            try:
                names = str(os.listdir(above))
            except OSError as e:
                names = errno.errorcode[e.errno]
            cells = [f'{mode:04o}', target, code(lambda: os.lstat(path)), names, code(lambda: os.mkdir(path))]
        finally:
            os.chmod(above, 0o755)
            shutil.rmtree(d)
        print('|', ' | '.join(cells), '|')
d = tempfile.mkdtemp()
open(d + '/file', 'w').close()
print('lstat below a file:', code(lambda: os.lstat(d + '/file/x')))
if platform.system() == 'Darwin':
    path = d + '/target'
    os.mkdir(path)
    subprocess.run(['/bin/chmod', '+a', f'{pwd.getpwuid(os.getuid()).pw_name} deny readattr', path], check=True)
    try:
        print('an access list on the target denies readattr: lstat', code(lambda: os.lstat(path)), 'mkdir', code(lambda: os.mkdir(path)))
    finally:
        subprocess.run(['/bin/chmod', '-N', path], check=True)
shutil.rmtree(d)
