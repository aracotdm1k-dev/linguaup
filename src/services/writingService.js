// ─────────────────────────────────────────────────────────────
// Writing servisi: qoralamalar (avtomatik saqlash) va yakunlangan essaylar.
// ─────────────────────────────────────────────────────────────
import { readJSON, writeJSON } from './storage'
import { logActivity } from './activityService'

const DRAFTS = 'writing-drafts'
const ESSAYS = 'writing-essays'

export async function getDraft(promptId) {
  return readJSON(DRAFTS, {})[promptId] ?? ''
}

export async function saveDraft(promptId, text) {
  const drafts = readJSON(DRAFTS, {})
  drafts[promptId] = text
  writeJSON(DRAFTS, drafts)
}

// essay: { promptId, title, text, words, timeUsed, checklist }
export async function saveEssay(essay) {
  const list = readJSON(ESSAYS, [])
  const saved = { ...essay, id: `${Date.now()}`, date: Date.now() }
  writeJSON(ESSAYS, [...list, saved])
  // Yakunlangandan keyin qoralama tozalanadi
  const drafts = readJSON(DRAFTS, {})
  delete drafts[essay.promptId]
  writeJSON(DRAFTS, drafts)
  await logActivity('writing')
  return saved
}

export async function getEssays() {
  return readJSON(ESSAYS, [])
}
