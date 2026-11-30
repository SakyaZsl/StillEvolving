<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Checklist from './Checklist.vue'
import {
  emptyChallenge, itemsPerRegion, kindLabels, publishedBank, questionTextLimit, validateBank,
  type Challenge, type Question, type QuestionBank, type QuestionKind,
} from './bank'
import { regionById, regions, type RegionId } from './regions'

const storageKey = 'still-evolving.food-adventure.editor.v1'
const mapUrl = import.meta.env.BASE_URL + 'tools/food-adventure/'
const selectedId = ref<RegionId>('xinjiang')
const draft = ref<QuestionBank>(readDraft())
const editedId = ref('')
const text = ref('')
const kind = ref<QuestionKind>('food')
const feedback = ref('')
const error = ref('')
const showPreview = ref(false)
const previewChecked = ref<string[]>([])
const current = computed(() => draft.value[selectedId.value] ?? emptyChallenge())
const region = computed(() => regionById.get(selectedId.value)!)
const openCount = computed(() => Object.values(draft.value).filter(entry => entry.open).length)

function readDraft() {
  try {
    const data = localStorage.getItem(storageKey)
    if (data) return validateBank(JSON.parse(data))
  } catch {
    return publishedBank
  }
  return publishedBank
}

function persist(bank: QuestionBank, message: string) {
  try {
    draft.value = validateBank(bank)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '题库验证失败。'
    return false
  }
  error.value = ''
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft.value))
    feedback.value = message
  } catch {
    feedback.value = '已更新本页草稿。浏览器无法保存，请导出备份。'
  }
  return true
}

function update(entry: Challenge, message: string) {
  return persist({ ...draft.value, [selectedId.value]: entry }, message)
}

function resetForm() {
  editedId.value = ''
  text.value = ''
  kind.value = 'food'
  error.value = ''
}

watch(selectedId, () => {
  resetForm()
  showPreview.value = false
  previewChecked.value = []
  feedback.value = ''
})

function edit(item: Question) {
  editedId.value = item.id
  text.value = item.text
  kind.value = item.kind
  error.value = ''
}

function saveQuestion() {
  const label = text.value.trim()
  if (!label) {
    error.value = '请填写体验内容。'
    return
  }
  const questions = current.value.questions
  if (questions.some(item => item.text === label && item.id !== editedId.value)) {
    error.value = '这个地区已有相同内容的题目。'
    return
  }
  if (!editedId.value && questions.length >= itemsPerRegion) {
    error.value = '每个地区最多 ' + itemsPerRegion + ' 项体验。'
    return
  }
  const item = { id: editedId.value || crypto.randomUUID(), kind: kind.value, text: label }
  const next = editedId.value ? questions.map(previous => previous.id === item.id ? item : previous) : [...questions, item]
  if (update({ ...current.value, questions: next }, editedId.value ? '已保存题目。' : '已新增题目。')) resetForm()
}

function remove(id: string) {
  const wasOpen = current.value.open
  const questions = current.value.questions.filter(item => item.id !== id)
  if (update({ open: false, questions }, wasOpen ? '已删除题目，关卡已转为准备中。' : '已删除题目。')) {
    if (editedId.value === id) resetForm()
    previewChecked.value = previewChecked.value.filter(item => item !== id)
  }
}

function move(index: number, distance: number) {
  const questions = [...current.value.questions]
  const target = index + distance
  if (target < 0 || target >= questions.length) return
  const [item] = questions.splice(index, 1)
  questions.splice(target, 0, item)
  update({ ...current.value, questions }, '已调整题目顺序。')
}

function changeOpen(event: Event) {
  const open = (event.target as HTMLInputElement).checked
  update({ ...current.value, open }, open ? '已在草稿中开放。导出并发布后，玩家才能看到。' : '已在草稿中设为准备中。')
}

function togglePreview(id: string, checked: boolean) {
  previewChecked.value = checked ? [...previewChecked.value, id] : previewChecked.value.filter(item => item !== id)
}

function exportBank() {
  const data = validateBank(draft.value)
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'question-bank.json'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  feedback.value = '已导出题库。将文件替换到项目中并发布后，玩家才能看到新版。'
}
</script>

<template>
  <header class="adventure-topbar">
    <div class="wrap topbar-inner">
      <a class="back-link" :href="mapUrl">← 返回美食冒险地图</a>
      <a class="site-brand" :href="mapUrl">Still Evolving<span>.</span></a>
    </div>
  </header>
  <main class="wrap editor-main">
    <section class="editor-heading">
      <div><h1>题库编辑器</h1><p>按地区维护挑战，预览后导出题库。草稿只保存在这个浏览器。</p></div>
      <button class="primary-button" @click="exportBank">导出题库 JSON <span aria-hidden="true">↓</span></button>
    </section>
    <section class="editor-panel" aria-labelledby="editor-title">
      <div class="editor-toolbar">
        <label>选择地区<select v-model="selectedId"><option v-for="item in regions" :key="item.id" :value="item.id">{{ item.name }} · {{ draft[item.id]?.questions.length ?? 0 }} 项</option></select></label>
        <div><h2 id="editor-title">{{ region.name }} · {{ current.questions.length }} / {{ itemsPerRegion }} 项</h2><p>草稿中已开放 {{ openCount }} 个关卡。</p></div>
        <label class="editor-open"><input type="checkbox" :checked="current.open" :disabled="current.questions.length !== itemsPerRegion" @change="changeOpen" /> 开放关卡</label>
      </div>
      <p class="editor-hint">凑齐 {{ itemsPerRegion }} 项才能开放。从已开放的关卡删除题目会将其转为准备中。编辑题目会保留已有打卡，换成不同体验请删除后新增。</p>
      <ol v-if="current.questions.length" class="editor-list">
        <li v-for="(item, index) in current.questions" :key="item.id">
          <div><span class="editor-kind">{{ kindLabels[item.kind] }}</span><strong>{{ item.text }}</strong></div>
          <div class="editor-actions">
            <button type="button" :aria-label="'上移 ' + item.text" :disabled="index === 0" @click="move(index, -1)">↑</button>
            <button type="button" :aria-label="'下移 ' + item.text" :disabled="index === current.questions.length - 1" @click="move(index, 1)">↓</button>
            <button type="button" :aria-label="'编辑 ' + item.text" @click="edit(item)">编辑</button>
            <button type="button" :aria-label="'删除 ' + item.text" @click="remove(item.id)">删除</button>
          </div>
        </li>
      </ol>
      <p v-else class="editor-hint">这个地区还没有题目。</p>
      <form v-if="editedId || current.questions.length < itemsPerRegion" class="editor-form" @submit.prevent="saveQuestion">
        <label class="editor-text">体验内容<input v-model="text" :maxlength="questionTextLimit" placeholder="例如：吃过新疆烤包子" /></label>
        <label>类别<select v-model="kind"><option v-for="(label, value) in kindLabels" :key="value" :value="value">{{ label }}</option></select></label>
        <button class="primary-button" type="submit">{{ editedId ? '保存修改' : '新增题目' }}</button>
        <button v-if="editedId" class="secondary-button" type="button" @click="resetForm">取消</button>
      </form>
      <p v-if="error" class="editor-error" role="alert">{{ error }}</p>
      <p v-if="feedback" class="editor-hint" role="status">{{ feedback }}</p>
    </section>
    <section v-if="current.questions.length" class="editor-panel editor-preview" aria-labelledby="draft-preview">
      <div class="editor-heading">
        <div><h2 id="draft-preview">{{ region.name }} · 玩家视角</h2><p>在预览里勾选可试算分数。</p></div>
        <button class="secondary-button" :aria-expanded="showPreview" @click="showPreview = !showPreview">{{ showPreview ? '收起预览' : '预览关卡' }}</button>
      </div>
      <Checklist v-if="showPreview" :challenge="current" :checked="previewChecked" @toggle="togglePreview" />
    </section>
    <p class="editor-hint">发布时将导出的文件替换到 <code>tools/food-adventure/question-bank.json</code>，然后正常构建和发布作品集。</p>
  </main>
</template>
