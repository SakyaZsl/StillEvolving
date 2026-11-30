<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { contextPaths, photoUrl, regions, type RegionId } from './regions'

const props = defineProps<{ selected: RegionId; lit: Set<RegionId>; open: Set<RegionId> }>()
const emit = defineEmits<{ select: [id: RegionId] }>()
const ordered = computed(() => [...regions.filter(region => region.id !== props.selected), ...regions.filter(region => region.id === props.selected)])

async function choose(id: RegionId, event: Event) {
  const target = event.currentTarget as SVGElement
  const hadFocus = document.activeElement === target
  emit('select', id)
  if (hadFocus) {
    await nextTick()
    target.focus({ preventScroll: true })
  }
}
</script>

<template>
  <svg class="puzzle-map" viewBox="-21 -16 1042 875" aria-label="中国省级地区拼图" role="group">
    <defs>
      <pattern id="land-texture" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".9" fill="#866744" opacity=".22" />
        <circle cx="8" cy="7" r=".65" fill="#866744" opacity=".18" />
      </pattern>
      <clipPath v-for="region in regions.filter(region => region.photoAlt)" :id="'clip-' + region.id" :key="region.id">
        <path v-for="(path, index) in region.paths" :key="index" :d="path" />
      </clipPath>
    </defs>
    <g aria-hidden="true" class="map-context">
      <path v-for="(path, index) in contextPaths" :key="index" :d="path" />
    </g>
    <g
      v-for="region in ordered"
      :key="region.id"
      class="puzzle-piece"
      :class="{ 'is-selected': region.id === selected, 'is-lit': lit.has(region.id), 'is-open': open.has(region.id) }"
      role="button"
      tabindex="0"
      :aria-pressed="region.id === selected"
      :aria-label="region.name + ' · ' + (lit.has(region.id) ? '已点亮' : open.has(region.id) ? '已开放' : '准备中')"
      :data-region="region.id"
      :data-tone="region.tone"
      @click="choose(region.id, $event)"
      @keydown.enter.prevent="choose(region.id, $event)"
      @keydown.space.prevent="choose(region.id, $event)"
    >
      <path v-for="(path, index) in region.paths" :key="'base' + index" :d="path" class="piece-base" />
      <image
        v-if="region.photoAlt"
        :href="photoUrl(region)"
        :clip-path="'url(#clip-' + region.id + ')'"
        v-bind="region.artwork?.frame ?? { x: region.anchor[0] - 250, y: region.anchor[1] - 216, width: 500, height: 435 }"
        preserveAspectRatio="xMidYMid slice"
        class="piece-photo"
      />
      <path v-for="(path, index) in region.paths" :key="'edge' + index" :d="path" class="piece-edge" />
      <circle v-if="region.id === selected && region.anchor[2] < 15" :cx="region.anchor[0]" :cy="region.anchor[1]" r="8" class="piece-marker" aria-hidden="true" />
      <g class="piece-label" :class="{ 'is-small': region.anchor[2] < 13, 'is-compact': region.anchor[2] < 24 }"
         :transform="'translate(' + region.anchor[0] + ' ' + region.anchor[1] + ')'" aria-hidden="true">
        <text class="piece-name" text-anchor="middle">{{ region.name }}</text>
        <text v-if="region.photoAlt" class="piece-nickname" y="29" text-anchor="middle">{{ region.nickname }}</text>
        <g v-if="lit.has(region.id)" class="piece-check" transform="translate(0 -27)">
          <circle r="12" />
          <path d="m-5 0 3 4 7-8" />
        </g>
      </g>
    </g>
  </svg>
</template>
