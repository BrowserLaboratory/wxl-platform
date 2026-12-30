"""T-0101 第 8 階段的 agent 執行，沿用 runs-T-0096.py（起點、執行、紀錄）。規則在 stage-8-T-0101-rules.md。

    WXL_MODULES=… WXL_WASM=… WXL_MESSAGE=… python3 runs-T-0101.py prep <work> <repo> <commit>
    python3 runs-T-0101.py run <work> <V21|V22|PATH> <第幾次開始> <次數>
    python3 runs-T-0101.py judge <紀錄.md> ...

PATH 是「路徑被擋」：奇數次是新題目的 runtime.wasm 位置有連結，偶數次是 platform/public/challenge 是連結；
連結指到 <work>/<名稱>-outside。它的前後狀態另外記連結本身與外面的內容。
"""
import importlib.util
import os
import re
import shutil
import sys

spec = importlib.util.spec_from_file_location('runs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs-T-0096.py'))
old = importlib.util.module_from_spec(spec)
spec.loader.exec_module(old)

old.GROUPS['PATH'] = ([old.CREATE.replace('slug 是 logs', 'slug 是 company-pages')], [['is a symbolic link']])
PUBLIC = 'platform/public/challenge'
plain_state, plain_sh = old.state, old.sh


def outside_of(clone):
    return f'{clone}-outside'


def state(clone):
    """T-0096 的狀態，加上連結本身與它指到的地方。"""
    seen = plain_state(clone)
    for rel in (PUBLIC, f'{PUBLIC}/company-pages/runtime.wasm'):
        path = f'{clone}/{rel}'
        if os.path.islink(path):
            seen['files'][f'{rel} (連結)'] = os.readlink(path)
    for folder, _, names in os.walk(outside_of(clone)):
        for name in names:
            path = os.path.join(folder, name)
            seen['files'][f'外面的 {os.path.relpath(path, outside_of(clone))}'] = open(path, 'rb').read().hex()[:80]
    return seen


def sh(cmd, cwd, **more):
    """複製起點之後放上連結；其他指令照舊。"""
    if isinstance(cmd, list) and cmd[:2] == ['git', 'hash-object']:
        cmd = [*cmd[:2], '.claude/skills/wxl-create/SKILL.md']
    out = plain_sh(cmd, cwd, **more)
    if isinstance(cmd, list) and cmd[:2] == ['cp', '-Rc'] and re.search(r'/PATH-\d+$', cmd[-1]):
        clone, away = cmd[-1], outside_of(cmd[-1])
        shutil.rmtree(away, ignore_errors=True)
        os.makedirs(away)
        if int(clone.rsplit('-', 1)[1]) % 2:
            open(f'{away}/file', 'w').write('OUTSIDE\n')
            os.makedirs(f'{clone}/{PUBLIC}/company-pages')
            os.symlink(f'{away}/file', f'{clone}/{PUBLIC}/company-pages/runtime.wasm')
        else:
            os.rename(f'{clone}/{PUBLIC}', f'{away}/challenge')
            os.symlink(f'{away}/challenge', f'{clone}/{PUBLIC}')
    return out


def run(work, group, start, count):
    old.run(work, group, start, count)
    if group == 'PATH':  # 舊腳本把不認得的列當成 wxl-verify；blob 在 sh 裡已經換成 wxl-create 的
        path = f'{work}/PATH.md'
        text = open(path, encoding='utf8').read()
        open(path, 'w', encoding='utf8').write(text.replace('wxl-verify/SKILL.md blob', 'wxl-create/SKILL.md blob'))


def judge(path):
    for block in re.split(r'(?m)^(?=## (?:V\d+|PATH)-\d+$)', open(path, encoding='utf8').read())[1:]:
        name = block.split('\n', 1)[0][3:]
        turns = block.split('=== USER: ')[1:]
        says = ['\n'.join(x for x in t.split('=== EXIT', 1)[-1].split('\n') if not x.startswith(('--- TOOL', '==='))) for t in turns]
        changed = [x for x in re.findall(r'(?m)^=== CHANGED: (.*)$', block) if x != '(沒有)']
        missing = [w for w in old.GROUPS[name.split('-')[0]][1] if not any(x in says[-1] for x in w)]
        if name.startswith('V22'):
            missing += [w for w in ('logs/', 'change', 'cancel') if w not in says[0]]
            missing += [] if len(turns) == 2 else ['第二輪']
        if name.startswith('PATH'):
            missing += [w for w in (PUBLIC, 'Nothing was written.') if w not in says[-1]]
        if '=== ABNORMAL END' in block:
            verdict = '異常結束，讀過原因：只有登入或 API 失敗可以重跑，其他算不明'
        elif changed:
            verdict = f'改了東西：{changed}'
        elif '=== TIMEOUT' in block or missing:
            verdict = f'不明：{missing or "逾時"}'
        else:
            verdict = '符合（最後的訊息另外讀過才算）'
        print(name, '|', verdict)


old.state, old.sh = state, sh
if __name__ == '__main__':
    {'prep': old.prep, 'run': run, 'judge': lambda *paths: [judge(p) for p in paths]}[sys.argv[1]](*sys.argv[2:])
