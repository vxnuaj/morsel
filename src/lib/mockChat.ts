import { ALLERGENS, nameOf } from './allergens';
import { shortDate } from './dates';
import type { Entry, Plan } from './db';
import { parseEntry } from './parse';
import { allStats } from './stats';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Assistant replies to messages describing serious symptoms carry the emergency banner. */
  urgent?: boolean;
};

export const SUGGESTIONS = [
  'When did we last have egg?',
  'What is due this week?',
  'Summarize reactions so far',
  'Ideas for introducing sesame',
];

/**
 * Placeholder replies until a model is connected. Answers simple questions from the local log so the
 * UI can be tried end to end; everything else gets an honest "not connected yet" reply.
 */
export function mockReply(question: string, child: string, entries: Entry[], plan: Plan): Omit<ChatMessage, 'id'> {
  const q = question.toLowerCase();
  const stats = allStats(entries, plan);

  if (parseEntry(question).reaction === 'severe') {
    return {
      role: 'assistant',
      urgent: true,
      text: 'Those can be signs of a serious allergic reaction. Use epinephrine if it has been prescribed, follow the action plan and call emergency services now.',
    };
  }

  const mentioned = ALLERGENS.find((a) => q.includes(a.name.toLowerCase()) || a.words.some((w) => q.includes(w)));

  if (mentioned && /(idea|how|introduce|start|recipe|serve)/.test(q)) {
    return {
      role: 'assistant',
      text: `Common first forms of ${mentioned.name.toLowerCase()}: ${mentioned.firstForms.join(', ')}. Check with ${child}'s pediatrician or allergist on timing and amounts.`,
    };
  }

  if (mentioned) {
    const s = stats.find((x) => x.key === mentioned.key)!;
    if (!s.last) return { role: 'assistant', text: `${mentioned.name} isn't in ${child}'s log yet.` };
    const r = s.reactions.length ? ` ${s.reactions.length} reaction${s.reactions.length > 1 ? 's' : ''} logged.` : ' No reactions logged.';
    return {
      role: 'assistant',
      text: `${child} last had ${mentioned.name.toLowerCase()} on ${shortDate(s.last)} (${s.gap === 0 ? 'today' : `${s.gap} days ago`}). That's ${s.recent} time${s.recent === 1 ? '' : 's'} in the last 14 days.${r}`,
    };
  }

  if (/(due|plan|behind|week)/.test(q)) {
    const due = stats.filter((s) => s.due);
    const planned = stats.filter((s) => s.perWeek);
    if (!planned.length) return { role: 'assistant', text: 'No allergist plan is set yet. Open an allergen in the Tracker to add one.' };
    return {
      role: 'assistant',
      text: due.length
        ? `Due now: ${due.map((s) => `${nameOf(s.key)} (last given ${s.gap} days ago, plan ${s.perWeek}× a week)`).join('; ')}. Everything else on the plan is on track.`
        : `Everything on the plan is on track: ${planned.map((s) => `${nameOf(s.key)} ${s.perWeek}× a week`).join(', ')}.`,
    };
  }

  if (/(reaction|rash|hive|summar)/.test(q)) {
    const rs = entries.filter((e) => e.reaction !== 'none');
    if (!rs.length) return { role: 'assistant', text: `No reactions logged for ${child} so far.` };
    return {
      role: 'assistant',
      text: `${rs.length} reaction${rs.length > 1 ? 's' : ''} logged:\n${rs
        .map((e) => `• ${shortDate(e.date)}, ${e.reaction === 'severe' ? 'serious' : 'mild'}: ${e.text}`)
        .join('\n')}\n\nThese are your notes. Morsel can't tell what caused a reaction.`,
    };
  }

  return {
    role: 'assistant',
    text: "The assistant isn't connected yet. Once it is, it will answer questions about the log and general starting-solids topics. For medical questions, ask your pediatrician or allergist.",
  };
}
