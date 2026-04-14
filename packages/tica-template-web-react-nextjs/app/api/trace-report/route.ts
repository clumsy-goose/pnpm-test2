import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

interface TraceReport {
  file: string;
  totalFiles: number;
  packages: Record<string, number>;
}

function analyzeNftFile(nftPath: string): TraceReport | null {
  try {
    const content = JSON.parse(fs.readFileSync(nftPath, 'utf-8'));
    const files: string[] = content.files || [];

    const packageCounts: Record<string, number> = {};
    for (const file of files) {
      const match = file.match(/node_modules\/\.pnpm\/([^/]+)/);
      if (match) {
        const pkgName = match[1].replace(/[@+]/g, (c) => (c === '+' ? '/' : '@')).split('/node_modules/')[0];
        const simplified = pkgName.split('@').slice(0, -1).join('@') || pkgName;
        packageCounts[simplified] = (packageCounts[simplified] || 0) + 1;
      }
    }

    return {
      file: path.basename(nftPath),
      totalFiles: files.length,
      packages: packageCounts,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const nextDir = path.join(process.cwd(), '.next');
  const reports: TraceReport[] = [];

  // 分析关键 nft 文件
  const nftFiles = [
    'next-server.js.nft.json',
    'next-minimal-server.js.nft.json',
  ];

  for (const nftFile of nftFiles) {
    const nftPath = path.join(nextDir, nftFile);
    const report = analyzeNftFile(nftPath);
    if (report) reports.push(report);
  }

  // 分析页面级 nft 文件
  const serverAppDir = path.join(nextDir, 'server', 'app');
  if (fs.existsSync(serverAppDir)) {
    const walkDir = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkDir(fullPath);
        } else if (entry.name.endsWith('.nft.json')) {
          const report = analyzeNftFile(fullPath);
          if (report) {
            report.file = path.relative(serverAppDir, fullPath);
            reports.push(report);
          }
        }
      }
    };
    walkDir(serverAppDir);
  }

  // 汇总所有包及其出现频率
  const allPackages: Record<string, number> = {};
  for (const report of reports) {
    for (const [pkg, count] of Object.entries(report.packages)) {
      allPackages[pkg] = (allPackages[pkg] || 0) + count;
    }
  }

  // 按文件数排序
  const sortedPackages = Object.entries(allPackages)
    .sort((a, b) => b[1] - a[1]);

  // 标记哪些可能被排除影响
  const excludeRiskMap: Record<string, string> = {
    'sharp': 'HIGH - 排除会导致 next/image 图片优化失败',
    '@img/sharp': 'MEDIUM - 平台特定，排除非目标平台的安全',
    '@swc/helpers': 'HIGH - 排除会导致 JSX 运行时崩溃',
    '@swc/core': 'SAFE - 仅构建时需要',
    'typescript': 'SAFE - 仅构建时需要',
    'webpack': 'SAFE - 仅构建时需要（生产环境）',
    'terser': 'SAFE - 仅构建时需要',
    'uglify-js': 'SAFE - 仅构建时需要',
    '@esbuild': 'SAFE - 仅构建时需要',
    'next': 'DANGER - 不可排除',
    'react': 'DANGER - 不可排除',
    'react-dom': 'DANGER - 不可排除',
  };

  return NextResponse.json({
    summary: {
      totalNftFiles: reports.length,
      totalUniquePackages: sortedPackages.length,
    },
    packages: sortedPackages.map(([pkg, fileCount]) => {
      const riskKey = Object.keys(excludeRiskMap).find((k) => pkg.includes(k));
      return {
        package: pkg,
        tracedFiles: fileCount,
        excludeRisk: riskKey ? excludeRiskMap[riskKey] : 'UNKNOWN',
      };
    }),
    nftReports: reports,
  });
}
