/* Atualização das conexões no Pluggy Passport, uma por vez. */
(async () => {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const cards = () => [...document.querySelectorAll('button.group[aria-expanded][aria-label]')];
  for (let i = 0; i < 80 && !cards().length; i++) await wait(250);
  const list = cards().map(button => ({ label: button.getAttribute('aria-label'), name: (button.getAttribute('aria-label') || '').split(',')[0] }));
  if (!list.length) return { login: true, ok: [], falha: [], total: 0 };
  const ok = [], falha = [];
  for (const item of list) {
    const card = cards().find(button => button.getAttribute('aria-label') === item.label);
    if (!card) { falha.push(item.name); continue; }
    if (card.getAttribute('aria-expanded') !== 'true') card.click();
    let area, button;
    for (let i = 0; i < 40 && !button; i++) {
      area = document.getElementById(card.getAttribute('aria-controls'));
      button = area && [...area.querySelectorAll('button')].find(el => /^(Atualizar|Update)$/i.test(el.textContent.trim()) && !el.disabled);
      if (!button) await wait(250);
    }
    if (!button) { falha.push(item.name); continue; }
    const oldFrames = new Set(document.querySelectorAll('iframe'));
    button.click();
    let frame = null;
    for (let i = 0; i < 60 && !frame; i++) {
      await wait(250);
      frame = [...document.querySelectorAll('iframe')].find(el => !oldFrames.has(el) && el.title === 'Pluggy' && el.name.startsWith('__zoid__pluggy_connect_widget__'));
    }
    if (!frame) { falha.push(item.name); continue; }
    let closed = false;
    for (let i = 0; i < 240; i++) {
      await wait(500);
      if (!frame.isConnected) { closed = true; break; }
    }
    if (!closed) { falha.push(item.name); break; }
    ok.push(item.name);
    if (card.isConnected && card.getAttribute('aria-expanded') === 'true') card.click();
  }
  return { login: false, ok, falha, total: list.length, receita: 2 };
})()
