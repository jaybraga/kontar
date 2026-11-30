/* Kontar · receita do MeuPluggy (servida pelo site em /ext/meupluggy.js; a extensão 1.1+ busca a cada atualização).
   Roda DENTRO da página meu.pluggy.ai/connections (mundo da página, pra usar o roteador do site): entra em cada conexão,
   clica em "Atualizar" e espera o MeuPluggy abrir/fechar a janelinha dele. Devolve { login, ok, falha, total }.
   Mudou algo no MeuPluggy? É só mexer aqui e publicar o site: a extensão pega na próxima vez, sem reinstalar.
   A extensão guarda uma cópia (atualizaTudo, em extensao/background.js) que só é usada se esta não puder rodar. */
(async () => {
  const S = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 40 && !(window.next && window.next.router && document.querySelector('a[href*="/connections/"]')); i++) await S(250);
  const R = window.next && window.next.router;
  const ids = [...new Set([...document.querySelectorAll('a[href*="/connections/"]')].map(a => a.getAttribute('href')))];
  if (!R || !ids.length) return { login: true, ok: [], falha: [], total: 0 };
  const ok = [], falha = [];
  for (const href of ids) {
    await R.push(href); let b = null;
    for (let i = 0; i < 60 && !b; i++) { await S(250); b = [...document.querySelectorAll('button')].find(x => /^(Atualizar|Update)$/i.test(x.textContent.trim()) && !x.disabled); }
    await S(600); const nome = (document.title || '').split(' — ')[0];
    if (!b) { falha.push(nome); continue; }
    const n0 = document.querySelectorAll('iframe').length; b.click(); const t0 = Date.now(); let abriu = false;
    while (Date.now() - t0 < 60000) { await S(300); const n = document.querySelectorAll('iframe').length; if (n > n0) abriu = true; else if (abriu) break; }
    (abriu ? ok : falha).push(nome); await S(500);
  }
  return { login: false, ok, falha, total: ids.length, receita: 1 };
})()
