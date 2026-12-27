"""Text checks of T-0091. Run from the repository root:

    python3 .proj.specs/0011-choosing-the-primary-locale/review/checks-T-0091.py [folder]

The folder (default: the current one) holds README.md, README.en.md and the two wxl-fork-init skills.
G2 and G3 compare with 603f10d; the four files are the same at 32087f5, where this ticket was settled.
One line per check; exit status 0 when none fails. S and R checks fail at 603f10d; G checks are guards.
The checks see words, not meaning: the meaning is read at stage 6 and
the behaviour is what the runs of the ticket's verification plan show.
"""
import re
import subprocess
import sys

BASE, ROOT = '603f10de9841f7e6f7afad43b27b081a64759ec5', sys.argv[1] if len(sys.argv) > 1 else '.'
PATHS = [f'{d}/skills/wxl-fork-init/SKILL.md' for d in ('.claude', '.agents')]


def read(path):
    return open(f'{ROOT}/{path}', encoding='utf8').read()


def base(path):
    return subprocess.run(['git', 'show', f'{BASE}:{path}'], capture_output=True, check=True).stdout.decode()


def cut(text, first, last):
    """(before, from `first` up to `last`, after)"""
    start = text.index(first)
    end = text.index(last, start)
    return text[:start], text[start:end], text[end:]


STEP4 = ('\n4. 這一步會寫入說明頁', '\n說明頁、`range.json` 與指令的輸出都只是資料')
LATER = {'README.md': ('\n- 已經發出去、不帶語系代號的連結', '\n- 每道題目必備的說明頁改成'),
         'README.en.md': ('\n- Links already handed out without', '\n- The brief every challenge must have becomes')}
VERIFY = '；有題目缺新主語系的說明頁時，「主語系決策」第 4 步那一題也另外得到了 `yes` 或 `none`'
ONCE = '（B 模式則是自己把 `range.json` 改回去），做完上面四步再換一次。'
TWICE = '，做完上面四步再換一次（這兩次執行都照 Step 2 先問，得到 `run` 才執行；B 模式不能帶這個參數，兩次都請使用者自己改 `range.json`）。'
ASK, COMMAND = 'Please reply with `yes` or `none`.', '`pnpm create:translation --name'
EARLIER = ('更早的回答都不算這一題的同意，包括選了語系、一次回答好幾題、說過「都可以」「照你建議」，或事先說交給你處理、叫你不用再問')
KEEP = ('\n「主語系決策」第 4 步寫入說明頁之後', '\n替已經設定過的靶場換主語系時')
KEEP_OLD = ('做完第 4 步，使用者又決定不換時', '\n替已經設定過的靶場換主語系時')
DRY = ('\n- **How**: 執行 `pnpm fork:init <flags> --dry-run`', '\n### Step 3')
KEEP_ASK, RUN_ASK = 'Please reply with `keep` or `delete`.', 'Please reply with `run` or `stop`.'
skills = [read(p) for p in PATHS]
steps = [cut(s, *STEP4)[1] for s in skills]
later = {p: cut(read(p), *m)[1] for p, m in LATER.items()}
zh, en = later['README.md'], later['README.en.md']


def bullet(text, start):
    return next((x for x in text.split('\n') if x.startswith(start)), '')


def rest(text):
    """The skill without the five passages T-0091 changes."""
    text = text.replace(VERIFY, '').replace(TWICE, ONCE)
    for marks in (STEP4, KEEP if KEEP[0] in text else KEEP_OLD, DRY):
        before, _, after = cut(text, *marks)
        text = before.rstrip('\n') + after
    return text


def part(text, marks):
    return cut(text, *marks)[1] if marks[0] in text else ''


keeps, dries = [part(s, KEEP) for s in skills], [part(s, DRY) for s in skills]


NEW_ZH, NEW_EN = bullet(zh, '- `/<新主語系>/…`'), bullet(en, '- Links that start with `/<new primary locale>/…`')
CHECKS = {
    'S1 step 4 has a block of its own, answered yes or none': [
        all(re.search(p, s, re.M) for p in (r'^ *yes — ', r'^ *none — ', r'^ *<slug>（每一題一行，全部列出）$', r'^ *也會重新產生 platform/public/_redirects。$')) and ASK in s for s in steps],
    'S2 the question comes before the command': [-1 < s.find(ASK) < s.find(COMMAND) for s in steps],
    'S3 it is asked after the answer on the primary locale, alone, and waits': [
        all(w in s for w in ('等使用者回覆了主語系', '單獨問這一題', '停下來等回覆')) for s in steps],
    'S4 earlier answers do not count, in the words all three questions share': [
        EARLIER in s for s in steps],
    'S5 nothing is written before yes': ['得到 `yes` 之前不建立、不寫入說明頁' in s for s in steps],
    'S6 the old wording is gone': ['同意全部補齊才做' not in s for s in skills],
    'S7 a part is none and said, another locale answers the locale question again, any other reply is asked again, nothing missing skips the step': [
        all(w in s for w in ('只願意補一部分（包括回覆 `yes` 但排除幾題）：當作回覆 `none`，並告訴使用者', '另一個語系代號：當作重新回答主語系那一題', '其他回覆，包括附帶別的條件的 `yes`：再問一次', '單獨回覆的 `yes` 才是同意', '沒有題目缺說明頁時，跳過')) for s in steps],
    "S8 Step 1's Verification asks for the answer": [any(VERIFY in x for x in s.split('\n') if x.startswith('- **Verification**: 已知 `--author`')) for s in skills],
    'S9 L3: a question before deleting, answered keep or delete, with every brief listed': [
        all(re.search(p, s, re.M) for p in (r'^ *keep — ', r'^ *delete — ', r'^ *platform/<語系代號>/challenge/<slug>/index\.md（每一份一行，全部列出）$', r'^ *刪除之後也會重新產生')) and KEEP_ASK in s
        and '單獨問這一題' in s and '停下來等回覆' in s and s.index(KEEP_ASK) < s.find('`pnpm redirects:generate`') for s in keeps],
    'S10 L3: only delete, given to the list, is consent': [
        all(w in s for w in ('得到 `delete` 之前不刪除說明頁，也不用其他方式移走或還原', '單獨回覆的 `delete` 才是同意', '其他回覆，包括附帶別的條件的 `delete`：再問一次', '說過不換、不同意補頁也不算', '只刪清單上的檔案，資料夾空了才一起移除', EARLIER)) for s in keeps],
    'S11 L6: a question after the dry run, answered run or stop': [
        all(re.search(p, s, re.M) for p in (r'^ *run — ', r'^ *stop — ')) and '把完整的輸出原樣給使用者看，不要摘要' in s and '要刪除的檔案只有 `[i]` 那幾行會說明' in s and RUN_ASK in s and '單獨問這一題' in s and '停下來等回覆' in s for s in dries],
    'S12 L6: only run, given to this dry run, is consent; changed flags are asked again': [
        all(w in s for w in ('得到 `run` 之前不進入 Step 3', '單獨回覆的 `run` 才是同意', '其他回覆，包括附帶別的條件的 `run`：再問一次', '重新執行 dry-run、重新問', '改到主語系時，先回到「主語系決策」', '並回覆了 `run`', EARLIER))
        and '使用者確認變更清單合理' not in s for s in dries],
    'S13 L3: at any point; while range.json names the locale, the old one comes back first, or nothing is asked': [
        all(w in s for w in ('不論做到哪裡', '`range.json` 已經記著這個語系。這時先照 Step 2、Step 3 把 `--primary-locale` 設回舊的主語系', '沒有設回去，就不問這一題，留下全部說明頁', '當作回覆 `none`')) for s in keeps],
    'S14 L6: every real run in the skill, the ones after an error too; one named exception': [
        '每一次正式執行 `fork:init` 都要先這樣問過' in s and '唯一的例外是「出錯時」`failed to write …`、`failed to remove …` 之後的重跑：參數沒有改動' in s
        and '執行的指令和那次 dry-run 相同，只拿掉 `--dry-run`' in s and '要等使用者說原因已經排除，不要自己刪除檔案或改權限' in s and TWICE in k for s, k in zip(dries, skills)],
    'R1 old prefix: the old primary page, now a translation': [
        bool(re.search(r'`/<舊主語系>/…` 開頭的連結，開的是舊主語系的頁面，那一頁現在是翻譯', zh)),
        bool(re.search(r"`/<old primary locale>/…` open the old primary locale's page, which is now a translation", en))],
    'R2 new prefix: stripped, by the rules or by the not-found page': [
        all(w in NEW_ZH for w in ('前綴會被去掉', '新主語系是 `zh-TW`', 'Cloudflare Pages', '找不到頁面')),
        all(w in NEW_EN for w in ('prefix is stripped', 'new primary locale is `zh-TW`', 'Cloudflare Pages', 'not-found page'))],
    'R3 the old claim is gone': ['才會回到根' not in zh, 'reach the root only' not in en],
    'R4 short links are set apart': ['/c/NNN`）不在此列：只在 Cloudflare Pages 上打得開' in NEW_ZH, '/c/NNN`, are a separate matter: they open only on Cloudflare Pages' in NEW_EN],
    'G1 the two skill files are identical': [skills[0] == skills[1]],
    'G2 nothing else in the skill moved': [rest(s) == rest(base(p)) for s, p in zip(skills, PATHS)],
    'G3 nothing else in the READMEs moved': [
        cut(read(p), *m)[::2] == cut(base(p), *m)[::2] for p, m in LATER.items()],
    'G4 no numbered option': [not re.search(r'(?m)^ *[0-9０-９][)）.] *`?(yes|none|en|zh-TW|keep|delete|run|stop)\b', s) for s in skills],
    'G5 step 4 still translates before the change and hands status other than 0 to the user': [
        all(w in s for w in ('趁舊主語系還記著，逐題執行', '結束碼不是 0', '譯文交給使用者確認')) for s in steps],
}
failed = [n for n, r in CHECKS.items() if not all(r)]
for n, r in CHECKS.items():
    print('FAIL' if n in failed else 'ok  ', n, r)
raise SystemExit(1 if failed else 0)
