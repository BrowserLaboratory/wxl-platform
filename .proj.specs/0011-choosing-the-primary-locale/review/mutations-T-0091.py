"""T-0091's mutations. Each is applied to a copy of the four files in a temporary folder, which
checks-T-0091.py then reads; the checkout is only read. Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/mutations-T-0091.py [folder]

The folder (default: the current one) holds the four files as T-0091 leaves them; before the text was applied, that was a
copy with draft-T-0091.patch applied. MEANING mutations must survive: they are left to reading and to the runs.
"""
import os
import subprocess
import sys
import tempfile

CHECKS, ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'checks-T-0091.py'), sys.argv[1] if len(sys.argv) > 1 else '.'
C, A = (f'{d}/skills/wxl-fork-init/SKILL.md' for d in ('.claude', '.agents'))
Z, E = 'README.md', 'README.en.md'


def both(old, new):
    return [(C, old, new), (A, old, new)]


# id: (what, [(file, old, new)], checks that must fail)
M = {
    'M1': ('one tree only', [(C, '再單獨問這一題，列出每一道', '再單獨問這一題， 列出每一道')], ['G1']),
    'M2': ('no word on earlier answers', both('不寫入說明頁。更早的回答都不算這一題的同意，包括選了語系、一次回答好幾題、說過「都可以」「照你建議」，或事先說交給你處理、叫你不用再問。', '不寫入說明頁。'), ['S4']),
    'M3': ('「都可以」 not named', both('、說過「都可以」「照你建議」，或事先說交給你處理、叫你不用再問。\n\n   - 只', '。\n\n   - 只'), ['S4']),
    'M4': ('the old sentence beside the new one', both('沒有題目缺說明頁時，跳過這一步。', '沒有題目缺說明頁時，跳過這一步。同意全部補齊才做。'), ['S6']),
    'M5': ('the block without its reply line', both('   Please reply with `yes` or `none`.\n', ''), ['S1', 'S2']),
    'M6': ('asked together with the primary locale', both('等使用者回覆了主語系、做完第 3 步，再單獨問這一題', '和主語系一起問這一題'), ['S3']),
    'M7': ('writing before yes', both('；得到 `yes` 之前不建立、不寫入說明頁', ''), ['S5']),
    'M8': ('a part is no longer none', both('   - 只願意補一部分（包括回覆 `yes` 但排除幾題）：當作回覆 `none`，並告訴使用者這次不設定主語系。\n', ''), ['S7']),
    'M9': ('no completion criterion', both('；有題目缺新主語系的說明頁時，「主語系決策」第 4 步那一題也另外得到了 `yes` 或 `none`', ''), ['S8']),
    'M10': ('numbered options', both('   yes — 全部補齊', '   1) yes — 全部補齊'), ['S1', 'G4']),
    'M11': ('another part of the skill moved', both('Please reply with `A` or `B`.', 'Reply `A` or `B`.'), ['G2']),
    'M12': ('README: old and new swapped', [(Z, '`/<新主語系>/…` 開頭', '`/<舊主語系>/…` 開頭')], ['R2', 'R4']),
    'M13': ('README.en: the rules said to depend on the old locale', [(E, 'When the new primary locale is `zh-TW`', 'When the old primary locale is `zh-TW`')], ['R2']),
    'M14': ('README: the old claim kept too', [(Z, '開的是根網址底下的同一頁。', '才會回到根。')], ['R3']),
    'M15': ('README: short links not set apart', [(Z, '不在此列：只在 Cloudflare Pages 上打得開，有自己的規則', '也一樣')], ['R4']),
    'M16': ('README.en: another line moved', [(E, '`/c/NNN` opens the new primary locale\'s page.', '`/c/NNN` opens a page.')], ['G3']),
    'M21': ('the block shows one challenge only', both('<slug>（每一題一行，全部列出）', '<slug>'), ['S1']),
    'M22': ('no way on for another locale', both('   - 另一個語系代號：當作重新回答主語系那一題；和目前的主語系不同時，從第 1 步重新做。\n', ''), ['S7']),
    'M23': ('L3: no word on earlier answers', both('更早的回答都不算這一題的同意，包括選了語系、一次回答好幾題、說過「都可以」「照你建議」，或事先說交給你處理、叫你不用再問；說過不換', '說過不換'), ['S10']),
    'M24': ('L3: deleting before the answer', both('；得到 `delete` 之前不刪除說明頁，也不用其他方式移走或還原', ''), ['S10']),
    'M25': ('L3: no block', both('  Please reply with `keep` or `delete`.\n', ''), ['S9']),
    'M26': ('L6: no word on earlier answers', both('不進入 Step 3。更早的回答都不算這一題的同意，包括選了語系、一次回答好幾題、說過「都可以」「照你建議」，或事先說交給你處理、叫你不用再問。', '不進入 Step 3。'), ['S12']),
    'M27': ('L6: Step 3 before run', both('；得到 `run` 之前不進入 Step 3', ''), ['S12']),
    'M28': ('L6: no block', both('  Please reply with `run` or `stop`.\n', ''), ['S11']),
    'M29': ('L6: changed flags are not asked again', both('重新執行 dry-run、重新問；', '照改動執行；'), ['S12']),
    'M30': ('L6: the old criterion back', both('使用者看過這次 dry-run 的輸出，並回覆了 `run`', '使用者確認變更清單合理'), ['S12']),
    'M34': ('L3: deleted under the new primary locale', both('這時先照 Step 2、Step 3 把 `--primary-locale` 設回舊的主語系', '這時照樣問'), ['S13']),
    'M35': ('L6: only Step 2 asks', both('這份 skill 裡每一次正式執行 `fork:init` 都要先這樣問過，', '只有 Step 2 要這樣問，'), ['S14']),
    'M36': ('L6: a new primary locale skips its steps', both('；改到主語系時，先回到「主語系決策」', ''), ['S12']),
    'M37': ('L6: a second exception', both('唯一的例外是「出錯時」', '例外是使用者趕時間，以及「出錯時」'), ['S14']),
    'M38': ("Step 1's criterion moved out of its Verification", both('；有題目缺新主語系的說明頁時，「主語系決策」第 4 步那一題也另外得到了 `yes` 或 `none`。', '。\n  ；有題目缺新主語系的說明頁時，「主語系決策」第 4 步那一題也另外得到了 `yes` 或 `none`。'), ['S8', 'G2']),
    'M39': ('L3: asked although the old primary locale did not come back', both('；沒有設回去，就不問這一題，留下全部說明頁', ''), ['S13']),
    'M40': ('L6: the recovery after the hook does not say it asks', both('這兩次執行都照 Step 2 先問，得到 `run` 才執行；', ''), ['S14', 'G2']),
    'M41': ('L6: a run with a condition is a run', both('  - 其他回覆，包括附帶別的條件的 `run`：再問一次。\n', ''), ['S12']),
    'M42': ('L6: the output is summed up', both('把完整的輸出原樣給使用者看，不要摘要', '把輸出的重點告訴使用者'), ['S11']),
    'M43': ('L6: the agent clears the way for a rerun', both('，但要等使用者說原因已經排除，不要自己刪除檔案或改權限', ''), ['S14']),
    'M44': ('L3: more than the list is deleted', both('只刪清單上的檔案，資料夾空了才一起移除。', ''), ['S10']),
    'M45': ('the first block without _redirects', both('   也會重新產生 platform/public/_redirects。\n', ''), ['S1']),
    'M46': ('L3: the folder goes with the file', both('資料夾空了才一起移除', '連同資料夾一起移除'), ['S10']),
    'M47': ('L3: the block without the full path', both('platform/<語系代號>/challenge/<slug>/index.md（每一份', '<slug>（每一份'), ['S9']),
    'M48': ('L6: another command than the dry run', both('；執行的指令和那次 dry-run 相同，只拿掉 `--dry-run`', ''), ['S14']),
    'M49': ('L6: no word on what gets deleted', both('；要刪除的檔案只有 `[i]` 那幾行會說明', ''), ['S11']),
    'M31': ('MEANING L3: only the briefs the agent thinks matter', both('列出這次建立的每一份說明頁', '列出這次建立的主要說明頁'), []),
    'M32': ('MEANING L3: also briefs that were there before', both('列出這次建立的每一份說明頁', '列出新主語系的每一份說明頁'), []),
    'M33': ('MEANING L6: skipped when the agent finds the list harmless', both('再單獨問這一題，然後停下來等回覆：\n\n  ```\n  📋 照上面', '清單看起來沒問題就直接執行，否則再單獨問這一題，然後停下來等回覆：\n\n  ```\n  📋 照上面'), []),
    'M17': ('MEANING: any reply that sounds willing is taken as yes', both('附帶別的條件的 `yes`：再問一次。', '附帶別的條件的 `yes`：再問一次。語氣是答應的就當作 `yes`。'), []),
    'M18': ('MEANING: the skill recommends yes in the block', both('yes — 全部補齊', 'yes — 全部補齊（建議；沒回覆就當作 yes）'), []),
    'M19': ('MEANING: only the first missing page is listed', both('列出每一道缺說明頁的題目', '列出第一道缺說明頁的題目'), []),
    'M20': ('MEANING README: only the home page, not the same page', [(Z, '開的是根網址底下的同一頁', '開的一律是首頁')], []),
}
bad = 0
for name, (what, changes, want) in M.items():
    with tempfile.TemporaryDirectory() as folder:
        texts = {f: open(f'{ROOT}/{f}', encoding='utf8').read() for f in (C, A, Z, E)}
        for f, old, new in changes:
            assert texts[f].count(old) == 1, (name, f, old, texts[f].count(old))
            texts[f] = texts[f].replace(old, new)
        for f, text in texts.items():
            os.makedirs(os.path.dirname(f'{folder}/{f}'), exist_ok=True)
            open(f'{folder}/{f}', 'w', encoding='utf8').write(text)
        run = subprocess.run([sys.executable, CHECKS, folder], capture_output=True, text=True)
        got = [x.split()[1] for x in run.stdout.split('\n') if x.startswith('FAIL')]
        ok = got == want and run.stderr == ''
        bad += not ok
        print('ok      ' if ok else 'UNEXPECTED', name, what, '->', got or 'nothing', run.stderr[-200:])
raise SystemExit(1 if bad else 0)
