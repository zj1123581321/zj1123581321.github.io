#!/usr/bin/env node
// md2platforms X 长文章草稿自动填充。
// 用法：node tools/publish/x-draft.mjs content/posts/<目录> [--rebuild] [--aru-device mba] [--aru-browser webbridge:chrome#1]
import { execFile as execFileCb } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { runBuild } from './build.mjs';
import {
  AruBridgeClient,
  BridgeClient,
  BRIDGE_SESSION,
  readBridgeAddress,
  runXDraft,
} from './lib/xdraft.mjs';

const execFile = promisify(execFileCb);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function parseArgs(argv) {
  let postArg = null;
  let rebuild = false;
  let aruDevice = null;
  let aruBrowser = 'webbridge:chrome#1';
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--rebuild') {
      rebuild = true;
    } else if (arg === '--aru-device') {
      aruDevice = argv[++i];
    } else if (arg === '--aru-browser') {
      aruBrowser = argv[++i];
    } else if (!arg.startsWith('--') && !postArg) {
      postArg = arg;
    }
  }
  return { postArg, rebuild, aruDevice, aruBrowser };
}

export async function main(argv) {
  const { postArg, rebuild, aruDevice, aruBrowser } = parseArgs(argv);
  if (!postArg) {
    throw new Error(
      '用法：node tools/publish/x-draft.mjs content/posts/<目录> [--rebuild] [--aru-device mba] [--aru-browser webbridge:chrome#1]'
    );
  }

  const postDir = path.resolve(REPO_ROOT, postArg);
  const dirName = path.basename(postDir);
  const outDir = path.join(REPO_ROOT, 'tools/publish/out', dirName);
  const dataPath = path.join(outDir, 'data.json');
  if (rebuild || !fs.existsSync(dataPath)) {
    await runBuild({
      repoRoot: REPO_ROOT,
      postArg,
      skipPushCheck: false,
    });
  }
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  if (aruDevice) {
    const { stdout } = await execFile('aru', [
      'lease',
      'acquire',
      '--device',
      aruDevice,
      '--holder',
      BRIDGE_SESSION,
      '--browser',
      aruBrowser,
      '--ttl',
      '20m',
      '--wait',
      '10s',
    ]);
    const leaseInfo = JSON.parse(stdout);
    const lease = leaseInfo.lease;
    const resource = `browser:${aruBrowser}`;
    try {
      const bridge = new AruBridgeClient({ lease, resource });
      return await runXDraft({ data, outDir, bridge });
    } finally {
      await execFile('aru', ['lease', 'release', '--lease', lease]).catch(() => {});
    }
  }

  const bridge = new BridgeClient({
    addr: readBridgeAddress(),
    session: BRIDGE_SESSION,
  });
  return runXDraft({ data, outDir, bridge });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
