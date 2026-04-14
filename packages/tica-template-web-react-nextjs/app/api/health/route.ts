import { NextResponse } from 'next/server';
import { formatDate, generateId } from 'common';

export const dynamic = 'force-dynamic';

export async function GET() {
  const checks: Record<string, { status: string; detail?: string }> = {};

  // 检查 common 包
  try {
    const date = formatDate(new Date());
    const id = generateId('health');
    checks['common'] = { status: 'ok', detail: `formatDate=${date}, id=${id}` };
  } catch (e: any) {
    checks['common'] = { status: 'fail', detail: e.message };
  }

  // 检查 axios
  try {
    const axios = require('axios');
    checks['axios'] = { status: 'ok', detail: `version=${axios.VERSION || 'loaded'}` };
  } catch (e: any) {
    checks['axios'] = { status: 'fail', detail: e.message };
  }

  // 检查 xss
  try {
    const xss = require('xss');
    const result = xss('<script>alert(1)</script>');
    checks['xss'] = { status: 'ok', detail: `filtered=${result}` };
  } catch (e: any) {
    checks['xss'] = { status: 'fail', detail: e.message };
  }

  // 检查 sharp
  try {
    const sharp = require('sharp');
    checks['sharp'] = { status: 'ok', detail: 'module loaded' };
  } catch (e: any) {
    checks['sharp'] = { status: 'fail', detail: e.message };
  }

  // 检查 @swc/helpers
  try {
    require('@swc/helpers');
    checks['@swc/helpers'] = { status: 'ok', detail: 'module loaded' };
  } catch (e: any) {
    checks['@swc/helpers'] = { status: 'fail', detail: e.message };
  }

  // 检查纯构建时依赖（应该不影响运行时）
  const buildOnlyPackages = ['typescript', 'webpack', 'terser', 'uglify-js'];
  for (const pkg of buildOnlyPackages) {
    try {
      require(pkg);
      checks[pkg] = { status: 'ok', detail: 'available (unexpected for build-only)' };
    } catch (e: any) {
      checks[pkg] = { status: 'ok', detail: 'not available (expected for build-only)' };
    }
  }

  const allRuntimeOk = ['common', 'axios', 'xss'].every(
    (k) => checks[k]?.status === 'ok'
  );

  return NextResponse.json({
    status: allRuntimeOk ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    checks,
  });
}
