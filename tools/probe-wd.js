const UA = 'PrayersSiteBuilder/1.0 (local project)';

const TESTS = [
  ['простой: P31=Q2302034', 'SELECT (COUNT(?i) AS ?c) WHERE { ?i wdt:P31 wd:Q2302034 }'],
  ['класс монастырь Q44613 в РФ', 'SELECT (COUNT(?i) AS ?c) WHERE { ?i wdt:P31/wdt:P279* wd:Q44613 ; wdt:P17 wd:Q159 ; wdt:P625 ?p }'],
  ['монастырь + православие', 'SELECT (COUNT(?i) AS ?c) WHERE { ?i wdt:P31/wdt:P279* wd:Q44613 ; wdt:P140 wd:Q35032 ; wdt:P625 ?p }'],
  ['храм Q16970 + православие + РФ', 'SELECT (COUNT(?i) AS ?c) WHERE { ?i wdt:P31/wdt:P279* wd:Q16970 ; wdt:P140 wd:Q35032 ; wdt:P17 wd:Q159 ; wdt:P625 ?p }'],
  ['православие + РФ (любой объект с координатами)', 'SELECT (COUNT(?i) AS ?c) WHERE { ?i wdt:P140 wd:Q35032 ; wdt:P17 wd:Q159 ; wdt:P625 ?p }']
];

(async () => {
  for (const [name, q] of TESTS) {
    try {
      const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q);
      const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/sparql-results+json' } });
      const txt = await res.text();
      let n = 'HTTP ' + res.status;
      if (res.ok) {
        const j = JSON.parse(txt);
        n = (j.results.bindings[0] && j.results.bindings[0].c && j.results.bindings[0].c.value) || '0';
      }
      console.log(name + ' -> ' + n);
    } catch (e) {
      console.log(name + ' -> ERROR ' + e.message.slice(0, 80));
    }
    await new Promise(r => setTimeout(r, 1200));
  }
})();
