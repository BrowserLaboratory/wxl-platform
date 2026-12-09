---
title: 挑戰
subtitle: 選一道題目開始
layout: page
---

<script setup>
    import { data } from '../shared/challenges.data.ts'
</script>

<ChallengeList :lists="data" />
