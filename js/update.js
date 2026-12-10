/* Проверка новых версий SaveMikropet при каждом запуске. */
(() => {
  'use strict';
  const VERSION_URL = '/version.json';
  const STORAGE_KEY = 'savemikropet-installed-version';

  function showUpdate(version) {
    if (document.getElementById('savemikropet-update')) return;
    const overlay = document.createElement('div');
    overlay.id = 'savemikropet-update';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:22px;background:rgba(0,0,0,.82);backdrop-filter:blur(8px);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#f4ead8;';
    const panel = document.createElement('section');
    panel.style.cssText = 'width:min(100%,390px);padding:26px 22px;border:1px solid #c9a35a;border-radius:18px;background:linear-gradient(145deg,#21180f,#100d0a);box-shadow:0 18px 70px #000b;text-align:center;';
    panel.innerHTML = '<div style="font-size:38px;margin-bottom:10px">✨</div><div style="font-size:22px;font-weight:850;margin-bottom:10px">Доступно обновление!</div><p style="color:#c8bba5;line-height:1.5;margin:0 0 22px">Вышла новая версия SaveMikropet. Обнови игру, чтобы получить последние изменения.</p>';
    const update = document.createElement('button');
    update.type = 'button';
    update.textContent = 'Обновить игру';
    update.style.cssText = 'width:100%;border:1px solid #f0d18a;border-radius:10px;padding:14px 18px;background:linear-gradient(#e4c47d,#b48a3f);color:#211708;font-weight:850;font-size:16px;cursor:pointer;';
    update.addEventListener('click', () => {
      try { localStorage.setItem(STORAGE_KEY, version); } catch (_) {}
      const next = new URL(location.href);
      next.searchParams.set('game-update', version);
      location.replace(next.href);
    });
    const later = document.createElement('button');
    later.type = 'button';
    later.textContent = 'Позже';
    later.style.cssText = 'width:100%;margin-top:10px;border:0;padding:11px;background:transparent;color:#b9aa94;font-weight:650;font-size:14px;cursor:pointer;';
    later.addEventListener('click', () => overlay.remove());
    panel.append(update, later);
    overlay.append(panel);
    document.body.append(overlay);
  }

  async function checkForUpdate() {
    try {
      const response = await fetch(VERSION_URL + '?check=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok) return;
      const info = await response.json();
      if (!info || typeof info.version !== 'string' || !info.version) return;
      let installed = '';
      try { installed = localStorage.getItem(STORAGE_KEY) || ''; } catch (_) { return; }
      if (!installed) {
        localStorage.setItem(STORAGE_KEY, info.version);
        return;
      }
      if (installed !== info.version) showUpdate(info.version);
    } catch (error) {
      console.debug('SaveMikropet update check skipped:', error);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkForUpdate, { once: true });
  else checkForUpdate();
})();
