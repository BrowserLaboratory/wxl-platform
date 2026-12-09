<script setup lang="ts">
import { computed } from 'vue'
import { withBase, useData } from 'vitepress'
import { useI18n } from 'vue-i18n'
import type { ChallengeData, ChallengeLists } from '../../../platform/shared/challenges.data'
import type { Locale } from '../../locales'
import { pageLocaleOf } from '../i18n'
import { primaryLocale } from '../i18n/primaryLocale'
import { LOCALE_LANG } from '../../locales'

const { t } = useI18n()
const { localeIndex, page } = useData()

// Spec 0008, S4: a latest-challenge card for a challenge borrowed from the primary locale's brief (D38)
// carries the mark, resolved at the PAGE's locale — the runtime instance is `en` until hydration,
// so reading it would ship the wrong word in the HTML as served — and its title and summary carry
// the borrowed text's `lang`.
const pageLocale = computed<Locale>(() => pageLocaleOf(localeIndex.value, primaryLocale()))
// Every string of this component is a page-locale string (D47, CH1): the runtime instance is `en`
// until hydration, and a string read from it would ship the wrong language into the HTML as served.
// The difficulty labels `Easy`…`Mystery` are literals, not page-locale strings (CH2, D46).
const tp = (key: string) => t(key, {}, { locale: pageLocale.value })
const markText = computed(() => tp('missing_translation.mark'))
const isBorrowed = (c: ChallengeData) => c.locale !== pageLocale.value
const langOf = (c: ChallengeData) => (isBorrowed(c) ? c.locale : undefined)

const props = defineProps<{
  // Optional on purpose (L-a): a page still passing the old `challenges` prop gets an empty list and
  // LW1 below, not Vue's own "Missing required prop" warning on top of it.
  lists?: ChallengeLists
}>()

// LW1 (L45, D131): once per component instance, only for a missing prop. `{}` and a list without the
// page locale's key are valid input and say nothing. No fallback to the old `challenges` prop (D40).
if (props.lists === undefined) {
  console.warn(
    `HomeContent: the "lists" prop is missing on ${page.value.relativePath}; pass :lists="data" from ../shared/challenges.data.ts (the "challenges" prop was renamed to "lists").`,
  )
}

/** This page's list: the list of the page's locale, from the one loader's per-locale lists (D40). */
const challenges = computed<ChallengeData[]>(() => props.lists?.[pageLocale.value] ?? [])

// Stats computation
const totalCount = computed(() => challenges.value.length)
const easyCount = computed(() => challenges.value.filter(c => c.difficulty === 'easy').length)
const mediumCount = computed(() => challenges.value.filter(c => c.difficulty === 'medium').length)
const hardCount = computed(() => challenges.value.filter(c => c.difficulty === 'hard').length)
const mysteryCount = computed(() => challenges.value.filter(c => !['easy','medium','hard'].includes(c.difficulty ?? '')).length)

// Latest 3 challenges sorted by date desc
const latestChallenges = computed(() => {
  return [...challenges.value]
    .filter(c => c.date)
    .sort((a, b) => {
      const da = new Date(a.date!).getTime()
      const db = new Date(b.date!).getTime()
      return db - da
    })
    .slice(0, 3)
})

const difficultyBadge: Record<string, string> = {
  easy:    'ch-badge-easy',
  medium:  'ch-badge-medium',
  hard:    'ch-badge-hard',
  mystery: 'ch-badge-mystery',
}

/** A date as the UTC calendar day in the PAGE locale's tag (L26, D45), whatever the runtime locale and the reader's zone. */
function formatDate(d: string | null | undefined): string {
  if (!d) return ''
  return new Date(d).toLocaleDateString(LOCALE_LANG[pageLocale.value], { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}
</script>

<template>
  <div class="home-content-wrapper px-6 pb-20">
    <!-- Platform intro -->
    <section class="max-w-screen-lg mx-auto mb-16 text-center">
      <h2 class="text-2xl font-bold mb-4 color-[var(--ch-text-1)]">{{ tp('home_content.about_heading') }}</h2>
      <p class="text-base color-[var(--ch-text-2)] leading-loose text-justify">
        {{ tp('home_content.about_paragraph') }}
      </p>
    </section>

    <!-- Stats -->
    <section class="max-w-screen-lg mx-auto mb-16">
      <h2 class="text-2xl font-bold mb-8 text-center color-[var(--ch-text-1)]">{{ tp('home_content.stats_heading') }}</h2>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="bg-[var(--ch-bg-soft)] rounded-xl p-5 text-center border border-[var(--ch-border)]">
          <div class="text-3xl font-bold color-[var(--ch-accent)] mb-1" data-stat="total">{{ totalCount }}</div>
          <div class="text-sm color-[var(--ch-text-2)]">{{ tp('home_content.stats_total_label') }}</div>
        </div>
        <div class="bg-[var(--ch-bg-soft)] rounded-xl p-5 text-center border border-[var(--ch-border)]">
          <div class="text-3xl font-bold color-[var(--ch-easy-fg)] mb-1" data-stat="easy">{{ easyCount }}</div>
          <div class="text-sm color-[var(--ch-text-2)]">Easy</div>
        </div>
        <div class="bg-[var(--ch-bg-soft)] rounded-xl p-5 text-center border border-[var(--ch-border)]">
          <div class="text-3xl font-bold color-[var(--ch-med-fg)] mb-1" data-stat="medium">{{ mediumCount }}</div>
          <div class="text-sm color-[var(--ch-text-2)]">Medium</div>
        </div>
        <div class="bg-[var(--ch-bg-soft)] rounded-xl p-5 text-center border border-[var(--ch-border)]">
          <div class="text-3xl font-bold color-[var(--ch-hard-fg)] mb-1" data-stat="hard">{{ hardCount }}</div>
          <div class="text-sm color-[var(--ch-text-2)]">Hard</div>
        </div>
        <div class="bg-[var(--ch-bg-soft)] rounded-xl p-5 text-center border border-[var(--ch-border)]">
          <div class="text-3xl font-bold color-[var(--ch-myst-fg)] mb-1" data-stat="mystery">{{ mysteryCount }}</div>
          <div class="text-sm color-[var(--ch-text-2)]">Mystery</div>
        </div>
      </div>
    </section>

    <!-- Latest challenges -->
    <section v-if="latestChallenges.length > 0" class="max-w-screen-lg mx-auto mb-16">
      <h2 class="text-2xl font-bold mb-8 text-center color-[var(--ch-text-1)]">{{ tp('home_content.latest_heading') }}</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          v-for="c in latestChallenges"
          :key="c.url"
          :href="withBase(c.url)"
          class="no-underline bg-[var(--ch-bg-soft)] rounded-xl p-5 border border-[var(--ch-border)] hover:border-[var(--ch-accent)] transition-colors cursor-pointer block"
        >
          <div class="flex items-start justify-between gap-2 mb-2">
            <span :lang="langOf(c)" class="font-semibold color-[var(--ch-text-1)] text-base">{{ c.title }}</span>
            <span
              v-if="c.difficulty"
              :class="difficultyBadge[c.difficulty ?? 'mystery'] ?? 'ch-badge'"
              class="shrink-0"
            >{{ c.difficulty }}</span>
          </div>
          <p v-if="c.description" :lang="langOf(c)" class="text-sm color-[var(--ch-text-2)] mb-2 line-clamp-2 m-0">{{ c.description }}</p>
          <div class="flex items-center gap-2 text-xs color-[var(--ch-text-3)]">
            <span data-home-date>{{ formatDate(c.date) }}</span>
            <span v-if="isBorrowed(c)" data-locale-mark class="ch-badge">{{ markText }}</span>
          </div>
        </a>
      </div>
    </section>

    <!-- Quick start -->
    <section class="max-w-screen-lg mx-auto">
      <h2 class="text-2xl font-bold mb-8 text-center color-[var(--ch-text-1)]">{{ tp('home_content.quick_start_heading') }}</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="text-center">
          <div class="w-12 h-12 rounded-full bg-[var(--ch-accent-soft)] flex items-center justify-center text-xl font-bold color-[var(--ch-accent)] mx-auto mb-4">1</div>
          <h3 class="font-semibold mb-2 color-[var(--ch-text-1)]">{{ tp('home_content.step1_title') }}</h3>
          <p class="text-sm color-[var(--ch-text-2)] leading-relaxed">{{ tp('home_content.step1_desc') }}</p>
        </div>
        <div class="text-center">
          <div class="w-12 h-12 rounded-full bg-[var(--ch-accent-soft)] flex items-center justify-center text-xl font-bold color-[var(--ch-accent)] mx-auto mb-4">2</div>
          <h3 class="font-semibold mb-2 color-[var(--ch-text-1)]">{{ tp('home_content.step2_title') }}</h3>
          <p class="text-sm color-[var(--ch-text-2)] leading-relaxed">{{ tp('home_content.step2_desc') }}</p>
        </div>
        <div class="text-center">
          <div class="w-12 h-12 rounded-full bg-[var(--ch-accent-soft)] flex items-center justify-center text-xl font-bold color-[var(--ch-accent)] mx-auto mb-4">3</div>
          <h3 class="font-semibold mb-2 color-[var(--ch-text-1)]">{{ tp('home_content.step3_title') }}</h3>
          <p class="text-sm color-[var(--ch-text-2)] leading-relaxed">{{ tp('home_content.step3_desc') }}</p>
        </div>
      </div>
    </section>
  </div>
</template>
