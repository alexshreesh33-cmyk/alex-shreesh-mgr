import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG } from '../data/catalog';
import {
  applyLayoutPreset,
  computeContrastText,
  decodeShareHash,
  encodeShareHash,
  escapeXml,
  generateMobileConfigXml,
  getVisibleHomeApps,
  reorderList,
  sanitizeThemeConfig,
  swapHomeAndDockApp,
} from './themeEngine';

test('escapeXml escapes special XML entities cleanly', () => {
  assert.equal(escapeXml('A & B <"C"> \'D\''), 'A &amp; B &lt;&quot;C&quot;&gt; &apos;D&apos;');
});

test('reorderList moves elements accurately without mutating source', () => {
  const src = ['a', 'b', 'c', 'd'];
  const result = reorderList(src, 0, 2);
  assert.deepEqual(result, ['b', 'c', 'a', 'd']);
  assert.deepEqual(src, ['a', 'b', 'c', 'd']);
  assert.deepEqual(reorderList(src, 9, 1), src);
});

test('swapHomeAndDockApp exchanges slots immutably', () => {
  const home = ['photos', 'mail'];
  const dock = ['phone', 'messages'];
  const swapped = swapHomeAndDockApp(home, dock, 1, 0);
  assert.deepEqual(swapped.homeOrder, ['photos', 'phone']);
  assert.deepEqual(swapped.dockOrder, ['mail', 'messages']);
  assert.deepEqual(home, ['photos', 'mail']);
});

test('applyLayoutPreset updates layout flags and widget count while keeping wallpaper', () => {
  const next = applyLayoutPreset(
    { ...DEFAULT_CONFIG, wallpaperId: 'alpine-mist', iconTintHex: '#b4875e' },
    'minimal-row'
  );
  assert.equal(next.layoutPreset, 'minimal-row');
  assert.equal(next.iconSize, 'large');
  assert.equal(next.showSearchPill, false);
  assert.equal(next.wallpaperId, 'alpine-mist');
  assert.equal(next.iconTintHex, '#b4875e');
  assert.equal(next.widgets.filter((w) => w.enabled).length, 1);
  assert.equal(getVisibleHomeApps(next).length, 4);
});

test('computeContrastText returns dark ink for light swatches and white for dark swatches', () => {
  assert.equal(computeContrastText('#ffffff'), '#111214');
  assert.equal(computeContrastText('#111214'), '#FFFFFF');
  assert.equal(computeContrastText('#dfd1bd'), '#111214');
});

test('sanitizeThemeConfig clamps numeric ranges and ignores invalid fields', () => {
  const clean = sanitizeThemeConfig({
    wallpaperBlur: 99,
    wallpaperDim: -20,
    iconTintHex: 'not-a-color',
    wallpaperId: 'missing-id',
    dockOrder: ['phone', 'fake-app', 'safari', 'camera', 'mail', 'notes'],
  });
  assert.equal(clean.wallpaperBlur, 20);
  assert.equal(clean.wallpaperDim, 0);
  assert.equal(clean.iconTintHex, DEFAULT_CONFIG.iconTintHex);
  assert.equal(clean.wallpaperId, DEFAULT_CONFIG.wallpaperId);
  assert.deepEqual(clean.dockOrder, ['phone', 'safari', 'camera', 'mail']);
});

test('encodeShareHash and decodeShareHash round-trip cleanly and reject garbage', () => {
  const custom = {
    ...DEFAULT_CONFIG,
    customName: 'Studio Night & Day',
    appearance: 'light' as const,
    iconPack: 'editorial-line' as const,
  };
  const hash = encodeShareHash(custom);
  const decoded = decodeShareHash(`#theme=${hash}`);
  assert.ok(decoded);
  assert.equal(decoded.customName, 'Studio Night & Day');
  assert.equal(decoded.appearance, 'light');
  assert.equal(decoded.iconPack, 'editorial-line');
  assert.equal(decodeShareHash('#theme=!!!invalid!!!'), null);
});

test('generateMobileConfigXml outputs valid Apple plist XML with escaped name and webClips', () => {
  const xml = generateMobileConfigXml({
    ...DEFAULT_CONFIG,
    customName: 'Desert & Slate <Pro>',
  });
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<key>PayloadContent</key>'));
  assert.ok(xml.includes('com.apple.webClip.managed'));
  assert.ok(xml.includes('Desert &amp; Slate &lt;Pro&gt;'));
  assert.ok(xml.includes('com.apple.mobilesafari'));
  assert.ok(xml.includes('</plist>'));
});
