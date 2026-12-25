// Enhanced Device/Browser Profiles for UA Spoofing (2026 Edition)
// Organized by categories with platform subcategories
if (typeof module !== 'undefined' && module.exports) require('./current-profiles.js');
const { versions, uas, major } = globalThis.MorphCurrent;

// Browser types with their typical patterns
const browserTypes = {
  all: {
    name: 'All Browsers',
    icon: 'all',
    pattern: '',
    patterns: [],
    platforms: ['all']
  },
  chrome: {
    name: 'Google Chrome',
    icon: 'chrome',
    pattern: 'Chrome',
    patterns: ['Chrome', 'CriOS'],
    platforms: ['all']
  },
  firefox: {
    name: 'Mozilla Firefox', 
    icon: 'firefox',
    pattern: 'Firefox',
    patterns: ['Firefox', 'FxiOS'],
    platforms: ['all']
  },
  safari: {
    name: 'Safari',
    icon: 'safari', 
    pattern: 'Safari',
    patterns: ['Safari'],
    platforms: ['ios', 'ipad', 'macos']
  },
  edge: {
    name: 'Microsoft Edge',
    icon: 'edge',
    pattern: 'Edg',
    patterns: ['Edg', 'EdgiOS', 'EdgA'],
    platforms: ['all']
  }
};

// List current releases first. The popup restores saved choices by UA before index.
const profiles = {
  mobile: {
    name: 'Mobile Devices',
    icon: 'mobile',
    platforms: {
      ios: {
        name: 'iOS Devices',
        variants: [
          // Safari identifies the OS, not the individual iPhone model.
          {
            name: `iPhone 18 Pro Max (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 18 Pro (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone Duo (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone Air (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 17 (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          { name: `iPhone 18 Pro Max (Chrome ${major(versions.crios)})`, ua: uas.iosChrome, touchPoints: 5 },
          { name: `iPhone 18 Pro Max (Firefox ${major(versions.fxios)})`, ua: uas.iosFirefox, touchPoints: 5 },
          { name: `iPhone 18 Pro Max (Edge ${major(versions.edgios)})`, ua: uas.iosEdge, touchPoints: 5 },
          { name: `iPhone 18 Pro (Chrome ${major(versions.crios)})`, ua: uas.iosChrome, touchPoints: 5 },
          { name: `iPhone 18 Pro (Firefox ${major(versions.fxios)})`, ua: uas.iosFirefox, touchPoints: 5 },
          { name: `iPhone 18 Pro (Edge ${major(versions.edgios)})`, ua: uas.iosEdge, touchPoints: 5 },
          { name: `iPhone Duo (Chrome ${major(versions.crios)})`, ua: uas.iosChrome, touchPoints: 5 },
          { name: `iPhone Duo (Firefox ${major(versions.fxios)})`, ua: uas.iosFirefox, touchPoints: 5 },
          { name: `iPhone Duo (Edge ${major(versions.edgios)})`, ua: uas.iosEdge, touchPoints: 5 },
          { name: `iPhone 17 Pro Max (Chrome ${major(versions.crios)})`, ua: uas.iosChrome, touchPoints: 5 },
          { name: `iPhone 17 Pro Max (Firefox ${major(versions.fxios)})`, ua: uas.iosFirefox, touchPoints: 5 },
          { name: `iPhone 17 Pro Max (Edge ${major(versions.edgios)})`, ua: uas.iosEdge, touchPoints: 5 },
          { name: `iPhone 17 Pro (Chrome ${major(versions.crios)})`, ua: uas.iosChrome, touchPoints: 5 },
          { name: `iPhone 17 Pro (Firefox ${major(versions.fxios)})`, ua: uas.iosFirefox, touchPoints: 5 },
          { name: `iPhone 17 Pro (Edge ${major(versions.edgios)})`, ua: uas.iosEdge, touchPoints: 5 },
          // Earlier browser releases
          // iPhone 18 Chrome Profiles
          {
            name: 'iPhone 18 Pro Max (Chrome 158)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'iPhone 18 Pro (Chrome 158)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          // iPhone 18 Firefox Profiles
          {
            name: 'iPhone 18 Pro Max (Firefox 144)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/144.0 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'iPhone 18 Pro (Firefox 144)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/144.0 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          // iPhone 18 Edge Profiles
          {
            name: 'iPhone 18 Pro Max (Edge 146)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/146.0.3250.70 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'iPhone 18 Pro (Edge 146)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/146.0.3250.70 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          // iPhone 17 Series
          {
            name: `iPhone 17 Pro Max (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 17 Pro (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 17e (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: 'iPhone 17 Pro Max (Chrome 158)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'iPhone 17 Pro (Chrome 158)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'iPhone 17 Pro Max (Firefox 142)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/142.0 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          // iPhone 16 Series
          {
            name: `iPhone 16 Pro Max (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 16 Pro (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 16 (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          // iPhone 15 & SE Series
          {
            name: `iPhone 15 Pro Max (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: `iPhone 16e (iOS ${versions.appleOS})`,
            ua: uas.iosSafari,
            touchPoints: 5
          },
          {
            name: 'Safari 16.6 (iOS 16.6)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          },
          {
            name: 'Safari 14.1 (iOS 14.5)',
            ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1 Mobile/15E148 Safari/604.1',
            touchPoints: 5
          }
        ]
      },
      android: {
        name: 'Android Devices',
        variants: [
          { name: `Chrome ${major(versions.android)} (Android)`, ua: uas.androidChrome, touchPoints: 10 },
          { name: `Firefox ${major(versions.firefox)} (Android)`, ua: uas.androidFirefox, touchPoints: 10 },
          { name: `Edge ${major(versions.edga)} (Android)`, ua: uas.androidEdge, touchPoints: 10 },
          // Verified 2026 releases; explicit device/OS testing templates.
          {
            name: 'Google Pixel 11 Pro XL (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 11 Pro XL) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 11 Pro (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 11 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 11 (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 11 Pro Fold (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 11 Pro Fold) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Z Fold8 Ultra (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; SM-F976U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Z Fold8 (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; SM-F971U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          // Microsoft Surface Duo Series (Dual-Screen Foldables)
          {
            name: 'Surface Duo 3 (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; Surface Duo 3) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edga)}.0.0.0 Mobile Safari/537.36 EdgA/${major(versions.edga)}.0.0.0`,
            touchPoints: 10
          },
          {
            name: 'Surface Duo 2 (Android 15)',
            ua: `Mozilla/5.0 (Linux; Android 15; Surface Duo 2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edga)}.0.0.0 Mobile Safari/537.36 EdgA/${major(versions.edga)}.0.0.0`,
            touchPoints: 10
          },
          {
            name: 'Surface Duo (Android 14)',
            ua: `Mozilla/5.0 (Linux; Android 14; Surface Duo) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edga)}.0.0.0 Mobile Safari/537.36 EdgA/${major(versions.edga)}.0.0.0`,
            touchPoints: 10
          },
          // Latest Foldable Devices (2026)
          {
            name: 'Google Pixel 10 Pro Fold (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 10 Pro Fold) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Z Fold 7 (One UI 8.1)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-F968B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Z Flip 7 (One UI 8.1)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-F758B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'OnePlus Open 2 (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; CPH2699) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          // Latest 2026 Samsung Flagships
          {
            name: 'Samsung Galaxy S26 Ultra (One UI 8.1)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-S948B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy S26 Plus (One UI 8.1)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-S946B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy S26 (One UI 8.1)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-S941B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy S25 Ultra (One UI 7.1)',
            ua: `Mozilla/5.0 (Linux; Android 15; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy S24 Ultra',
            ua: `Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          // Earlier Pixel models with Android 17 support
          {
            name: 'Google Pixel 10 Pro XL (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 10 Pro XL) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 10 Pro (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 10 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 10 (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 5
          },
          {
            name: 'Google Pixel 9 Pro XL (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 9 Pro XL) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel 9 (Android 17)',
            ua: `Mozilla/5.0 (Linux; Android 17; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 5
          },
          // Latest OnePlus Devices (2026)
          {
            name: 'OnePlus 14 Pro (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; CPH2781) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'OnePlus 14 (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; CPH2751) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'OnePlus 13 (Android 15)',
            ua: `Mozilla/5.0 (Linux; Android 15; CPH2649) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          // Latest Xiaomi Devices (2026)
          {
            name: 'Xiaomi 16 Ultra (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; 2602CPX5DG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Xiaomi 16 Pro (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; 2601CPX3DG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Xiaomi 15 Ultra (Android 15)',
            ua: `Mozilla/5.0 (Linux; Android 15; 2405CPH4DH) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          // Nothing Phone
          {
            name: 'Nothing Phone (3) (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; A069) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Nothing Phone (2a) (Android 15)',
            ua: `Mozilla/5.0 (Linux; Android 15; A142) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Mobile Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Chrome 158 (Android)',
            ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
            touchPoints: 10
          },
          {
            name: 'Chrome 120 (Android)',
            ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
            touchPoints: 10
          },
          {
            name: 'Chrome 96 (Android 11, Pixel 5)',
            ua: 'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.45 Mobile Safari/537.36',
            touchPoints: 10
          }
        ]
      }
    }
  },
  tablet: {
    name: 'Tablet Devices',
    icon: 'tablet',
    platforms: {
      ios: {
        name: 'iPadOS Devices',
        variants: [
          // iPad models
          {
            name: `iPad Pro 13" M5 (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad Pro 11" M5 (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad Air 13" M4 (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad Air 11" M4 (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad mini (A20 Pro) (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad Pro 13" M4 (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          {
            name: `iPad 10th Gen (iPadOS ${versions.appleOS})`,
            ua: uas.ipadSafari,
            touchPoints: 10
          },
          { name: `iPad Pro (Chrome ${major(versions.crios)})`, ua: uas.ipadChrome, touchPoints: 10 },
          { name: `iPad Pro (Firefox ${major(versions.fxios)})`, ua: uas.ipadFirefox, touchPoints: 10 },
          { name: `iPad Pro (Edge ${major(versions.edgios)})`, ua: uas.ipadEdge, touchPoints: 10 },
          {
            name: 'Safari 16.6 (iPadOS 16.6)',
            ua: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
            touchPoints: 10
          }
        ]
      },
      android: {
        name: 'Android Tablets',
        variants: [
          { name: `Chrome ${major(versions.android)} (Android tablet)`, ua: uas.tabletChrome, touchPoints: 10 },
          { name: `Firefox ${major(versions.firefox)} (Android tablet)`, ua: uas.tabletFirefox, touchPoints: 10 },
          { name: `Edge ${major(versions.edga)} (Android tablet)`, ua: uas.tabletEdge, touchPoints: 10 },
          // Latest Samsung Galaxy Tab Models (2026)
          {
            name: 'Samsung Galaxy Tab S11 Ultra (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-X936B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Tab S11 Plus (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; SM-X836B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Samsung Galaxy Tab S10 Ultra (Android 15)',
            ua: `Mozilla/5.0 (Linux; Android 15; SM-X926B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Google Pixel Tablet 2 (Android 16)',
            ua: `Mozilla/5.0 (Linux; Android 16; Pixel Tablet 2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Lenovo Tab P12 Pro',
            ua: `Mozilla/5.0 (Linux; Android 15; TB-Q706F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.android)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Chrome 158 (Android tablet)',
            ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 10
          },
          {
            name: 'Chrome 96 (Android 11, Galaxy Tab S7)',
            ua: 'Mozilla/5.0 (Linux; Android 11; SM-T870) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.45 Safari/537.36',
            touchPoints: 10
          }
        ]
      },
      windows: {
        name: 'Windows Tablets',
        variants: [
          { name: `Chrome ${major(versions.chrome)} (Windows tablet)`, ua: uas.winChrome, touchPoints: 10 },
          { name: `Edge ${major(versions.edg)} (Windows tablet)`, ua: uas.winEdge, touchPoints: 10 },
          { name: `Firefox ${major(versions.firefox)} (Windows tablet)`, ua: uas.winFirefox, touchPoints: 10 },
          // Surface Pro templates
          {
            name: 'Microsoft Surface Pro 12 (Windows 11 26H2, ARM64)',
            ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64; ARM64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edg)}.0.0.0 Safari/537.36 Edg/${major(versions.edg)}.0.0.0`,
            touchPoints: 10
          },
          {
            name: 'Microsoft Surface Pro 11 Copilot+ (Windows 11, ARM64)',
            ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64; ARM64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edg)}.0.0.0 Safari/537.36 Edg/${major(versions.edg)}.0.0.0`,
            touchPoints: 10
          },
          {
            name: 'Microsoft Surface Pro 10',
            ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64; ARM64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.edg)}.0.0.0 Safari/537.36 Edg/${major(versions.edg)}.0.0.0`,
            touchPoints: 10
          },
          {
            name: 'Edge 109 (Windows 10 tablet)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Touch) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36 Edg/109.0.1518.78',
            touchPoints: 10
          }
        ]
      }
    }
  },
  desktop: {
    name: 'Desktop & Laptop',
    icon: 'desktop',
    platforms: {
      windows: {
        name: 'Windows',
        variants: [
          { name: `Chrome ${major(versions.chrome)} (Windows 10 / 11)`, ua: uas.winChrome, touchPoints: 0 },
          { name: `Edge ${major(versions.edg)} (Windows 10 / 11)`, ua: uas.winEdge, touchPoints: 0 },
          { name: `Firefox ${major(versions.firefox)} (Windows 10 / 11)`, ua: uas.winFirefox, touchPoints: 0 },
          // Latest Chrome versions for Windows (2026)
          {
            name: 'Chrome 146 (Windows 11 26H2)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 145 (Windows 11 24H2)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 143 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 141 (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          // Latest Edge versions for Windows (2026)
          {
            name: 'Edge 146 (Windows 11 26H2)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0',
            touchPoints: 0
          },
          {
            name: 'Edge 145 (Windows 11 24H2)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36 Edg/145.0.0.0',
            touchPoints: 0
          },
          {
            name: 'Edge 143 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
            touchPoints: 0
          },
          // Latest Firefox versions for Windows (2026)
          {
            name: 'Firefox 144 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:144.0) Gecko/20100101 Firefox/144.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 142 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:142.0) Gecko/20100101 Firefox/142.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 140 (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0',
            touchPoints: 0
          },
          // Latest Opera versions for Windows (2026)
          {
            name: 'Opera 118 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 OPR/118.0.0.0',
            touchPoints: 0
          },
          {
            name: 'Opera 117 (Windows 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36 OPR/117.0.0.0',
            touchPoints: 0
          },
          {
            name: 'Chrome 158 (Windows 10 / 11)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 120 (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 109 (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 96 (Windows 7)',
            ua: 'Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Edge 120 (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 128 ESR (Windows 10)',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 115 ESR (Windows 8.1)',
            ua: 'Mozilla/5.0 (Windows NT 6.3; Win64; x64; rv:115.0) Gecko/20100101 Firefox/115.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 115 ESR (Windows 7)',
            ua: 'Mozilla/5.0 (Windows NT 6.1; Win64; x64; rv:115.0) Gecko/20100101 Firefox/115.0',
            touchPoints: 0
          }
        ]
      },
      macos: {
        name: 'macOS',
        variants: [
          { name: `MacBook Pro 14″ M6 · Chrome ${major(versions.chrome)}`, ua: uas.macChrome, touchPoints: 0 },
          { name: `Safari ${versions.safari} (macOS ${versions.appleOS})`, ua: uas.macSafari, touchPoints: 0 },
          { name: `Firefox ${major(versions.firefox)} (macOS)`, ua: uas.macFirefox, touchPoints: 0 },
          { name: `Edge ${major(versions.edg)} (macOS)`, ua: uas.macEdge, touchPoints: 0 },
          {
            name: 'MacBook Pro 16-inch (M5, Chrome 158)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 0,
            cores: 16,
            memory: 64
          },
          {
            name: 'MacBook Pro 14-inch (M5, Chrome 158)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 0,
            cores: 12,
            memory: 32
          },
          {
            name: `MacBook Air 15-inch (M5, Safari ${versions.safari})`,
            ua: uas.macSafari,
            touchPoints: 0,
            cores: 10,
            memory: 16
          },
          {
            name: `MacBook Air 13-inch (M5, Safari ${versions.safari})`,
            ua: uas.macSafari,
            touchPoints: 0,
            cores: 10,
            memory: 16
          },
          {
            name: 'MacBook Pro 14-inch Touch (M5, macOS 27)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 5,
            cores: 12,
            memory: 32
          },
          // Previous Safari releases
          {
            name: 'Safari 27.0 (macOS 27)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15',
            touchPoints: 0
          },
          {
            name: 'Safari 26.4 (macOS Tahoe M4)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 26_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15',
            touchPoints: 0
          },
          {
            name: 'Safari 26.2 (macOS Tahoe)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 26_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Safari/605.1.15',
            touchPoints: 0
          },
          {
            name: 'Safari 18.5 (macOS Sequoia)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
            touchPoints: 0
          },
          // Latest Chrome versions for macOS (2026)
          {
            name: 'Chrome 146 (macOS 27)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 145 (macOS Tahoe)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 26_3) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 143 (macOS Sequoia)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          // Latest Firefox versions for macOS (2026)
          {
            name: 'Firefox 144 (macOS Redwood)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 27.0; rv:144.0) Gecko/20100101 Firefox/144.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 142 (macOS Tahoe)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 26.3; rv:142.0) Gecko/20100101 Firefox/142.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 140 (macOS Sequoia)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15.7; rv:140.0) Gecko/20100101 Firefox/140.0',
            touchPoints: 0
          },
          {
            name: 'Safari 15.6 (macOS Monterey)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Safari/605.1.15',
            touchPoints: 0
          },
          {
            name: 'Chrome 120 (macOS)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Firefox 115 ESR (macOS)',
            ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7; rv:115.0) Gecko/20100101 Firefox/115.0',
            touchPoints: 0
          }
        ]
      },
      linux: {
        name: 'Linux',
        variants: [
          { name: `Chrome ${major(versions.linux)} (Linux)`, ua: uas.linuxChrome, touchPoints: 0 },
          { name: `Firefox ${major(versions.firefox)} (Linux)`, ua: uas.linuxFirefox, touchPoints: 0 },
          { name: `Edge ${major(versions.edg)} (Linux)`, ua: uas.linuxEdge, touchPoints: 0 },
          // Latest Chrome on Linux (2026)
          {
            name: 'Chrome 146 (Ubuntu 26.04 LTS)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 145 (Ubuntu 24.04 LTS)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 143 (Fedora 43)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          // Latest Firefox on Linux (2026)
          {
            name: 'Firefox 144 (Ubuntu 26.04 LTS)',
            ua: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:144.0) Gecko/20100101 Firefox/144.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 144 (Fedora 43)',
            ua: 'Mozilla/5.0 (X11; Fedora; Linux x86_64; rv:144.0) Gecko/20100101 Firefox/144.0',
            touchPoints: 0
          },
          {
            name: 'Firefox 142 (Linux)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:142.0) Gecko/20100101 Firefox/142.0',
            touchPoints: 0
          },
          {
            name: 'Chrome 158 (Linux)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Chrome 120 (Linux)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            touchPoints: 0
          },
          {
            name: 'Firefox 115 ESR (Linux)',
            ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:115.0) Gecko/20100101 Firefox/115.0',
            touchPoints: 0
          }
        ]
      }
    }
  },
  gaming: {
    name: 'Gaming Devices',
    icon: 'gaming',
    platforms: {
      console: {
        name: 'Gaming Consoles',
        variants: [
          // Latest PlayStation consoles (2026)
          {
            name: 'PlayStation 5 Pro (System 10.00)',
            ua: 'Mozilla/5.0 (PlayStation; PlayStation 5/10.00) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15',
            touchPoints: 0
          },
          {
            name: 'PlayStation 5 (System 9.00)',
            ua: 'Mozilla/5.0 (PlayStation; PlayStation 5/9.00) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
            touchPoints: 0
          },
          // Nintendo Switch consoles (2026)
          {
            name: 'Nintendo Switch 2',
            ua: 'Mozilla/5.0 (Nintendo Switch; WebApplet) AppleWebKit/609.4 (KHTML, like Gecko) NF/9.0.0.25.1 NintendoBrowser/7.0.0.25000',
            touchPoints: 10
          },
          {
            name: 'Nintendo Switch',
            ua: 'Mozilla/5.0 (Nintendo Switch; WebApplet) AppleWebKit/609.4 (KHTML, like Gecko) NF/8.0.0.24.1 NintendoBrowser/6.0.0.24000',
            touchPoints: 10
          },
          // Xbox consoles (2026)
          {
            name: 'Xbox Series X',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edge/44.18363.8231',
            touchPoints: 0
          },
          {
            name: 'Xbox Series S',
            ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series S) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edge/44.18363.8231',
            touchPoints: 0
          }
        ]
      },
      handheld: {
        name: 'Gaming Handhelds',
        variants: [
          // Latest Steam Deck models (2026)
          {
            name: 'Steam Deck OLED 2 (SteamOS 4.0)',
            ua: `Mozilla/5.0 (X11; Linux x86_64; Valve Steam Client/Steam Deck [Steam Deck Stable]/default/0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.linux)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          {
            name: 'Steam Deck OLED',
            ua: `Mozilla/5.0 (X11; Linux x86_64; Valve Steam Client/Steam Deck [Steam Deck Stable]/default/0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(versions.linux)}.0.0.0 Safari/537.36`,
            touchPoints: 10
          },
          // ROG Ally series (2026)
          {
            name: 'ROG Ally 2 (Windows 11)',
            ua: uas.winChrome,
            touchPoints: 10
          },
          {
            name: 'ROG Ally X (Windows 11)',
            ua: uas.winChrome,
            touchPoints: 10
          },
          // Lenovo Legion Go & MSI Claw
          {
            name: 'Lenovo Legion Go 2 (Windows 11)',
            ua: uas.winChrome,
            touchPoints: 10
          },
          {
            name: 'MSI Claw 8 AI+ (Windows 11)',
            ua: uas.winChrome,
            touchPoints: 10
          }
        ]
      }
    }
  }
};

// Browser tokens overlap: Edge includes Chrome, and Chrome includes Safari.
// Reduced UA strings can be shared by desktop and touch devices.
function findProfileMatch(ua, preferredCategory = 'desktop', preferredPlatform) {
  if (!ua) return null;
  for (const catKey of new Set([preferredCategory, 'desktop', ...Object.keys(profiles)])) {
    const platforms = profiles[catKey]?.platforms;
    if (!platforms) continue;
    for (const platKey of new Set([preferredPlatform, ...Object.keys(platforms)])) {
      const idx = platforms[platKey]?.variants?.findIndex(v => v.ua === ua);
      if (idx >= 0) return { catKey, platKey, idx };
    }
  }
}

function profileBrowser(ua) {
  if (/Edg(?:A|iOS|e)?\//.test(ua)) return 'edge';
  if (/OPR\//.test(ua)) return 'opera';
  if (/Firefox\/|FxiOS\//.test(ua)) return 'firefox';
  if (/Chrome\/|CriOS\//.test(ua)) return 'chrome';
  if (/Safari\//.test(ua)) return 'safari';
  return 'all';
}

function filterProfilesByBrowser(list, browser) {
  if (!browser || browser === 'all') return list;
  return list.filter(profile => profileBrowser(profile.ua) === browser);
}

// 4.0 Client Hints & Metadata Generator Helpers
function getClientHintsForUA(ua) {
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  let platform = 'Windows';
  let architecture = 'x86';
  let bitness = '64';
  let model = '';
  let brandName = 'Google Chrome';
  let majorVersion = major(versions.chrome);
  let version = majorVersion + '.0.0.0';

  if (ua.includes('Windows')) {
    platform = 'Windows';
  } else if (ua.includes('Macintosh')) {
    platform = 'macOS';
    architecture = 'arm';
  } else if (ua.includes('iPhone') || ua.includes('iPad') || ua.includes('iPod')) {
    platform = 'iOS';
    architecture = 'arm';
    model = ua.includes('iPad') ? 'iPad' : 'iPhone';
  } else if (ua.includes('Android')) {
    platform = 'Android';
    architecture = 'arm';
    if (ua.includes('Surface Duo')) model = 'Surface Duo';
    else if (ua.includes('Pixel')) model = 'Pixel';
    else if (ua.includes('SM-')) model = 'Galaxy';
  } else if (ua.includes('Linux')) {
    platform = 'Linux';
  }

  // Extract browser version
  const chromeMatch = ua.match(/(?:Chrome|CriOS)\/([0-9.]+)/);
  const firefoxMatch = ua.match(/(?:Firefox|FxiOS)\/([0-9.]+)/);
  const edgeMatch = ua.match(/Edg\/([0-9.]+)/) || ua.match(/EdgA\/([0-9.]+)/) || ua.match(/EdgiOS\/([0-9.]+)/);
  const safariMatch = ua.match(/Version\/([0-9.]+).*Safari/);

  if (edgeMatch) {
    brandName = 'Microsoft Edge';
    version = edgeMatch[1];
    majorVersion = version.split('.')[0];
  } else if (chromeMatch) {
    brandName = 'Google Chrome';
    version = chromeMatch[1];
    majorVersion = version.split('.')[0];
  } else if (firefoxMatch) {
    brandName = 'Mozilla Firefox';
    version = firefoxMatch[1];
    majorVersion = version.split('.')[0];
  } else if (safariMatch) {
    brandName = 'Safari';
    version = safariMatch[1];
    majorVersion = version.split('.')[0];
  }

  const brands = [
    { brand: 'Not(A:Brand', version: '99' },
    { brand: brandName, version: majorVersion },
    { brand: 'Chromium', version: majorVersion }
  ];

  const fullVersionList = [
    { brand: 'Not(A:Brand', version: '99.0.0.0' },
    { brand: brandName, version: version },
    { brand: 'Chromium', version: version }
  ];

  return {
    brands,
    mobile: isMobile,
    platform,
    platformVersion: '16.0.0',
    architecture,
    bitness,
    model,
    fullVersionList,
    uaFullVersion: version,
    secChUaHeader: `"${brands[0].brand}";v="${brands[0].version}", "${brands[1].brand}";v="${brands[1].version}", "${brands[2].brand}";v="${brands[2].version}"`,
    secChUaMobileHeader: isMobile ? '?1' : '?0',
    secChUaPlatformHeader: `"${platform}"`
  };
}

function getScreenSpecsForUA(ua, category) {
  const isMobile = /iPhone|Mobile|Android/i.test(ua) && !/iPad|Tablet/i.test(ua);
  const isTablet = /iPad|Tablet/i.test(ua) || (category === 'tablet');

  if (ua.includes('Surface Duo')) {
    // Surface Duo Dual-Screen specs
    return {
      width: 540,
      height: 720,
      availWidth: 540,
      availHeight: 720,
      colorDepth: 24,
      pixelDepth: 24,
      devicePixelRatio: 2.5,
      orientation: { type: 'portrait-primary', angle: 0 }
    };
  } else if (isMobile) {
    return {
      width: 393,
      height: 852,
      availWidth: 393,
      availHeight: 852,
      colorDepth: 30,
      pixelDepth: 30,
      devicePixelRatio: 3,
      orientation: { type: 'portrait-primary', angle: 0 }
    };
  } else if (isTablet) {
    return {
      width: 1024,
      height: 1366,
      availWidth: 1024,
      availHeight: 1366,
      colorDepth: 24,
      pixelDepth: 24,
      devicePixelRatio: 2,
      orientation: { type: 'portrait-primary', angle: 0 }
    };
  } else {
    return {
      width: 1920,
      height: 1080,
      availWidth: 1920,
      availHeight: 1040,
      colorDepth: 24,
      pixelDepth: 24,
      devicePixelRatio: 1,
      orientation: { type: 'landscape-primary', angle: 0 }
    };
  }
}

function getWebGLSpecsForUA(ua) {
  if (ua.includes('iPhone') || ua.includes('iPad') || ua.includes('Macintosh')) {
    return {
      vendor: 'Apple Inc.',
      renderer: 'Apple M5 GPU'
    };
  } else if (ua.includes('Android')) {
    return {
      vendor: 'Qualcomm',
      renderer: 'Adreno (TM) 830'
    };
  } else {
    return {
      vendor: 'Google Inc. (NVIDIA)',
      renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 5090 Direct3D11 vs_5_0 ps_5_0, D3D11)'
    };
  }
}

// Legacy profiles array for backward compatibility
const legacyProfiles = [];
Object.keys(profiles).forEach(category => {
  Object.keys(profiles[category].platforms || {}).forEach(platform => {
    profiles[category].platforms[platform].variants.forEach(variant => {
      legacyProfiles.push({
        name: variant.name,
        ua: variant.ua,
        category: category,
        platform: platform,
        touchPoints: variant.touchPoints || 0
      });
    });
  });
});

// Export both new structure and legacy compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { findProfileMatch, profileBrowser, filterProfilesByBrowser, profiles, legacyProfiles, browserTypes, getClientHintsForUA, getScreenSpecsForUA, getWebGLSpecsForUA };
} else {
  // For browser environment, maintain backward compatibility
  window.findProfileMatch = findProfileMatch;
  window.profileBrowser = profileBrowser;
  window.filterProfilesByBrowser = filterProfilesByBrowser;
  window.profiles = profiles;
  window.profilesStructured = profiles;
  window.browserTypes = browserTypes;
  window.getClientHintsForUA = getClientHintsForUA;
  window.getScreenSpecsForUA = getScreenSpecsForUA;
  window.getWebGLSpecsForUA = getWebGLSpecsForUA;
}
