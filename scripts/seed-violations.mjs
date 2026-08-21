// 种子数据脚本：将前端 Mock 生成的违规工单写入 Supabase
// 用法：
//   cp .env.example .env 并填入凭证
//   npm install
//   node scripts/seed-violations.mjs
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY，请先配置 .env');
  process.exit(1);
}

const supabase = createClient(url, key);

// 复用前端 Mock 生成逻辑（避免重复维护）
// 注意：前端 mock 使用 TS，这里用简单内联实现保证脚本可独立运行。
function randomHex(len) {
  const chars = '0123456789abcdef';
  let r = '';
  for (let i = 0; i < len; i++) r += chars[Math.floor(Math.random() * 16)];
  return r;
}
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomDate() {
  const y = pick([2025, 2026]);
  const m = pick([7, 8]);
  const d = randomInt(1, 19);
  const hh = randomInt(0, 23);
  const mm = randomInt(0, 59);
  const ss = randomInt(0, 59);
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
const TYPES = ['季', '集', '电影'];
const PROVIDERS = ['ITN Studios', 'Allen Media TV+', 'Amagi TV+', 'The Asylum', 'Radial Entertainment', 'FilmRise', 'Millennium Media', 'Voltage Pictures'];
const TITLES = ['Cursed', 'Cemetery Stories', 'Crocodile Swarm', 'Bull Shark 2', 'Alien Invasion', 'Dark Waters', 'The Last Stand', 'Storm Chaser', 'Haunted Forest', 'Zombie Dawn', 'Phantom Island', 'Crimson Tide', 'Shadow Realm', 'Deadly Descent', 'Frozen Terror', 'Silent Scream', 'Midnight Horror', 'Lost Expedition', "Demon's Gate", 'Toxic City'];
const LABELS = ['重度暴力血腥', '重度色情低俗', '中度暴力', '轻度恐怖', '涉政敏感', '版权问题'];
const RESULTS = ['违规', '疑似违规', '合规'];
const HSTATUS = ['已审核', '待审核', '审核中'];
const MSTATUS = ['违规', '疑似违规', '通过'];
const REASONS = ['血腥画面', '暴力场景', '低俗内容', '恐怖画面', '敏感词', '版权侵权'];
const NSTATUS = ['已通知', '未通知', '通知失败'];
const SUGG = ['下线处理', '人工复审', '自动通过', '转人工质检'];
const BP = ['AL', 'AM', 'TA', 'RE', 'SH', 'FG'];

function gen(count) {
  const rows = [];
  for (let i = 0; i < count; i++) {
    rows.push({
      id: `row-${i + 1}`,
      task_id: randomHex(32),
      ticket_id: String(randomInt(1280000, 1363442)),
      media_type: pick(TYPES),
      media_id: randomHex(24),
      bundle_id: Math.random() > 0.3 ? `${pick(BP)}${randomInt(100000, 999999)}` : '-',
      content_provider: pick(PROVIDERS),
      media_title: pick(TITLES),
      provider_task_id: randomHex(16),
      file_url: `https://vz-5b088fab-d61.b-cdn.net/${randomHex(12)}/playlist.m3u8`,
      machine_status: pick(MSTATUS),
      machine_risk_reason: pick(REASONS),
      reviewer: Math.random() > 0.4 ? '林嘉音' : pick(['张明', '李华', '王芳', '陈伟', '刘洋']),
      human_status: pick(HSTATUS),
      audit_result: pick(RESULTS),
      audit_label: pick(LABELS),
      audit_remark: Math.random() > 0.6 ? '存在违规内容，需人工确认' : '',
      distribute_suggestion: pick(SUGG),
      task_creator: pick(['系统', '李华', '王芳', '陈伟']),
      task_create_time: randomDate(),
      task_update_time: randomDate(),
      ticket_create_time: randomDate(),
      ticket_update_time: randomDate(),
      notify_status: pick(NSTATUS),
      age_rating: pick(['12', '18', '21']),
      sync_media_lib: Math.random() > 0.5 ? '是' : '否',
      rating_adjust_reason: Math.random() > 0.7 ? '内容包含暴力画面' : '',
      claim_user: '',
      claim_time: '',
    });
  }
  return rows;
}

const COUNT = Number(process.env.SEED_COUNT || 1037);
const rows = gen(COUNT);

// 分批插入（每批 500）
const BATCH = 500;
let inserted = 0;
for (let i = 0; i < rows.length; i += BATCH) {
  const chunk = rows.slice(i, i + BATCH);
  const { error } = await supabase.from('violations').insert(chunk);
  if (error) {
    console.error('插入失败：', error.message);
    process.exit(1);
  }
  inserted += chunk.length;
  console.log(`已写入 ${inserted}/${rows.length}`);
}
console.log('种子数据写入完成。');
