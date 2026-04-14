#!/usr/bin/env node

/**
 * outputFileTracingExcludes 效果分析脚本
 *
 * 用法:
 *   node scripts/analyze-trace.js
 *
 * 在 next build 之后运行，分析 .next 目录中的 nft.json 文件，
 * 输出哪些包被 trace 进来、占多少文件、以及排除建议。
 */

const fs = require('fs');
const path = require('path');

const nextDir = path.join(__dirname, '..', '.next');
const nodeModulesBase = path.join(__dirname, '..', '..', '..');

// 颜色输出
const colors = {
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
};

function findNftFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findNftFiles(fullPath));
    } else if (entry.name.endsWith('.nft.json')) {
      results.push(fullPath);
    }
  }
  return results;
}

function estimateFileSize(filePath, baseDir) {
  const resolved = path.resolve(baseDir, filePath);
  try {
    const stat = fs.statSync(resolved);
    return stat.size;
  } catch {
    return 0;
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// 排除风险评估
const riskAssessment = {
  'sharp': { risk: 'HIGH', reason: '运行时需要：next/image 图片优化' },
  '@img/sharp-libvips-darwin': { risk: 'SAFE', reason: 'macOS 平台二进制，Linux 部署不需要' },
  '@img/sharp-libvips-linux': { risk: 'HIGH', reason: 'Linux 部署必需' },
  '@img/sharp-darwin': { risk: 'SAFE', reason: 'macOS 平台二进制' },
  '@img/sharp-linux': { risk: 'HIGH', reason: 'Linux 部署必需' },
  '@swc/helpers': { risk: 'DANGER', reason: 'JSX 运行时必需，不可排除' },
  '@swc/core-darwin': { risk: 'SAFE', reason: 'macOS 构建二进制' },
  '@swc/core-linux': { risk: 'SAFE', reason: '仅构建时需要' },
  'typescript': { risk: 'SAFE', reason: '仅构建时类型检查' },
  'webpack': { risk: 'SAFE', reason: '仅构建时打包（生产环境）' },
  'terser': { risk: 'SAFE', reason: '仅构建时压缩' },
  'uglify-js': { risk: 'SAFE', reason: '仅构建时压缩' },
  '@esbuild/darwin': { risk: 'SAFE', reason: 'macOS 构建二进制' },
  '@esbuild/linux': { risk: 'SAFE', reason: '仅构建时需要' },
  'react': { risk: 'DANGER', reason: '核心运行时，不可排除' },
  'react-dom': { risk: 'DANGER', reason: '核心运行时，不可排除' },
  'next': { risk: 'DANGER', reason: '核心运行时，不可排除' },
  'caniuse-lite': { risk: 'LOW', reason: '运行时可能被引用但非关键' },
};

function getRisk(pkgName) {
  for (const [pattern, info] of Object.entries(riskAssessment)) {
    if (pkgName.includes(pattern)) return info;
  }
  return { risk: 'UNKNOWN', reason: '需人工判断' };
}

function riskColor(risk) {
  switch (risk) {
    case 'DANGER': return colors.red;
    case 'HIGH': return colors.red;
    case 'SAFE': return colors.green;
    case 'LOW': return colors.yellow;
    default: return colors.dim;
  }
}

// 主逻辑
console.log(colors.bold('\n📊 outputFileTracingExcludes 效果分析\n'));
console.log(colors.dim('=' .repeat(70)));

// 查找所有 nft 文件
const nftFiles = findNftFiles(nextDir);
console.log(`\n找到 ${colors.cyan(nftFiles.length)} 个 .nft.json 文件\n`);

// 汇总所有被 trace 的包
const packageStats = {};
let totalTracedFiles = 0;

for (const nftFile of nftFiles) {
  const baseDir = path.dirname(nftFile);
  const content = JSON.parse(fs.readFileSync(nftFile, 'utf-8'));
  const files = content.files || [];

  for (const file of files) {
    totalTracedFiles++;
    const pnpmMatch = file.match(/node_modules\/\.pnpm\/([^/]+)/);
    if (pnpmMatch) {
      const rawPkg = pnpmMatch[1];
      // 简化包名: @swc+core-darwin-arm64@1.15.24 -> @swc/core-darwin-arm64
      const pkgName = rawPkg
        .replace(/\+/g, '/')
        .replace(/@[^@/]+$/, ''); // 去掉版本号

      if (!packageStats[pkgName]) {
        packageStats[pkgName] = { files: 0, size: 0 };
      }
      packageStats[pkgName].files++;
      packageStats[pkgName].size += estimateFileSize(file, baseDir);
    }
  }
}

// 按大小排序
const sorted = Object.entries(packageStats)
  .sort((a, b) => b[1].size - a[1].size);

console.log(colors.bold(`被 trace 的包 (共 ${sorted.length} 个, ${totalTracedFiles} 个文件):\n`));
console.log(
  '  ' +
  'Package'.padEnd(45) +
  'Files'.padStart(8) +
  'Size'.padStart(12) +
  'Risk'.padStart(10) +
  '  Reason'
);
console.log(colors.dim('  ' + '-'.repeat(100)));

let totalSize = 0;
let safeToExcludeSize = 0;

for (const [pkg, stats] of sorted) {
  const { risk, reason } = getRisk(pkg);
  const colorFn = riskColor(risk);
  totalSize += stats.size;

  if (risk === 'SAFE') safeToExcludeSize += stats.size;

  console.log(
    '  ' +
    pkg.padEnd(45) +
    String(stats.files).padStart(8) +
    formatBytes(stats.size).padStart(12) +
    colorFn(risk.padStart(10)) +
    colors.dim('  ' + reason)
  );
}

console.log(colors.dim('  ' + '-'.repeat(100)));
console.log(
  colors.bold('  Total'.padEnd(45)) +
  String(totalTracedFiles).padStart(8) +
  formatBytes(totalSize).padStart(12)
);

console.log(`\n${colors.bold('💡 建议:')}`);
console.log(
  `  可安全排除的总大小: ${colors.green(formatBytes(safeToExcludeSize))} / ${formatBytes(totalSize)}`
);
console.log(`  节省比例: ${colors.green(((safeToExcludeSize / totalSize) * 100).toFixed(1) + '%')}\n`);

// 生成推荐配置
const safeExcludes = sorted
  .filter(([pkg]) => getRisk(pkg).risk === 'SAFE')
  .map(([pkg]) => pkg);

if (safeExcludes.length > 0) {
  console.log(colors.bold('📝 推荐 outputFileTracingExcludes 配置:\n'));
  console.log('  outputFileTracingExcludes: {');
  console.log("    '*': [");
  for (const pkg of safeExcludes) {
    console.log(`      '${pkg}',`);
  }
  console.log('    ],');
  console.log('  },\n');
}
