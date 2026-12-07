<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import AdventureMap from './AdventureMap.vue'
import Checklist from './Checklist.vue'
import { completedCount, itemsPerRegion, pointsPerItem, publishedBank, readProgress, requiredItems, saveProgress } from './bank'
import { photoUrl, regionById, regions, type Region, type RegionId } from './regions'

const root = import.meta.env.BASE_URL
const toolUrl = root + 'tools/food-adventure/'
const editorUrl = import.meta.env.DEV ? toolUrl + 'editor.html' : ''
const params = new URLSearchParams(window.location.search)
const challengeId = params.get('challenge')
const challengeRegion = challengeId ? regionById.get(challengeId) : undefined
const challenge = challengeRegion && publishedBank[challengeRegion.id]
const selectedId = ref(regionById.get(params.get('region') ?? '')?.id ?? 'xinjiang')
const search = ref('')
const progress = ref(readProgress())
const saveFailed = ref(false)
const preview = ref<HTMLElement>()
const artworkDialog = ref<HTMLDialogElement>()

const selected = computed(() => regionById.get(selectedId.value)!)
const artworkRegion = computed(() => challengeId === null ? selected.value : challengeRegion)
const open = new Set(regions.filter(region => publishedBank[region.id]?.open).map(region => region.id))
const lit = computed(() => new Set([...open].filter(id => count(id) >= requiredItems)))
const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return regions.filter(region => [region.name, region.english, region.nickname].some(value => value.toLowerCase().includes(term)))
})

if (challengeRegion) document.title = challengeRegion.name + '挑战 · 美食冒险地图'

function restoreCachedProgress(event: PageTransitionEvent) {
  if (event.persisted) progress.value = readProgress()
}

onMounted(() => window.addEventListener('pageshow', restoreCachedProgress))
onUnmounted(() => window.removeEventListener('pageshow', restoreCachedProgress))

function count(id: RegionId) {
  return completedCount(publishedBank[id], progress.value[id])
}

function status(region: Region) {
  return lit.value.has(region.id) ? '已点亮' : open.has(region.id) ? '可挑战' : '准备中'
}

function selectRegion(id: RegionId) {
  selectedId.value = id
  const url = new URL(window.location.href)
  url.searchParams.set('region', id)
  window.history.replaceState(null, '', url)
}

async function selectFromList(id: RegionId) {
  selectRegion(id)
  await nextTick()
  preview.value?.focus()
}

function openArtwork(event: MouseEvent) {
  const trigger = event.currentTarget as HTMLButtonElement
  trigger.focus({ preventScroll: true })
  artworkDialog.value?.showModal()
}

function toggle(id: string, checked: boolean) {
  if (!challengeRegion || !challenge?.open) return
  const key = challengeRegion.id
  const items = new Set(progress.value[key] ?? [])
  if (checked) items.add(id)
  else items.delete(id)
  progress.value[key] = [...items]
  saveFailed.value = !saveProgress(progress.value)
}

const challengeUrl = (id: RegionId) => toolUrl + '?challenge=' + id
const mapUrl = (id?: RegionId) => id ? toolUrl + '?region=' + id : toolUrl
</script>

<template>
  <a class="skip-link" href="#adventure-main">跳到主要内容</a>
  <header class="adventure-topbar">
    <div class="wrap topbar-inner">
      <a class="back-link" :href="root + '#tools'">← 返回 AI 小工具</a>
      <a class="site-brand" :href="root">Still Evolving<span>.</span></a>
    </div>
  </header>

  <main v-if="challengeId === null" id="adventure-main" class="wrap">
    <section class="map-hero" aria-labelledby="map-title">
      <div>
        <h1 id="map-title">美食冒险地图</h1>
        <p>吃过的味道，到过的地方。选一块拼图，把真实的旅行经历点亮。</p>
      </div>
      <div class="map-stats" aria-label="探索进度">
        <div><strong>{{ lit.size }}<small> / {{ regions.length }}</small></strong><span>已点亮</span></div>
        <div><strong>{{ open.size }}<small> / {{ regions.length }}</small></strong><span>已开放关卡</span></div>
      </div>
    </section>

    <div id="puzzle" class="puzzle-board">
      <section class="map-panel" aria-label="地区拼图">
        <div class="map-toolbar"><span>点选拼图，查看地区</span><span class="map-compass" aria-hidden="true">✥</span></div>
        <AdventureMap :selected="selectedId" :lit="lit" :open="open" @select="selectRegion" />
        <div class="map-legend"><span><i class="legend-locked" />准备中</span><span><i class="legend-open" />可挑战</span><span><i class="legend-lit" />已点亮</span></div>
      </section>

      <section ref="preview" class="region-preview" :class="{ 'has-landscape-artwork': selected.artwork?.orientation === 'landscape' }" tabindex="-1" aria-labelledby="preview-title">
        <div class="preview-picture" :class="{ 'has-photo': selected.photoAlt, 'is-lit': lit.has(selectedId) }" :data-region="selected.id">
          <template v-if="selected.photoAlt">
            <img :src="photoUrl(selected)" :alt="selected.photoAlt" />
            <button type="button" class="artwork-trigger" aria-haspopup="dialog" aria-controls="artwork-dialog"
                    :aria-label="'查看' + selected.name + '插画大图'" @click="openArtwork"><span>查看大图</span></button>
          </template>
          <svg v-else viewBox="-21 -16 1042 875" aria-hidden="true"><path v-for="path in selected.paths" :key="path" :d="path" /></svg>
          <span class="region-state" :class="{ 'is-lit': lit.has(selectedId) }">{{ status(selected) }}</span>
        </div>
        <div class="preview-copy">
          <h2 id="preview-title">{{ selected.name }}</h2>
          <p class="region-nickname">{{ selected.nickname }}</p>
          <p class="region-english" lang="en">{{ selected.english }}</p>
          <p v-if="selected.description" class="region-description">{{ selected.description }}</p>
          <template v-if="open.has(selectedId)">
            <div class="preview-score"><span>{{ count(selectedId) }} / {{ itemsPerRegion }} 项体验</span><strong>{{ count(selectedId) * pointsPerItem }} 分</strong></div>
            <progress :value="count(selectedId)" :max="itemsPerRegion" aria-label="该地区打卡进度" />
            <a class="primary-button" :href="challengeUrl(selectedId)">{{ lit.has(selectedId) ? '查看关卡' : '进入关卡' }} <span aria-hidden="true">→</span></a>
          </template>
          <p v-else class="region-description">关卡准备中。美食与景点体验将陆续补充。</p>
        </div>
      </section>
    </div>

    <section class="region-directory" aria-labelledby="region-heading">
      <div class="directory-heading">
        <div><h2 id="region-heading">找一个地区</h2><p>按地名或趣味译名搜索，选中后可在地图预览。</p></div>
        <label class="region-search"><span>搜索地区</span><input v-model="search" type="search" placeholder="例如：澳门、黑龙江" /></label>
      </div>
      <p v-if="!filtered.length" class="no-results" role="status">没有找到这个地区，试试中文地名。</p>
      <ul v-else class="region-list">
        <li v-for="region in filtered" :key="region.id">
          <button :class="{ 'is-current': selectedId === region.id }" :aria-pressed="selectedId === region.id" @click="selectFromList(region.id)">
            <strong>{{ region.name }}</strong><small :class="{ 'is-lit': lit.has(region.id) }">{{ status(region) }}</small>
          </button>
        </li>
      </ul>
    </section>
  </main>

  <main v-else id="adventure-main" class="wrap challenge-main">
    <a class="back-link" :href="mapUrl(challengeRegion?.id)">← 返回拼图地图</a>
    <template v-if="challengeRegion">
      <section class="challenge-hero" :class="{ 'has-landscape-artwork': challengeRegion.artwork?.orientation === 'landscape' }" :data-region="challengeRegion.id">
        <div>
          <p class="region-english" lang="en">{{ challengeRegion.english }}</p>
          <h1>{{ challengeRegion.name }}挑战</h1>
          <p class="region-nickname">{{ challengeRegion.nickname }}</p>
          <p v-if="challenge?.open" class="challenge-rules">勾选你真实完成过的体验。每项 {{ pointsPerItem }} 分，完成 {{ requiredItems }} 项点亮拼图。</p>
          <p v-else class="challenge-rules">关卡准备中。这个地区的体验将陆续补充。</p>
        </div>
        <div v-if="challengeRegion.photoAlt" class="challenge-picture">
          <img :src="photoUrl(challengeRegion)" :alt="challengeRegion.photoAlt" />
          <button type="button" class="artwork-trigger" aria-haspopup="dialog" aria-controls="artwork-dialog"
                  :aria-label="'查看' + challengeRegion.name + '插画大图'" @click="openArtwork"><span>查看大图</span></button>
        </div>
      </section>
      <Checklist v-if="challenge?.open" :challenge="challenge" :checked="progress[challengeRegion.id] ?? []" @toggle="toggle" />
      <div v-if="challenge?.open" class="challenge-end">
        <p v-if="saveFailed" role="status">当前浏览器无法保存进度，刷新后本次修改会丢失。</p>
        <p v-else>进度保存在当前浏览器。</p>
        <a class="primary-button" :href="mapUrl(challengeRegion.id)">返回地图 <span aria-hidden="true">→</span></a>
      </div>
    </template>
    <h1 v-else class="missing-region">找不到这个地区</h1>
  </main>

  <dialog v-if="artworkRegion?.photoAlt" id="artwork-dialog" ref="artworkDialog" class="artwork-dialog"
          :aria-label="artworkRegion.name + '插画大图'" @click.self="artworkDialog?.close()">
    <div class="artwork-dialog-content">
      <button type="button" class="artwork-close" aria-label="关闭大图" autofocus @click="artworkDialog?.close()">×</button>
      <img :src="photoUrl(artworkRegion)" :alt="artworkRegion.photoAlt" />
    </div>
  </dialog>

  <footer class="wrap adventure-footer">
    <p>趣味译名来自参考清单，仅供娱乐，非标准地名。游戏底图来自 <a href="https://commons.wikimedia.org/wiki/File:China_blank_province_map.svg">Newfraferz87 / Wikimedia Commons</a>（公有领域）。</p>
    <p>地图配图为地区主题幻想插画。</p>
    <a v-if="editorUrl" class="editor-link" :href="editorUrl">打开本地题库编辑器 →</a>
  </footer>
</template>
