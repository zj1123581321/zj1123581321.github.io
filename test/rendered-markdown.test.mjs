import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SITE_DIR = process.env.HUGO_SITE_DIR;
const UNRENDERED_BOLD = /\*\*[^<\n]+\*\*/g;
const VERBATIM_BLOCK = /<(pre|code|script|style)\b[^>]*>[\s\S]*?<\/\1>/g;

function collectIndexHtml(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectIndexHtml(full, acc);
    else if (entry.name === 'index.html') acc.push(full);
  }
  return acc;
}

test('构建产物正文不残留未渲染的 ** 粗体标记', () => {
  assert.ok(SITE_DIR, '未设置 HUGO_SITE_DIR；请将其设为 Hugo 构建产物目录');

  const pages = [
    ...collectIndexHtml(path.join(SITE_DIR, 'posts')),
    ...collectIndexHtml(path.join(SITE_DIR, 'en', 'posts')),
  ];
  assert.ok(pages.length > 0, `在 ${SITE_DIR} 下未找到任何文章产物 index.html`);

  const offenders = [];
  for (const page of pages) {
    const body = fs.readFileSync(page, 'utf8').replace(VERBATIM_BLOCK, '');
    for (const hit of body.match(UNRENDERED_BOLD) ?? []) {
      offenders.push(`${path.relative(SITE_DIR, page)}: ${hit}`);
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `以下页面正文残留未渲染的 ** 粗体标记（CommonMark flanking 规则拒绝解析）：\n${offenders.join('\n')}`,
  );
});
