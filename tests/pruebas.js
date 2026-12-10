// Pruebas de la app Angelito por WhatsApp.
// Uso: abre la app (local o en producción), abre la consola del navegador (F12),
// pega este archivo completo y presiona Enter. Al final muestra una tabla con cada prueba.
// Ojo: borra los datos guardados de la app en ese navegador.
(async () => {
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const res = [];
  const ok = (name, pass, info = '') => res.push({prueba: name, resultado: pass ? 'OK' : 'FALLA', detalle: String(info).slice(0, 120)});
  const add = (n, p) => { q('#pn').value = n; q('#pt').value = p; q('#addf').requestSubmit(); };
  const redo = () => { if (!q('#res').hidden) { q('#redo').click(); q('#redo').click(); } };
  const pairs = () => { q('#show').click(); q('#show').click(); const v = qa('#spoil li').map(li => [...li.querySelectorAll('b')].map(b => b.textContent)); q('#show').click(); return v; };

  history.replaceState(null, '', location.pathname);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  redo();
  ok('Carga la vista del organizador', !q('#org').hidden && q('#rev').hidden);
  ok('Sin desborde horizontal', document.documentElement.scrollWidth <= innerWidth, `${document.documentElement.scrollWidth} <= ${innerWidth}`);

  q('#clr').click();
  ok('Borrar ejemplos deja la lista vacía', qa('#list .tag').length === 0 && !!q('#list .empty'));

  add('Prueba Corta', '809-55');
  ok('Rechaza número incompleto', qa('#list .tag').length === 0 && /incompleto/.test(q('#err').textContent), q('#err').textContent);

  add('Ana', '809-555-0101'); add('Beto', '8295550102'); add('Carla', '');
  ok('Agrega participantes', qa('#list .tag').length === 3);
  ok('Normaliza número RD a +1', /\+1 809-555-0101/.test(q('#list').textContent));
  ok('Sin número muestra aviso', /Sin número/.test(q('#list').textContent));

  add('ana', '809-555-0199');
  q('#draw').click();
  ok('Detecta nombres repetidos', /dos personas/.test(q('#err').textContent), q('#err').textContent);
  qa('#list [data-del]').pop().click();
  ok('Quitar participante', qa('#list .tag').length === 3);

  q('#ra').value = q('#ra').options[0].value; q('#rb').value = q('#rb').options[0].value; q('#radd').click();
  ok('Rechaza regla con la misma persona', /distintas/.test(q('#err').textContent));

  add('Dario', '849-555-0104');
  // Reglas que hacen imposible el sorteo: Ana no puede con nadie
  const ids = [...q('#ra').options].map(o => o.value);
  for (const b of ids.slice(1)) { q('#ra').value = ids[0]; q('#rb').value = b; q('#rboth').checked = false; q('#radd').click(); }
  q('#draw').click();
  ok('Avisa cuando las reglas lo hacen imposible', /no hay forma/.test(q('#err').textContent), q('#err').textContent);
  while (q('#rlist [data-rdel]')) q('#rlist [data-rdel]').click();
  ok('Quitar reglas', qa('#rlist li').length === 0);

  q('#ra').value = ids[1]; q('#rb').value = ids[2]; q('#rboth').checked = true; q('#radd').click();
  ok('Agrega regla en ambos sentidos', /no se pueden tocar/.test(q('#rlist').textContent));

  let bad = 0;
  const names = qa('#ra option').map(o => o.textContent);
  for (let i = 0; i < 200; i++) {
    redo(); q('#draw').click();
    const p = pairs();
    const recv = new Set(p.map(x => x[1]));
    if (p.length !== 4 || recv.size !== 4 || p.some(([g, r]) => g === r || (g === names[1] && r === names[2]) || (g === names[2] && r === names[1]))) bad++;
  }
  ok('200 sorteos: nadie se saca a sí mismo, todos reciben, se respeta la regla', bad === 0, `fallos: ${bad}`);

  ok('Bloquea la lista tras el sorteo', q('#pn').disabled && !q('#lock').hidden);
  ok('Muestra una fila de envío por persona', qa('#send .row').length === 4);
  const hrefs = qa('#send a.wa').map(a => a.href);
  ok('Enlaces de WhatsApp con número', /api\.whatsapp\.com\/send\?phone=18095550101&text=/.test(hrefs[0]), hrefs[0].slice(0, 60));
  ok('Persona sin número abre selector de chat', hrefs.some(h => /send\?text=/.test(h)));

  q('#m-text').click();
  const t1 = decodeURIComponent(q('#send a.wa').href.split('text=')[1]);
  ok('Modo nombre en el mensaje', /Te tocó: \*/.test(t1));
  q('#m-link').click();
  const t2 = decodeURIComponent(q('#send a.wa').href.split('text=')[1]);
  const link = (t2.match(/https?:\/\/\S+#ang-[0-9a-f]+/) || [])[0];
  ok('Modo enlace sorpresa no muestra el nombre', !!link && !/Te tocó/.test(t2), link);

  q('#send a.wa').addEventListener('click', e => e.preventDefault(), {once: true});
  q('#send a.wa').click(); await wait(500);
  ok('Marca como enviado y avanza el progreso', /1 de 4/.test(q('#prog').textContent), q('#prog').textContent);

  const saved = JSON.parse(localStorage.getItem('angelito-v1'));
  ok('Guarda el estado en el navegador', saved && saved.ps.length === 4 && saved.draw && saved.draw.sent);

  const first = pairs()[0];
  location.hash = link.split('#')[1]; await wait(100);
  ok('El enlace abre la vista del sobre', q('#org').hidden && !q('#rev').hidden);
  ok('El sobre muestra el nombre correcto', q('#rvname').textContent === first[1] && q('#rvhi').textContent === 'Hola, ' + first[0], q('#rvname').textContent);
  q('#openb').click();
  ok('Abrir el sobre', q('#env').classList.contains('open') && !q('#secret').hidden);

  location.hash = 'ang-zz12'; await wait(100);
  ok('Enlace dañado muestra aviso', !q('#rverr').hidden && q('#rvok').hidden);

  q('#own').click(); await wait(50);
  ok('Volver al organizador limpia el enlace', !q('#org').hidden && !location.hash);

  q('#redo').click();
  ok('Nuevo sorteo pide confirmación', /Seguro/.test(q('#redo').textContent) && !q('#res').hidden);
  q('#redo').click();
  ok('Nuevo sorteo borra el resultado', q('#res').hidden && !q('#pn').disabled);

  console.table(res);
  const fails = res.filter(r => r.resultado !== 'OK').length;
  return {total: res.length, fallas: fails, res};
})();
