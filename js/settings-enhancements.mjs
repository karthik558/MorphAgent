// Modular UI enhancements for Advanced Settings: Undo toast, AdBlock quota & domain lookup,
// Split-PAC proxy + ping test, Live tab bot self-check, Threat Analytics drill-down, and Tab Personas.
import { buildBundle } from './identity.mjs';

const api = window.morphApi || window.browser || window.chrome;
const $ = (id) => document.getElementById(id);

function initUndoToast() {
  const toast = $('undoToast');
  const labelEl = $('undoToastText');
  const btn = $('undoToastBtn');
  if (!toast || !labelEl || !btn) return;
  let undoHandler = null;
  let timer = null;

  const hide = () => {
    toast.hidden = true;
    undoHandler = null;
    clearTimeout(timer);
  };

  window.addEventListener('morph-undo-action', (evt) => {
    const detail = evt && evt.detail;
    if (!detail || typeof detail.restore !== 'function') return;
    undoHandler = detail.restore;
    labelEl.textContent = detail.label || 'Item removed';
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(hide, 6500);
  });

  btn.addEventListener('click', async () => {
    const fn = undoHandler;
    hide();
    if (!fn) return;
    try { await fn(); } catch {}
  });
}

function initAnalyticsDrilldown() {
  const noteEl = $('analyticsDrilldownNote');
  const feedSearch = $('feedSearch');
  const pills = document.querySelectorAll('.vector-pill');
  if (!noteEl) return;

  const updateNote = (vectorLabel) => {
    if (!vectorLabel || vectorLabel === 'all') {
      noteEl.hidden = true;
      noteEl.textContent = '';
      return;
    }
    noteEl.hidden = false;
    noteEl.textContent = `Filtered to ${vectorLabel} probes · click any chart bar or All to clear filter.`;
  };

  pills.forEach(p => {
    p.addEventListener('click', () => updateNote(p.getAttribute('data-vector')));
  });

  const canvas = $('threatChart');
  if (canvas) {
    canvas.style.cursor = 'pointer';
    canvas.addEventListener('click', (evt) => {
      const chart = window.threatChartInstance;
      if (!chart || typeof chart.getElementsAtEventForMode !== 'function') return;
      const pts = chart.getElementsAtEventForMode(evt, 'nearest', { intersect: true }, true);
      if (!pts || !pts.length) return;
      const label = chart.data && chart.data.labels && chart.data.labels[pts[0].index];
      if (!label) return;
      const matchingPill = [...pills].find(p => label.toLowerCase().includes(String(p.getAttribute('data-vector') || '').toLowerCase()));
      if (matchingPill) {
        matchingPill.click();
      } else if (feedSearch) {
        feedSearch.value = label;
        feedSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
      updateNote(label);
    });
  }
}

async function initAdblockDiagnostics() {
  const quotaEl = $('adblockQuotaSummary');
  const diagInput = $('domainDiagInput');
  const diagBtn = $('domainDiagBtn');
  const diagResult = $('domainDiagResult');
  const siteGroupFillBtn = $('advProxyGroupFillBtn');

  const refreshQuota = async () => {
    if (!quotaEl || !api?.runtime?.sendMessage) return;
    try {
      const q = await api.runtime.sendMessage({ type: 'get-adblock-quota' });
      if (q && q.success) {
        const pct = Math.min(100, Math.round(((q.usedDynamic || 0) / (q.limitDynamic || 30000)) * 100));
        const subs = Array.isArray(q.subscriptions) ? q.subscriptions.filter(s => s && s.enabled !== false).length : 0;
        const health = q.filterHealth || {};
        const enabled = q.subscriptions.filter(s=>s.enabled !== false);
        const total = key => enabled.reduce((n,s) => n + Number(s[key] || 0),0);
        $('list-health').textContent = [
          (health.active || 0).toLocaleString() + ' active subscription rules',
          total('selectors').toLocaleString() + ' cosmetic selectors compiled',
          total('grouped').toLocaleString() + ' combined',
          ((health.duplicates || 0) + total('duplicates')).toLocaleString() + ' duplicates',
          (total('skipped') + (health.overLimit || 0) + (health.inactive || 0)).toLocaleString() + ' skipped or inactive',
          (health.elapsed || 0) + ' ms last rebuild'
        ].join(' · ');
        const checked = q.filtersLastChecked ? ' · Reapplied ' + q.filtersLastChecked : '';
        quotaEl.textContent = `${q.usedDynamic.toLocaleString()} of ${q.limitDynamic.toLocaleString()} dynamic rules (${pct}%) · ${q.staticRules.toLocaleString()} bundled · ${subs} enabled ${subs === 1 ? 'list' : 'lists'}${checked}`;
        $('rule-budget').value = pct;
      }
    } catch {}
  };
  refreshQuota();
  api.storage.onChanged.addListener((changes,area) => {
    if (area === 'local' && changes.filterHealth) void refreshQuota();
  });
  $('reloadDnrRulesBtn')?.addEventListener('click', () => setTimeout(refreshQuota, 400));
  $('checkFilterUpdatesBtn')?.addEventListener('click', () => setTimeout(refreshQuota, 500));

  if (diagBtn && diagInput && diagResult) {
    const runDiag = async () => {
      const q = diagInput.value.trim();
      if (!q) {
        diagResult.hidden = false;
        diagResult.textContent = 'Enter a domain or URL to inspect blocking source.';
        return;
      }
      try {
        const res = await api.runtime.sendMessage({ type: 'diagnose-domain-block', query: q });
        diagResult.hidden = false;
        if (!res || !res.success) {
          diagResult.textContent = (res && res.error) || 'Lookup failed.';
          return;
        }
        const status = res.whitelisted
          ? 'Allowed (Site Exception / Allowlist)'
          : (res.blocked ? 'Blocked' : 'Not Blocked by Active Filters');
        const sources = [];
        if (res.bundledListMatch) sources.push(res.bundledListMatch);
        (res.matchedDynamicRules || []).forEach(r => sources.push(`${r.source} [${r.action}] #${r.id}`));
        diagResult.textContent = `${res.host}: ${status}${sources.length ? ' · Matched: ' + sources.join(', ') : ''}`;
      } catch (e) {
        diagResult.hidden = false;
        diagResult.textContent = e.message || 'Lookup failed.';
      }
    };
    diagBtn.addEventListener('click', runDiag);
    diagInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runDiag(); });
  }

  if (siteGroupFillBtn) {
    siteGroupFillBtn.addEventListener('click', async () => {
      try {
        const res = await api.storage.sync.get('siteGroups');
        const groups = Array.isArray(res.siteGroups) ? res.siteGroups : [];
        const all = [...new Set(groups.flatMap(g => g.websites || []))];
        const inc = $('advProxyIncludeDomains');
        if (!all.length) {
          if (inc && !inc.value.trim()) inc.placeholder = 'No saved Site Groups yet — enter domains like example.com, api.example.com';
          return;
        }
        if (inc) inc.value = all.join(', ');
      } catch {}
    });
  }
}

function initProxyExtras() {
  const splitModeEl = $('advProxySplitMode');
  const includeRow = $('advProxyIncludeRow');
  const includeInput = $('advProxyIncludeDomains');
  const userInput = $('advProxyUsername');
  const passInput = $('advProxyPassword');
  const pingBtn = $('advPingProxyBtn');
  const pingBadge = $('advPingBadge');
  const saveBtn = $('advSaveProxyBtn');

  if (!splitModeEl && !pingBtn) return;

  const syncSplitVisibility = () => {
    if (includeRow && splitModeEl) {
      includeRow.style.display = splitModeEl.value === 'include' ? 'flex' : 'none';
    }
  };
  splitModeEl?.addEventListener('change', syncSplitVisibility);

  api?.storage?.local?.get('proxyConfig', (res) => {
    const cfg = (res && res.proxyConfig) || {};
    if (splitModeEl && cfg.splitMode) splitModeEl.value = cfg.splitMode;
    if (includeInput && cfg.includeDomains) includeInput.value = Array.isArray(cfg.includeDomains) ? cfg.includeDomains.join(', ') : String(cfg.includeDomains);
    if (userInput && cfg.username) userInput.value = cfg.username;
    if (passInput && cfg.password) passInput.value = cfg.password;
    syncSplitVisibility();
  });

  // Intercept save click asynchronously right after advanced-settings.js updates storage so extra fields persist cleanly and re-apply
  saveBtn?.addEventListener('click', () => {
    setTimeout(async () => {
      try {
        const st = await api.storage.local.get('proxyConfig');
        const cfg = Object.assign({}, st.proxyConfig || {}, {
          splitMode: splitModeEl ? splitModeEl.value : 'all',
          includeDomains: includeInput ? includeInput.value.trim() : '',
          username: userInput ? userInput.value.trim() : '',
          password: passInput ? passInput.value : ''
        });
        await api.runtime.sendMessage({ type: 'set-browser-proxy', data: cfg });
      } catch {}
    }, 120);
  });

  pingBtn?.addEventListener('click', async () => {
    const host = $('advProxyHost')?.value.trim() || '127.0.0.1';
    const port = Number($('advProxyPort')?.value || 9050);
    if (pingBadge) pingBadge.textContent = 'Testing...';
    pingBtn.disabled = true;
    try {
      const res = await api.runtime.sendMessage({ type: 'test-proxy-latency', data: { host, port } });
      if (pingBadge) {
        pingBadge.textContent = res && res.success
          ? `Reachable · ${res.latencyMs} ms`
          : (res && res.note ? res.note : (res && res.error) || 'Unreachable');
      }
    } catch (e) {
      if (pingBadge) pingBadge.textContent = 'Error';
    } finally {
      pingBtn.disabled = false;
    }
  });
}

function initLiveBotSelfCheck() {
  const tabSel = $('auditSelfCheckTab');
  const runBtn = $('auditRunSelfCheckBtn');
  const outEl = $('auditSelfCheckOutput');
  if (!tabSel || !runBtn || !outEl) return;

  const populate = async () => {
    if (!api?.tabs?.query) return;
    try {
      const tabs = await api.tabs.query({});
      const webTabs = (tabs || []).filter(t => t && t.id && /^https?:/i.test(t.url || ''));
      tabSel.replaceChildren();
      if (!webTabs.length) {
        tabSel.appendChild(new Option('Open any website tab first...', ''));
        return;
      }
      webTabs.forEach(t => {
        let h = t.url;
        try { h = new URL(t.url).hostname; } catch {}
        tabSel.appendChild(new Option(`${h} — ${(t.title || t.url).slice(0, 36)}`, String(t.id)));
      });
    } catch {}
  };
  populate();

  runBtn.addEventListener('click', async () => {
    await populate();
    const tabId = Number(tabSel.value);
    if (!tabId) {
      outEl.hidden = false;
      outEl.textContent = 'Open an HTTP/HTTPS website tab first, then run Live Tab Self-Check.';
      return;
    }
    runBtn.disabled = true;
    try {
      const resp = await api.runtime.sendMessage({ type: 'run-stealth-self-check', tabId });
      outEl.hidden = false;
      if (!resp || !resp.success || !resp.result) {
        outEl.textContent = (resp && resp.error) || 'Self-check unavailable on this tab.';
        return;
      }
      const r = resp.result;
      const checks = [
        `webdriver=${r.webdriver === false ? 'false (PASS)' : String(r.webdriver)}`,
        `cdc_markers=${r.cdcKeys.length === 0 ? '0 (PASS)' : r.cdcKeys.join(',')}`,
        `toString=${r.toStringNative ? 'native (PASS)' : 'WARN'}`,
        `hw=${r.cores}c/${r.memory}GB`,
        `webgl=${r.glRenderer || 'n/a'}`,
        `webgpu=${r.gpuDesc || 'n/a'}`,
        `storageBucket=${r.storageQuota ? Math.round(r.storageQuota / 1073741824) + ' GiB' : 'n/a'}`,
        `mediaPointer=${r.pointerCoarse ? 'coarse/mobile' : 'fine/desktop'}`,
        `tz=${r.timezone} (${r.locale})`
      ];
      outEl.textContent = checks.join('  |  ');
    } catch (e) {
      outEl.hidden = false;
      outEl.textContent = e.message || 'Self-check failed.';
    } finally {
      runBtn.disabled = false;
    }
  });
}

function initTabPersonasPanel() {
  const tabSel = $('tabPersonaTabSelect');
  const profSel = $('tabPersonaProfileSelect');
  const applyBtn = $('applyTabPersonaBtn');
  const refreshBtn = $('refreshTabsBtn');
  const tbody = $('tabPersonasBody');
  if (!tbody) return;

  const populateControls = async () => {
    if (tabSel && api?.tabs?.query) {
      const tabs = await api.tabs.query({});
      const webTabs = (tabs || []).filter(t => t && t.id && /^https?:/i.test(t.url || ''));
      tabSel.replaceChildren();
      if (!webTabs.length) tabSel.appendChild(new Option('No website tabs open', ''));
      else webTabs.forEach(t => {
        let h = t.url;
        try { h = new URL(t.url).hostname; } catch {}
        tabSel.appendChild(new Option(`${h} — ${(t.title || t.url).slice(0, 32)}`, String(t.id)));
      });
    }
    if (profSel && profSel.options.length === 0) {
      const catalog = window.profiles || window.profilesStructured || {};
      Object.entries(catalog).forEach(([cat, catObj]) => {
        Object.entries((catObj && catObj.platforms) || {}).forEach(([platKey, platObj]) => {
          (platObj.variants || []).forEach(v => {
            const opt = new Option(`${cat} · ${platObj.name || platKey} · ${v.name}`, JSON.stringify({ cat, name: v.name, ua: v.ua }));
            profSel.appendChild(opt);
          });
        });
      });
    }
  };

  const renderPersonas = async () => {
    try {
      const res = await api.runtime.sendMessage({ type: 'get-tab-personas' });
      const items = (res && res.items) || [];
      tbody.replaceChildren();
      if (!items.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 4;
        td.style.color = 'var(--text-tertiary)';
        td.textContent = 'No isolated tab personas active. Assign one above or use "Isolate This Tab (Persona)" in the popup.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }
      items.forEach(item => {
        const tr = document.createElement('tr');
        const tdTab = document.createElement('td');
        tdTab.textContent = item.url || item.title;
        const tdPersona = document.createElement('td');
        tdPersona.textContent = (item.persona && item.persona.label) || 'Custom';
        const tdHw = document.createElement('td');
        const b = item.persona && item.persona.identityBundle;
        tdHw.textContent = b ? `${b.cores || '?'}c / ${b.memory || '?'} GB / ${(b.screen && b.screen.width) || '?'}px` : 'UA only';
        const tdAct = document.createElement('td');
        const clearBtn = document.createElement('button');
        clearBtn.className = 'btn btn-small btn-danger-outline';
        clearBtn.textContent = 'Remove';
        clearBtn.addEventListener('click', async () => {
          await api.runtime.sendMessage({ type: 'set-tab-persona', data: { tabId: item.tabId, persona: null, reload: true } });
          renderPersonas();
        });
        tdAct.appendChild(clearBtn);
        tr.append(tdTab, tdPersona, tdHw, tdAct);
        tbody.appendChild(tr);
      });
    } catch {}
  };

  populateControls();
  renderPersonas();
  refreshBtn?.addEventListener('click', () => { populateControls(); renderPersonas(); });
  applyBtn?.addEventListener('click', async () => {
    const tabId = Number(tabSel && tabSel.value);
    if (!tabId || !profSel || !profSel.value) return;
    let chosen;
    try { chosen = JSON.parse(profSel.value); } catch { return; }
    const bundle = buildBundle(chosen.ua, chosen.cat || 'desktop');
    await api.runtime.sendMessage({
      type: 'set-tab-persona',
      data: {
        tabId,
        reload: true,
        persona: {
          ua: chosen.ua,
          category: chosen.cat || 'desktop',
          label: chosen.name,
          identityBundle: bundle,
          cores: bundle ? bundle.cores : null,
          memory: bundle ? bundle.memory : null,
          touchPoints: bundle ? bundle.touchPoints : 0
        }
      }
    });
    renderPersonas();
  });
}

function startEnhancements() {
  initUndoToast();
  initAnalyticsDrilldown();
  initAdblockDiagnostics();
  initProxyExtras();
  initLiveBotSelfCheck();
  initTabPersonasPanel();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startEnhancements);
else startEnhancements();
