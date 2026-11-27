import 'server-only'
import type { KnowledgeQuestion } from '@/payload-types'
import { getKnowledgeQuestions } from './site-content'

export type PublicKnowledgeItem = {
  id: string
  question: string
  answer: string
  category: KnowledgeQuestion['category']
  subcategory?: string | null
  spokenVariant?: string | null
  relatedPage?: KnowledgeQuestion['relatedPage']
}

export async function getPublicKnowledgeItems() {
  const records = await getKnowledgeQuestions()
  const expanded: PublicKnowledgeItem[] = records.flatMap((record) =>
    record.entries?.length
      ? record.entries.map((entry, index) => ({
          id: `${record.id}-${entry.id || index}`,
          question: entry.question,
          answer: cleanAnswer(entry.answer),
          category: record.category,
          subcategory: entry.subcategory,
          spokenVariant: entry.spokenVariant,
          relatedPage: entry.relatedPage,
        }))
      : [
          {
            id: String(record.id),
            question: record.question,
            answer: cleanAnswer(record.answer),
            category: record.category,
            subcategory: record.subcategory,
            spokenVariant: record.spokenVariant,
            relatedPage: record.relatedPage,
          },
        ],
  )

  return Array.from(new Map(expanded.map((item) => [item.question.toLowerCase(), item])).values())
}

function cleanAnswer(answer: string) {
  return answer.replace(', The final decision', ', the final decision')
}
