/**
 * AkShare 本地服务验证脚本
 * 验证 CN/HK/US 的现货与历史端点可用性
 * 使用: AKSHARE_BASE_URL=http://127.0.0.1:8080 node test-akshare.js
 */

const axios = require('axios');

// 市场与测试符号
const TEST_SYMBOLS = {
  CN: '000001', // 平安银行
  HK: '00700',  // 腾讯控股
  US: 'AAPL',   // 苹果
};

function joinUrl(baseUrl, path, query) {
  const base = (baseUrl || '').replace(/\/+$/, '');
  const p = (path || '').replace(/^\/+/, '');
  const url = `${base}/${p}`;
  if (query && typeof query === 'string' && query.length > 0) return `${url}?${query}`;
  return url;
}

async function fetchJson(url, timeout = 10000) {
  const resp = await axios.get(url, { timeout });
  return resp.data;
}

async function discoverPaths(baseUrl) {
  try {
    const spec = await fetchJson(joinUrl(baseUrl, '/openapi.json'), 15000);
    const paths = spec?.paths || {};
    const keys = Object.keys(paths);
    const pick = (cands) => {
      for (const c of cands) {
        const hit = keys.find(k => k.toLowerCase().includes(c.toLowerCase()));
        if (hit) return hit.replace(/^\/+/, '');
      }
      return null;
    };
    return {
      CN_SPOT: pick(['stock_zh_a_spot_em', 'stock_zh_a_spot']) || 'stock_zh_a_spot_em',
      HK_SPOT: pick(['stock_hk_spot_em', 'stock_hk_spot']) || 'stock_hk_spot_em',
      US_SPOT: pick(['stock_us_spot_em', 'stock_us_spot']) || 'stock_us_spot_em',
      CN_HIST: pick(['stock_zh_a_hist']) || 'stock_zh_a_hist',
      HK_HIST: pick(['stock_hk_hist']) || 'stock_hk_hist',
      US_HIST: pick(['stock_us_hist']) || 'stock_us_hist',
    };
  } catch (e) {
    // 回退到默认候选
    return {
      CN_SPOT: 'stock_zh_a_spot_em',
      HK_SPOT: 'stock_hk_spot_em',
      US_SPOT: 'stock_us_spot_em',
      CN_HIST: 'stock_zh_a_hist',
      HK_HIST: 'stock_hk_hist',
      US_HIST: 'stock_us_hist',
    };
  }
}

const PATH_PREFIX_CANDIDATES = [
  (fn) => `${fn}`,
  (fn) => `api/public/${fn}`,
  (fn) => `api/akshare/${fn}`,
  (fn) => `akshare/${fn}`,
];

async function tryGetWithCandidates(baseUrl, fnName, query) {
  const candidates = PATH_PREFIX_CANDIDATES.map(mk => joinUrl(baseUrl, mk(fnName), query));
  const errors = [];
  for (const url of candidates) {
    try {
      const data = await fetchJson(url);
      return { data, url };
    } catch (e) {
      errors.push(`${url} -> ${e.message || e}`);
    }
  }
  // 尝试 /api/public?name=fnName 形式
  try {
    const altUrl = joinUrl(baseUrl, 'api/public', new URLSearchParams({ name: fnName, ...(query ? Object.fromEntries(new URLSearchParams(query)) : {}) }).toString());
    const data = await fetchJson(altUrl);
    return { data, url: altUrl };
  } catch (e) {
    errors.push(`api/public?name=${fnName} -> ${e.message || e}`);
  }
  const err = new Error('All candidates failed:\n' + errors.join('\n'));
  err.candidates = errors;
  throw err;
}

async function testSpot(baseUrl, pathOrFn) {
  const { data } = await tryGetWithCandidates(baseUrl, pathOrFn);
  const list = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
  if (!Array.isArray(list) || list.length === 0) throw new Error('Empty spot list');
  return { ok: true, sample: list[0], count: list.length };
}

async function testHist(baseUrl, pathOrFn, symbol) {
  const query = new URLSearchParams({ symbol, period: 'daily', adjust: 'qfq' }).toString();
  const { data } = await tryGetWithCandidates(baseUrl, pathOrFn, query);
  const list = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
  if (!Array.isArray(list) || list.length === 0) throw new Error('Empty hist list');
  const first = list[0];
  const ok = first && (first.date || first['日期']) && (first.close || first['收盘']);
  if (!ok) throw new Error('Hist fields missing');
  return { ok: true, sample: first, count: list.length };
}

async function run() {
  const baseUrl = process.env.AKSHARE_BASE_URL || 'http://127.0.0.1:8080';
  console.log(`AkShare base: ${baseUrl}`);

  const paths = await discoverPaths(baseUrl);
  const report = { CN: {}, HK: {}, US: {} };

  for (const m of ['CN', 'HK', 'US']) {
    const spotKey = `${m}_SPOT`;
    const histKey = `${m}_HIST`;
    const spotPath = paths[spotKey];
    const histPath = paths[histKey];
    const symbol = TEST_SYMBOLS[m];

    try {
      const spot = await testSpot(baseUrl, spotPath);
      report[m].spot = { ok: true, count: spot.count };
    } catch (e) {
      report[m].spot = { ok: false, error: String(e.message || e) };
    }

    try {
      const hist = await testHist(baseUrl, histPath, symbol);
      report[m].hist = { ok: true, count: hist.count };
    } catch (e) {
      report[m].hist = { ok: false, error: String(e.message || e) };
    }
  }

  console.log('\n=== AkShare 本地验证结果 ===');
  for (const m of ['US', 'HK', 'CN']) {
    const r = report[m];
    const spot = r.spot?.ok ? '✅' : '❌';
    const hist = r.hist?.ok ? '✅' : '❌';
    console.log(`${m}: spot ${spot}${r.spot?.ok ? '' : ' - ' + r.spot?.error} | hist ${hist}${r.hist?.ok ? '' : ' - ' + r.hist?.error}`);
  }

  const allOk = ['CN', 'HK', 'US'].every(m => report[m].spot?.ok && report[m].hist?.ok);
  process.exit(allOk ? 0 : 1);
}

run().catch(err => {
  console.error('AkShare test failed:', err?.message || err);
  process.exit(2);
});
