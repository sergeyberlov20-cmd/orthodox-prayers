/* Печатает схемы узлов ComfyUI, нужные для Z-Image */
const http = require('http');

function get(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: 8188, path, timeout: 20000 }, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

(async () => {
  const all = await get('/object_info');
  const names = Object.keys(all);
  const want = ['CLIPLoader', 'UNETLoader', 'VAELoader', 'EmptySD3LatentImage', 'KSampler', 'TextEncodeZImageOmni', 'ModelSamplingAuraFlow'];
  for (const n of want) {
    if (!all[n]) { console.log(n + ': НЕТ УЗЛА'); continue; }
    const inp = all[n].input || {};
    const req = inp.required || {};
    const parts = [];
    for (const [k, v] of Object.entries(req)) {
      const t = v[0];
      const opts = v[1] && v[1].options ? ' [' + v[1].options.join(', ') + ']' : '';
      parts.push(k + '=' + (Array.isArray(t) ? '[' + t.join('|') + ']' : t) + opts);
    }
    console.log(n + ' :: ' + parts.join('  '));
  }
  // какие типы текстового энкодера знает CLIPLoader
  const clipTypes = (all.CLIPLoader && all.CLIPLoader.input.required.type[0]) || [];
  console.log('CLIP types with z_image: ' + clipTypes.filter(t => /z|image/i.test(t)).join(', '));
})();
