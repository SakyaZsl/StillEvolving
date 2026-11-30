<script setup lang="ts">
import { computed } from 'vue'
import { completedCount, kindLabels, pointsPerItem, requiredItems, itemsPerRegion, type Challenge } from './bank'

const props = defineProps<{ challenge: Challenge; checked: string[] }>()
defineEmits<{ toggle: [id: string, checked: boolean] }>()
const count = computed(() => completedCount(props.challenge, props.checked))
const lit = computed(() => count.value >= requiredItems)
</script>

<template>
  <div class="challenge-checklist">
    <div class="challenge-score" :class="{ 'has-stamp': lit }">
      <div>
        <span class="score-label">当前得分</span>
        <p><strong>{{ count * pointsPerItem }}</strong><span> / {{ itemsPerRegion * pointsPerItem }} 分</span></p>
        <progress :value="count" :max="itemsPerRegion" aria-label="打卡进度" />
        <p class="challenge-feedback" aria-live="polite">
          {{ lit ? '关卡通过，地图拼图已点亮。' : '再完成 ' + (requiredItems - count) + ' 项即可点亮。' }}
        </p>
      </div>
      <div v-if="lit" class="stamp" aria-hidden="true"><span>✓</span> 已点亮</div>
    </div>
    <ul class="question-list" aria-label="旅行体验清单">
      <li v-for="item in challenge.questions" :key="item.id">
        <label :class="{ 'is-checked': checked.includes(item.id) }">
          <input type="checkbox" :checked="checked.includes(item.id)" @change="$emit('toggle', item.id, ($event.target as HTMLInputElement).checked)" />
          <span class="question-copy"><small>{{ kindLabels[item.kind] }}</small><strong>{{ item.text }}</strong></span>
          <span class="question-points">+{{ pointsPerItem }} 分</span>
        </label>
      </li>
    </ul>
  </div>
</template>
