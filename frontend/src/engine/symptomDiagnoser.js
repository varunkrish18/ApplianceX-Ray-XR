/**
 * Hierarchy-Aware Symptom Diagnostic Engine
 * Walks the active machine's recursive component tree and scores each node
 * against user-described symptoms, failure causes, and component roles.
 */

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'at',
  'my', 'it', 'not', 'no', 'with', 'when', 'during', 'from', 'very', 'too'
]);

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

export function diagnoseSymptom(query, allNodes) {
  const tokens = tokenize(query);
  if (!tokens.length || !Array.isArray(allNodes)) return [];

  const results = [];

  for (const node of allNodes) {
    // Skip root node unless nothing else matches
    if (node.hierarchyLevel === 0) continue;

    const symptomsText = (node.failureSymptoms || '').toLowerCase();
    const causesText = (node.commonFailureCauses || '').toLowerCase();
    const nameText = (node.name || '').toLowerCase();
    const roleText = `${node.whatItDoes || ''} ${node.howItWorks || ''}`.toLowerCase();

    let score = 0;
    const matchedReasons = new Set();

    for (const tok of tokens) {
      if (symptomsText.includes(tok)) {
        score += 4.0;
        matchedReasons.add(`Matches symptom "${tok}"`);
      }
      if (causesText.includes(tok)) {
        score += 3.0;
        matchedReasons.add(`Matches failure cause "${tok}"`);
      }
      if (nameText.includes(tok)) {
        score += 2.5;
        matchedReasons.add(`Matches component "${tok}"`);
      }
      if (roleText.includes(tok)) {
        score += 1.2;
      }
    }

    // Slight boost for leaf/sub-components over broad Level-1 shells when score is tied
    if (score > 0) {
      score += node.hierarchyLevel * 0.35;
      results.push({
        node,
        score,
        reasons: Array.from(matchedReasons).slice(0, 3)
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  const top = results.slice(0, 4);
  if (!top.length) return [];

  const maxScore = top[0].score;
  return top.map((item) => ({
    ...item,
    confidencePct: Math.min(98, Math.max(35, Math.round((item.score / maxScore) * 94)))
  }));
}
