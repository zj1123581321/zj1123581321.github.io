import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_DIR = process.env.HUGO_SITE_DIR;
const ALT = '单机选型清单：给 Agent 配齐浏览器与电脑两双手';

const OVERRIDE_HEADER = `{{- /*
项目覆盖；底本：themes/oink/layouts/_markup/render-image.html。
底本版本：oink v1.9.0，commit b358d683807439d7d20c409ec3d475441122add1。
改动：本文件头注释，以及显式 caption 赋值后新增 1 行；块级图片未声明 caption 属性时以 alt（$alt）作为 caption。
原因：恢复「单独成段图片的方括号文字即读者可见说明」写作契约；显式 caption 优先，其余逻辑保持底本原样。
*/ -}}
`;
const CAPTION_ASSIGNMENT = '  {{- $caption = strings.TrimSpace (index $policy.consumed "caption" | default "") -}}\n';
const ALT_FALLBACK = '  {{- if not (isset $policy.consumed "caption") }}{{ $caption = $alt }}{{ end -}}\n';

test('Hugo 真实产物将块级图片 alt 渲染为同名 figcaption', () => {
  assert.ok(SITE_DIR, '未设置 HUGO_SITE_DIR；请将其设为 Hugo 构建产物目录');
  const pagePath = path.join(
    SITE_DIR,
    'posts',
    '261201-agent-hands-and-gateways',
    'index.html',
  );
  assert.ok(
    fs.existsSync(pagePath),
    `缺少 Hugo 构建产物 ${pagePath}；先构建站点，或用 HUGO_SITE_DIR 指定产物目录`,
  );

  const html = fs.readFileSync(pagePath, 'utf8');
  const figures = html.match(/<figure\b[^>]*>[\s\S]*?<\/figure>/g) || [];
  const figure = figures.find((item) => item.includes('f2-single-machine.png'));
  assert.ok(figure, '目标图片未渲染为 <figure>');

  assert.ok(figure.includes(`alt="${ALT}"`), '目标图片的 alt 属性被改变');
  const caption = figure.match(
    /<figcaption\b[^>]*>[\s\S]*?<span class=(?:"td-fig-caption"|td-fig-caption)>([^<]*)<\/span>[\s\S]*?<\/figcaption>/,
  );
  assert.ok(caption, '目标 <figure> 缺少带说明文本的 <figcaption>');
  assert.equal(caption[1], ALT);
});

test('覆盖钩子相对 oink 底本只包含约定的 alt caption 补丁', () => {
  const base = fs.readFileSync(
    path.join(REPO_ROOT, 'themes/oink/layouts/_markup/render-image.html'),
    'utf8',
  );
  const override = fs.readFileSync(
    path.join(REPO_ROOT, 'layouts/_markup/render-image.html'),
    'utf8',
  );

  assert.equal(
    base.split(CAPTION_ASSIGNMENT).length,
    2,
    'oink 底本的 caption 赋值位置发生变化；请人工复核项目覆盖钩子',
  );
  const expected = OVERRIDE_HEADER + base.replace(
    CAPTION_ASSIGNMENT,
    CAPTION_ASSIGNMENT + ALT_FALLBACK,
  );
  assert.equal(
    override,
    expected,
    '覆盖钩子与约定补丁不一致；若 oink 子模块已升级，请人工复核底本变化后同步覆盖文件',
  );
});
