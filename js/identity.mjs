// Profile facts for the popup, network rules, and page spoof. Opt-in: nothing here runs until a profile is matched.

import './current-profiles.js';

export const BUNDLED_VERSIONS = globalThis.MorphCurrent.versions;

function major(version) {
  const value = Number(String(version || '').split('.')[0]);
  return Number.isFinite(value) ? value : 0;
}

function bumpToken(ua, token, version) {
  const pattern = new RegExp(`${token}/(\\d+(?:\\.\\d+)*)`, 'i');
  const found = ua.match(pattern);
  if (!found || major(found[1]) >= major(version)) return ua;
  return ua.replace(pattern, `${token}/${version}`);
}

export function refreshUserAgent(ua) {
  let next = String(ua || '');
  if (!next) return next;
  next = bumpToken(next, 'CriOS', BUNDLED_VERSIONS.crios);
  const chromeVersion = /EdgA\//.test(next) ? BUNDLED_VERSIONS.edga
    : /Edg\//.test(next) ? BUNDLED_VERSIONS.edg
    : /Android/.test(next) ? BUNDLED_VERSIONS.android
    : /CrOS/.test(next) ? BUNDLED_VERSIONS.chromeos
    : /Linux/.test(next) ? BUNDLED_VERSIONS.linux : BUNDLED_VERSIONS.chrome;
  next = bumpToken(next, 'Chrome', chromeVersion);
  next = bumpToken(next, 'FxiOS', BUNDLED_VERSIONS.fxios);
  next = bumpToken(next, 'Firefox', BUNDLED_VERSIONS.firefox);
  next = bumpToken(next, 'EdgiOS', BUNDLED_VERSIONS.edgios);
  next = bumpToken(next, 'EdgA', BUNDLED_VERSIONS.edga);
  next = bumpToken(next, 'Edg', BUNDLED_VERSIONS.edg);
  if (/Safari/i.test(next) && !/Chrome|Chromium|CriOS|Edg/i.test(next)) {
    const found = next.match(/Version\/(\d+(?:\.\d+)*)/);
    if (found && major(found[1]) < major(BUNDLED_VERSIONS.safari)) {
      next = next.replace(/Version\/\d+(?:\.\d+)*/, `Version/${BUNDLED_VERSIONS.safari}`);
    }
  }
  return next;
}

export function badgeFor(ua, category) {
  const value = String(ua || '');
  if (/iPhone|iPad|iPod/i.test(value)) return 'iOS';
  if (/Android/i.test(value)) return 'And';
  if (category === 'gaming' || /PlayStation|Xbox|Nintendo/i.test(value)) return 'Game';
  if (category === 'tablet' || /Tablet/i.test(value)) return 'Tab';
  if (/Macintosh|Mac OS X/i.test(value)) return 'Mac';
  if (/Linux|X11|CrOS/i.test(value)) return 'Lin';
  if (/Windows/i.test(value)) return 'Win';
  return 'UA';
}

export const WEBGPU_TIERS = {
  desktopHigh: { maxBufferSize: 4294967296, maxStorageBufferBindingSize: 2147483644, maxTextureDimension2D: 16384, maxComputeInvocationsPerWorkgroup: 1024 },
  desktopIntegrated: { maxBufferSize: 2147483648, maxStorageBufferBindingSize: 1073741820, maxTextureDimension2D: 16384, maxComputeInvocationsPerWorkgroup: 256 },
  mobile: { maxBufferSize: 536870912, maxStorageBufferBindingSize: 268435456, maxTextureDimension2D: 8192, maxComputeInvocationsPerWorkgroup: 256 }
};

export const WEBGL_PRESETS = {
  'apple-m5': {
    label: 'Apple M5 GPU (Metal)',
    vendor: 'Apple Inc.',
    renderer: 'Apple M5 GPU',
    webgpu: { vendor: 'apple', architecture: 'metal', device: '', description: 'Apple M5 GPU', limits: WEBGPU_TIERS.desktopIntegrated }
  },
  'nvidia-rtx5090': {
    label: 'NVIDIA GeForce RTX 5090 (D3D11)',
    vendor: 'Google Inc. (NVIDIA)',
    renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 5090 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    webgpu: { vendor: 'nvidia', architecture: 'blackwell', device: '', description: 'NVIDIA GeForce RTX 5090', limits: WEBGPU_TIERS.desktopHigh }
  },
  'amd-rx8900': {
    label: 'AMD Radeon RX 8900 XTX (D3D11)',
    vendor: 'Google Inc. (AMD)',
    renderer: 'ANGLE (AMD, AMD Radeon RX 8900 XTX Direct3D11 vs_5_0 ps_5_0, D3D11)',
    webgpu: { vendor: 'amd', architecture: 'rdna4', device: '', description: 'AMD Radeon RX 8900 XTX', limits: WEBGPU_TIERS.desktopHigh }
  },
  'intel-arc': {
    label: 'Intel Arc Graphics (D3D11)',
    vendor: 'Google Inc. (Intel)',
    renderer: 'ANGLE (Intel, Intel(R) Arc(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)',
    webgpu: { vendor: 'intel', architecture: 'xe2', device: '', description: 'Intel(R) Arc(TM) Graphics', limits: WEBGPU_TIERS.desktopIntegrated }
  },
  'qualcomm-adreno': {
    label: 'Qualcomm Adreno 830 (Mobile)',
    vendor: 'Qualcomm',
    renderer: 'Adreno (TM) 830',
    webgpu: { vendor: 'qualcomm', architecture: 'adreno', device: '', description: 'Adreno (TM) 830', limits: WEBGPU_TIERS.mobile }
  },
  'mesa-intel': {
    label: 'Intel Iris Xe (Mesa / Linux)',
    vendor: 'Intel',
    renderer: 'Mesa Intel(R) Iris(R) Xe Graphics (ADL GT2)',
    webgpu: { vendor: 'intel', architecture: 'xe', device: '', description: 'Mesa Intel(R) Iris(R) Xe Graphics', limits: WEBGPU_TIERS.desktopIntegrated }
  }
};

export const SCREEN_PRESETS = {
  '1920x1080': { width: 1920, height: 1080, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 1 },
  '2560x1440': { width: 2560, height: 1440, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 1 },
  '3840x2160': { width: 3840, height: 2160, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 2 },
  '1440x900': { width: 1440, height: 900, colorDepth: 30, pixelDepth: 30, devicePixelRatio: 2 },
  '1280x720': { width: 1280, height: 720, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 1 },
  '393x852': { width: 393, height: 852, colorDepth: 30, pixelDepth: 30, devicePixelRatio: 3 },
  '1024x1366': { width: 1024, height: 1366, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 2 }
};

export function screenFor(ua, category, preset = 'auto') {
  if (preset && preset !== 'auto' && SCREEN_PRESETS[preset]) {
    return { ...SCREEN_PRESETS[preset] };
  }
  const value = String(ua || '');
  if (value.includes('Surface Duo')) return { width: 540, height: 720, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 2.5 };
  const tablet = /iPad|Tablet/i.test(value) || category === 'tablet';
  const mobile = /iPhone|Mobile|Android/i.test(value) && !tablet;
  if (mobile) return { width: 393, height: 852, colorDepth: 30, pixelDepth: 30, devicePixelRatio: 3 };
  if (tablet) return { width: 1024, height: 1366, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 2 };
  if (/Macintosh|Mac OS X/i.test(value)) return { width: 1440, height: 900, colorDepth: 30, pixelDepth: 30, devicePixelRatio: 2 };
  return { width: 1920, height: 1080, colorDepth: 24, pixelDepth: 24, devicePixelRatio: 1 };
}

export function webglFor(ua, preset = 'auto') {
  if (preset && preset !== 'auto' && WEBGL_PRESETS[preset]) {
    const chosen = WEBGL_PRESETS[preset];
    return { vendor: chosen.vendor, renderer: chosen.renderer };
  }
  const value = String(ua || '');
  if (/iPhone|iPad|Macintosh|Mac OS X/i.test(value)) return { vendor: 'Apple Inc.', renderer: 'Apple M5 GPU' };
  if (/Android/i.test(value)) return { vendor: 'Qualcomm', renderer: 'Adreno (TM) 830' };
  if (/Linux|X11/i.test(value) && !/Windows/i.test(value)) return { vendor: 'Intel', renderer: 'Mesa Intel(R) Iris(R) Xe Graphics (ADL GT2)' };
  return { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 5090 Direct3D11 vs_5_0 ps_5_0, D3D11)' };
}

export function webgpuFor(ua, preset = 'auto') {
  if (preset && preset !== 'auto' && WEBGL_PRESETS[preset]) {
    const entry = WEBGL_PRESETS[preset].webgpu;
    return { ...entry, limits: entry.limits ? { ...entry.limits } : { ...WEBGPU_TIERS.desktopIntegrated } };
  }
  const gl = webglFor(ua);
  if (/Apple/i.test(gl.vendor)) return { vendor: 'apple', architecture: 'metal', device: '', description: gl.renderer, limits: { ...WEBGPU_TIERS.desktopIntegrated } };
  if (/Qualcomm/i.test(gl.vendor)) return { vendor: 'qualcomm', architecture: 'adreno', device: '', description: gl.renderer, limits: { ...WEBGPU_TIERS.mobile } };
  if (/AMD/i.test(gl.vendor)) return { vendor: 'amd', architecture: 'rdna4', device: '', description: gl.renderer, limits: { ...WEBGPU_TIERS.desktopHigh } };
  if (/Intel/i.test(gl.vendor)) return { vendor: 'intel', architecture: 'xe', device: '', description: gl.renderer, limits: { ...WEBGPU_TIERS.desktopIntegrated } };
  return { vendor: 'nvidia', architecture: 'blackwell', device: '', description: gl.renderer, limits: { ...WEBGPU_TIERS.desktopHigh } };
}

export function osPlatformFor(ua) {
  const v = String(ua || '');
  if (/iPhone/i.test(v)) return 'iPhone';
  if (/iPad/i.test(v)) return 'iPad';
  if (/Android/i.test(v)) return 'Linux armv8l';
  if (/Macintosh|Mac OS X/i.test(v)) return 'MacIntel';
  if (/Windows/i.test(v)) return 'Win32';
  if (/CrOS/i.test(v)) return 'Linux x86_64';
  if (/Linux|X11/i.test(v)) return 'Linux x86_64';
  return 'Win32';
}

export function keyboardLayoutFor(ua, primaryLang = 'en-US') {
  const lang = String(primaryLang || 'en-US').toLowerCase();
  const base = [['KeyA', 'a'], ['KeyB', 'b'], ['KeyQ', 'q'], ['KeyW', 'w'], ['KeyY', 'y'], ['KeyZ', 'z'], ['Space', ' '], ['Enter', '\n']];
  if (lang.startsWith('fr')) return [['KeyA', 'q'], ['KeyB', 'b'], ['KeyQ', 'a'], ['KeyW', 'z'], ['KeyY', 'y'], ['KeyZ', 'w'], ['Space', ' '], ['Enter', '\n']];
  if (lang.startsWith('de')) return [['KeyA', 'a'], ['KeyB', 'b'], ['KeyQ', 'q'], ['KeyW', 'w'], ['KeyY', 'z'], ['KeyZ', 'y'], ['Space', ' '], ['Enter', '\n']];
  if (/iPhone|Android/i.test(String(ua || ''))) return [['KeyA', 'a'], ['KeyB', 'b'], ['Space', ' '], ['Enter', '\n']];
  return base;
}

export function storageQuotaFor(ua, category = 'desktop') {
  const tablet = category === 'tablet' || /iPad|Tablet/i.test(String(ua || ''));
  const mobile = !tablet && (category === 'mobile' || /iPhone|Android.*Mobile|Mobile/i.test(String(ua || '')));
  if (mobile) return 8589934592; // 8 GiB bucket
  if (tablet) return 34359738368; // 32 GiB bucket
  if (category === 'gaming') return 68719476736; // 64 GiB bucket
  return 137438953472; // 128 GiB bucket
}

export function hardwareFor(ua) {
  const value = String(ua || '');
  if (/iPhone|iPad/i.test(value)) return { cores: 6, memory: 8 };
  if (/Android/i.test(value)) return { cores: 8, memory: 8 };
  if (/PlayStation|Xbox/i.test(value)) return { cores: 8, memory: 16 };
  if (/Macintosh|Mac OS X/i.test(value)) return { cores: 10, memory: 16 };
  return { cores: 8, memory: 16 };
}

export function archFor(ua, customArch = 'auto') {
  if (customArch && customArch !== 'auto') return customArch;
  const value = String(ua || '');
  if (/iPhone|iPad|Android|ARM64|arm|aarch64|Macintosh|Mac OS X/i.test(value)) return 'arm';
  return 'x86';
}

export function buildBundle(ua, category = 'desktop', overrides = {}) {
  const value = String(ua || '').trim();
  if (!value) return null;
  const screenObj = (overrides.screen && typeof overrides.screen === 'object' && overrides.screen.width)
    ? { ...overrides.screen }
    : screenFor(value, category, overrides.screenPreset || 'auto');
  const hardware = hardwareFor(value);
  const tablet = category === 'tablet' || /iPad|Tablet/i.test(value);
  const mobile = tablet || (/iPhone|Android|Mobile/i.test(value));
  const languages = Array.isArray(overrides.languages) && overrides.languages.length ? overrides.languages : ['en-US', 'en'];
  const customCores = overrides.cores && overrides.cores !== 'auto' ? Number(overrides.cores) : null;
  const customMem = overrides.memory && overrides.memory !== 'auto' ? Number(overrides.memory) : null;
  const cores = Number.isFinite(customCores) && customCores > 0 ? customCores : hardware.cores;
  const memory = Number.isFinite(customMem) && customMem > 0 ? customMem : hardware.memory;
  const webglPreset = overrides.webglPreset || 'auto';
  const glObj = (overrides.webgl && typeof overrides.webgl === 'object' && overrides.webgl.renderer)
    ? { vendor: overrides.webgl.vendor, renderer: overrides.webgl.renderer }
    : webglFor(value, webglPreset);
  const gpuObj = (overrides.webgl && overrides.webgl.webgpu)
    ? { ...overrides.webgl.webgpu }
    : (overrides.webgpu ? { ...overrides.webgpu } : webgpuFor(value, webglPreset));
  return {
    ua: value,
    category: category || 'desktop',
    screen: screenObj,
    webgl: glObj,
    webgpu: gpuObj,
    cores,
    memory,
    arch: archFor(value, overrides.arch || 'auto'),
    platform: osPlatformFor(value),
    pointerCoarse: mobile,
    touchPoints: mobile ? 5 : 0,
    languages,
    acceptLanguage: typeof overrides.acceptLanguage === 'string' ? overrides.acceptLanguage : 'en-US,en;q=0.9',
    voices: [{ name: 'Samantha', lang: 'en-US', default: true }, { name: 'Alex', lang: 'en-US', default: false }],
    keyboard: keyboardLayoutFor(value, languages[0]),
    storageQuotaBytes: storageQuotaFor(value, category),
    peripherals: mobile ? 'none' : 'native',
    coverWorkers: true,
    badge: badgeFor(value, category)
  };
}

export function contradictions(ua, settings = {}) {
  const notes = [];
  const value = String(ua || '');
  const phone = /iPhone|Android/i.test(value) && !/iPad|Tablet/i.test(value);
  const desktop = /Windows|Macintosh|Mac OS X|Linux|X11/i.test(value) && !phone;
  const screen = settings.screen;
  if (phone && screen && screen.width >= 1200) notes.push('Phone user agent with a desktop-sized screen.');
  if (desktop && settings.touchEnabled && Number(settings.touchPoints) > 0) notes.push('Desktop user agent with touch points turned on.');
  if (phone && settings.touchEnabled === false) notes.push('Phone user agent is not reporting touch.');
  if (settings.languages && settings.languages[0] && settings.timezone && /Tokyo|Japan/.test(settings.timezone) && !String(settings.languages[0]).startsWith('ja')) {
    notes.push('Japan location with a non-Japanese language.');
  }
  if (!settings.matched) notes.push('Match profile to apply screen, GPU, language, and worker values.');
  return notes;
}

export function workerPrelude(bundle) {
  const payload = JSON.stringify({
    ua: bundle && bundle.ua || '',
    platform: bundle && bundle.platform || osPlatformFor(bundle && bundle.ua || ''),
    cores: bundle && bundle.cores || 0,
    memory: bundle && bundle.memory || 0,
    languages: bundle && bundle.languages || []
  });
  return `try{const s=${payload};const proto=self.WorkerNavigator&&WorkerNavigator.prototype;if(proto){if(s.ua){Object.defineProperty(proto,'userAgent',{get:function(){return s.ua;},configurable:true});Object.defineProperty(proto,'appVersion',{get:function(){return String(s.ua).replace(/^Mozilla\\//,'');},configurable:true});}if(s.platform)Object.defineProperty(proto,'platform',{get:function(){return s.platform;},configurable:true});if(s.languages&&s.languages.length){Object.defineProperty(proto,'language',{get:function(){return s.languages[0];},configurable:true});Object.defineProperty(proto,'languages',{get:function(){return s.languages.slice();},configurable:true});}if(s.cores)Object.defineProperty(proto,'hardwareConcurrency',{get:function(){return s.cores;},configurable:true});if(s.memory)Object.defineProperty(proto,'deviceMemory',{get:function(){return s.memory;},configurable:true});}}catch(e){}\n`;
}

export function cosmeticRule(domain, selector) {
  let host = String(domain || '').trim().toLowerCase().replace(/^\*\./, '');
  try { if (host.includes('://')) host = new URL(host).hostname; } catch { return null; }
  host = host.replace(/\/.*$/, '');
  if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(host)) return null;
  const sel = String(selector || '').trim();
  if (sel.length < 2 || sel.length > 200 || /[{}<>\\\n]|url\s*\(|expression\s*\(|@import/i.test(sel)) return null;
  return { domain: host, selector: sel };
}

const api = { BUNDLED_VERSIONS, WEBGPU_TIERS, WEBGL_PRESETS, SCREEN_PRESETS, refreshUserAgent, badgeFor, screenFor, webglFor, webgpuFor, hardwareFor, archFor, osPlatformFor, keyboardLayoutFor, storageQuotaFor, buildBundle, contradictions, workerPrelude, cosmeticRule };
globalThis.MorphIdentity = api;
