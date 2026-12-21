// Kotak penampung hasil render akun generator Bos.
// POST /kirim/<secret>  {akun, episode, link, catatan}
// GET  /daftar/<secret> -> daftar kiriman terbaru (JSON)
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const [aksi, secret] = parts;
    if (req.method === 'OPTIONS') return json({ok:true});
    if (!secret || secret !== env.INBOX_SECRET) {
      return new Response('tidak ditemukan', { status: 404 });
    }
    if (aksi === 'kirim' && req.method === 'POST') {
      let body;
      try { body = await req.json(); } catch { return json({error:'json tidak valid'},400); }
      const akun = String(body.akun||'').slice(0,50);
      const episode = String(body.episode||'').slice(0,100);
      const link = String(body.link||'').slice(0,500);
      const catatan = String(body.catatan||'').slice(0,1000);
      if (!akun || !link.startsWith('http')) return json({error:'akun dan link wajib'},400);
      const ts = Date.now();
      const id = ts + '-' + crypto.randomUUID().slice(0,8);
      const item = {id, ts, akun, episode, link, catatan};
      await env.INBOX.put(id, JSON.stringify(item));
      return json({ok:true, id});
    }
    if (aksi === 'daftar' && req.method === 'GET') {
      const since = Number(url.searchParams.get('since')||0);
      const list = await env.INBOX.list({limit:100});
      const items = [];
      for (const k of list.keys) {
        const ts = Number(k.name.split('-')[0]);
        if (ts <= since) continue;
        const v = await env.INBOX.get(k.name);
        if (v) items.push(JSON.parse(v));
      }
      items.sort((a,b)=>a.ts-b.ts);
      return json({items});
    }
    return new Response('tidak ditemukan', { status: 404 });
  }
};
function json(obj, status=200){
  return new Response(JSON.stringify(obj), {status, headers:{
    'Content-Type':'application/json',
    'Access-Control-Allow-Origin':'https://didinska21.github.io',
    'Access-Control-Allow-Methods':'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type'
  }});
}
