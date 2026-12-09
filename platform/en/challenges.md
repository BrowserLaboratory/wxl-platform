---
title: Challenges
subtitle: Choose a challenge to begin
layout: page
---

<script setup>
    import { data } from '../shared/challenges.data.ts'
</script>

<ChallengeList :lists="data" />
