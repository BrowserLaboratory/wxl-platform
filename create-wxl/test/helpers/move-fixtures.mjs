// T-0081's legacy-range fixtures (the plan's Conventions). LB is a legacy tree (before the
// move); NT is the new tree written by hand, not derived from LB. Paths are relative to the
// range root; text is UTF-8.

const EN_BODY = '\n# S1\n\nbody 1\nbody 2\nbody 3\n'
const ZH_BODY = '\n# 甲\n\n內文 1\n內文 2\n內文 3\n'

export const LB = Object.freeze({
  'platform/index.md': '# Home\n\nline A\nline B\nline C\n',
  'platform/guide/a.md': '# A\n\nline 1\nline 2\nline 3\nline 4\nline 5\n',
  'platform/challenge/s1/index.md':
    '---\ntitle: S1\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n' + EN_BODY,
  'platform/challenge/s1/src/app.py': "print('s1')\n",
  'platform/zh-TW/challenge/s1/index.md':
    '---\ntitle: 甲\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ a, b ]\n---\n' + ZH_BODY,
})

export const NT = Object.freeze({
  'platform/en/index.md': '# Home\n\nline A\nline B\nline C\n',
  'platform/en/guide/a.md': '# A\n\nline 1\nline 2\nline 3\nline 4\nline 5\n',
  'platform/en/challenge/s1/index.md': '---\ntitle: S1\nlayout: challenge\n---\n' + EN_BODY,
  'platform/challenge/s1/challenge.yaml': 'number: 1\nbackend: flask\ntags: [ a, b ]\n',
  'platform/challenge/s1/src/app.py': "print('s1')\n",
  'platform/zh-TW/challenge/s1/index.md': '---\ntitle: 甲\nlayout: challenge\n---\n' + ZH_BODY,
})

export const EN3 = Object.freeze([
  'platform/en/challenge/s1/index.md',
  'platform/en/guide/a.md',
  'platform/en/index.md',
])
