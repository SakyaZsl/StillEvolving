import initialBank from './question-bank.json'
import { regions, type RegionId } from './regions'

export const itemsPerRegion = 10
export const pointsPerItem = 10
export const requiredItems = 8
export const questionTextLimit = 90
export const kindLabels = { food: '美食', place: '景点' } as const
export type QuestionKind = keyof typeof kindLabels
export type Question = { id: string; kind: QuestionKind; text: string }
export type Challenge = { open: boolean; questions: Question[] }
export type QuestionBank = Partial<Record<RegionId, Challenge>>
export type Progress = Partial<Record<RegionId, string[]>>

export function isQuestionKind(value: unknown): value is QuestionKind {
  return value === 'food' || value === 'place'
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validateBank(input: unknown): QuestionBank {
  if (!isRecord(input)) throw new Error('题库文件格式不正确。')
  const bank: QuestionBank = {}
  for (const key of Object.keys(input)) {
    if (!regions.some(region => region.id === key)) throw new Error('题库包含一个无法识别的地区。')
  }
  for (const region of regions) {
    const entry = input[region.id]
    if (entry === undefined) continue
    const invalid = () => new Error(region.name + '的题目格式不正确，请检查内容和标识。')
    if (!isRecord(entry) || typeof entry.open !== 'boolean' || !Array.isArray(entry.questions)) throw invalid()
    if (entry.questions.length > itemsPerRegion || (entry.open && entry.questions.length !== itemsPerRegion)) {
      throw new Error(region.name + '开放前需要恰好 ' + itemsPerRegion + ' 项体验。')
    }
    const ids = new Set<string>()
    const texts = new Set<string>()
    const questions = entry.questions.map((item: unknown): Question => {
      if (!isRecord(item) || typeof item.id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(item.id) ||
          !isQuestionKind(item.kind) || typeof item.text !== 'string') throw invalid()
      const text = item.text.trim()
      if (!text || text.length > questionTextLimit || ids.has(item.id) || texts.has(text)) throw invalid()
      ids.add(item.id)
      texts.add(text)
      return { id: item.id, kind: item.kind, text }
    })
    if (questions.length || entry.open) bank[region.id] = { open: entry.open, questions }
  }
  return bank
}

export const publishedBank = validateBank(initialBank)
export const emptyChallenge = (): Challenge => ({ open: false, questions: [] })

export function completedCount(challenge: Challenge | undefined, selected: string[] = []) {
  const checked = new Set(selected)
  return challenge?.questions.filter(item => checked.has(item.id)).length ?? 0
}

export function readProgress(): Progress {
  try {
    const input: unknown = JSON.parse(localStorage.getItem('still-evolving.food-adventure.progress.v1') ?? '{}')
    const progress: Progress = {}
    if (!isRecord(input)) return progress
    for (const { id } of regions) {
      const value = input[id]
      if (Array.isArray(value)) progress[id] = [...new Set(value.filter((item): item is string => typeof item === 'string'))]
    }
    return progress
  } catch {
    return {}
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem('still-evolving.food-adventure.progress.v1', JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
