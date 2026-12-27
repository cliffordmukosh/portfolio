// Runs the trained scikit-learn model (TF-IDF + logistic regression) in the browser.
// Mirrors TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True) followed by LogisticRegression.
export function createClassifier(model) {
  const index = new Map(model.t.map((term, i) => [term, i]));

  return function classify(text) {
    const words = text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) ?? [];
    const counts = new Map();
    const add = (term) => {
      const i = index.get(term);
      if (i !== undefined) counts.set(i, (counts.get(i) ?? 0) + 1);
    };
    words.forEach((word, n) => {
      add(word);
      if (n + 1 < words.length) add(`${word} ${words[n + 1]}`);
    });

    let norm = 0;
    const parts = [];
    for (const [i, count] of counts) {
      const value = (1 + Math.log(count)) * model.i[i];
      norm += value * value;
      parts.push([i, value]);
    }
    norm = Math.sqrt(norm) || 1;

    let score = model.b;
    const reasons = parts.map(([i, value]) => {
      const effect = (value / norm) * model.w[i];
      score += effect;
      return { term: model.t[i], effect };
    });

    return {
      probability: 1 / (1 + Math.exp(-score)),
      known: parts.length,
      reasons: reasons.sort((a, b) => b.effect - a.effect),
    };
  };
}
