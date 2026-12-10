import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SITE_DIR = process.env.HUGO_SITE_DIR;
const PAGES = [
  'index.html',
  'en/index.html',
  'posts/261201-agent-hands-and-gateways/index.html',
  '404.html',
];

test('Hugo 生产构建产物在各页面 <head> 中注入 A7s 统计脚本', () => {
  assert.ok(SITE_DIR, '未设置 HUGO_SITE_DIR；请将其设为 Hugo 构建产物目录');

  for (const rel of PAGES) {
    const file = path.join(SITE_DIR, rel);
    assert.ok(fs.existsSync(file), `缺少构建产物 ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    const headMatch = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
    assert.ok(headMatch, `${rel} 缺少 <head>`);
    const head = headMatch[1];
    assert.match(head, /window\.a7s=window\.a7s\|\|function\(\)/, `${rel} 缺少 A7s 队列初始化脚本`);
    assert.match(
      head,
      /<script\b[^>]*\bdefer\b[^>]*\bdata-site=["']?s_mbjo9rkt["']?[^>]*\bdata-scroll-depth\b[^>]*\bdata-outbound-links\b[^>]*\bdata-file-downloads\b[^>]*\bdata-form-submissions\b[^>]*\bdata-hash-routing\b[^>]*\bsrc=["']?https:\/\/a7s\.ai\/js\/a7s\.js["']?[^>]*>/,
      `${rel} 缺少 A7s 统计脚本标签`,
    );
  }
});
