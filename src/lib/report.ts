import { ALLERGENS, nameOf } from './allergens';
import { ageLabel, localISO } from './dates';
import type { Child, Entry, Plan } from './db';
import { allStats } from './stats';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function reportText(child: Child, entries: Entry[], plan: Plan): string {
  const lines = [
    `Allergen introduction summary for ${child.name} (born ${child.dob}, ${ageLabel(child.dob)})`,
    `Generated ${localISO()} from parent-entered records in Morsel. Not a diagnosis.`,
    '',
  ];
  for (const s of allStats(entries, plan)) {
    const name = nameOf(s.key);
    if (!s.entries.length) {
      lines.push(`${name}: not introduced`);
      continue;
    }
    const r = s.reactions.length
      ? s.reactions.map((e) => `${e.date} ${e.reaction === 'severe' ? 'SERIOUS' : 'mild'}: ${e.text}`).join('; ')
      : 'none noted';
    const p = s.perWeek ? `, plan ${s.perWeek}x/week` : '';
    lines.push(`${name}: first ${s.first}, latest ${s.last}, ${s.entries.length}x total, ${s.recent} of last 14 days${p}. Reactions: ${r}`);
  }
  return lines.join('\n');
}

export function reportHTML(child: Child, entries: Entry[], plan: Plan): string {
  const rows = allStats(entries, plan)
    .map((s) => {
      const reactions = s.reactions.length
        ? s.reactions
            .map((e) => `<div class="${e.reaction}">${e.date} · ${e.reaction === 'severe' ? 'serious' : 'mild'}: ${esc(e.text)}</div>`)
            .join('')
        : s.entries.length
          ? 'None noted'
          : '—';
      return `<tr><td><b>${nameOf(s.key)}</b></td><td>${s.first ?? '—'}</td><td>${s.last ?? '—'}</td><td class="n">${s.entries.length || '—'}</td><td class="n">${s.entries.length ? s.recent : '—'}</td><td>${s.perWeek ? s.perWeek + '×/wk' : '—'}</td><td>${reactions}</td></tr>`;
    })
    .join('');
  const log = entries
    .slice(0, 60)
    .map(
      (e) =>
        `<tr><td>${e.date}</td><td>${e.allergens.map(nameOf).join(', ') || '—'}</td><td>${esc(e.text)}${e.amount ? ` <i>(${esc(e.amount)})</i>` : ''}</td><td>${e.reaction === 'none' ? '' : e.reaction === 'severe' ? '<b class="severe">serious</b>' : '<span class="mild">mild</span>'}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1C2620;margin:36px;font-size:11px}
    h1{font-size:20px;margin:0 0 4px}
    .sub{color:#5B6A60;margin-bottom:18px}
    h2{font-size:13px;margin:22px 0 6px;text-transform:uppercase;letter-spacing:.06em;color:#5B6A60}
    table{width:100%;border-collapse:collapse}
    th{text-align:left;font-weight:600;color:#5B6A60;border-bottom:1.5px solid #1C2620;padding:5px 6px}
    td{border-bottom:1px solid #CFD9CC;padding:5px 6px;vertical-align:top}
    .n{text-align:right;font-variant-numeric:tabular-nums}
    .mild{color:#A5620A}.severe{color:#B3261E;font-weight:600}
    .foot{margin-top:24px;color:#5B6A60;font-size:10px}
  </style></head><body>
    <h1>Allergen introduction summary</h1>
    <div class="sub">${esc(child.name)} · born ${child.dob} (${ageLabel(child.dob)}) · generated ${localISO()}</div>
    <table><thead><tr><th>Allergen</th><th>First</th><th>Latest</th><th class="n">Total</th><th class="n">Last 14 d</th><th>Plan</th><th>Reactions (parent-reported)</th></tr></thead><tbody>${rows}</tbody></table>
    <h2>Recent log</h2>
    <table><thead><tr><th>Date</th><th>Allergens</th><th>What was given</th><th>Reaction</th></tr></thead><tbody>${log}</tbody></table>
    <div class="foot">Records entered by the parent or caregiver in Morsel. Morsel does not diagnose allergies or determine what caused a reaction. Top 9: ${ALLERGENS.map((a) => a.name).join(', ')}.</div>
  </body></html>`;
}

export function entriesCSV(entries: Entry[]): string {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return [
    'date,allergens,text,amount,reaction',
    ...entries.map((e) => [e.date, q(e.allergens.map(nameOf).join('; ')), q(e.text), q(e.amount), e.reaction].join(',')),
  ].join('\n');
}
