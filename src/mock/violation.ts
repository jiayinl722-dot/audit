export interface ViolationRecord {
  id: string;
  taskId: string;
  ticketId: string;
  mediaType: string;
  mediaId: string;
  bundleId: string;
  contentProvider: string;
  mediaTitle: string;
  providerTaskId: string;
  fileUrl: string;
  machineStatus: string;
  machineRiskReason: string;
  reviewer: string;
  humanStatus: string;
  auditResult: string;
  auditLabel: string;
  auditRemark: string;
  distributeSuggestion: string;
  taskCreator: string;
  taskCreateTime: string;
  taskUpdateTime: string;
  ticketCreateTime: string;
  ticketUpdateTime: string;
  notifyStatus: string;
  ageRating: string;
  syncMediaLib: string;
  ratingAdjustReason: string;
  claimUser: string;
  claimTime: string;
}

const contentProviders = [
  'ITN Studios',
  'Allen Media TV+',
  'Amagi TV+',
  'The Asylum',
  'Radial Entertainment',
  'FilmRise',
  'Millennium Media',
  'Voltage Pictures',
];

const mediaTitles = [
  'Cursed',
  'Cemetery Stories',
  'Crocodile Swarm',
  'Bull Shark 2',
  'Alien Invasion',
  'Dark Waters',
  'The Last Stand',
  'Storm Chaser',
  'Haunted Forest',
  'Zombie Dawn',
  'Phantom Island',
  'Crimson Tide',
  'Shadow Realm',
  'Deadly Descent',
  'Frozen Terror',
  'Silent Scream',
  'Midnight Horror',
  'Lost Expedition',
  'Demon\'s Gate',
  'Toxic City',
];

const mediaTypes = ['季', '集', '电影'];
const ageRatings = ['12', '18', '21'];
const auditLabels = ['重度暴力血腥', '重度色情低俗', '中度暴力', '轻度恐怖', '涉政敏感', '版权问题'];
const auditResults = ['违规', '疑似违规', '合规'];
const humanStatuses = ['已审核', '待审核', '审核中'];
const machineStatuses = ['违规', '疑似违规', '通过'];
const riskReasons = ['血腥画面', '暴力场景', '低俗内容', '恐怖画面', '敏感词', '版权侵权'];
const notifyStatuses = ['已通知', '未通知', '通知失败'];
const distributeSuggestions = ['下线处理', '人工复审', '自动通过', '转人工质检'];

function randomHex(len: number): string {
  const chars = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < len; i++) {
    result += chars[Math.floor(Math.random() * 16)];
  }
  return result;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(): string {
  const year = randomChoice([2025, 2026]);
  const month = randomChoice([7, 8]);
  const day = randomInt(1, 19);
  const hour = randomInt(0, 23);
  const minute = randomInt(0, 59);
  const second = randomInt(0, 59);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
}

const bundlePrefixes = ['AL', 'AM', 'TA', 'RE', 'SH', 'FG'];

export function generateMockData(count: number = 1037): ViolationRecord[] {
  const records: ViolationRecord[] = [];
  for (let i = 0; i < count; i++) {
    records.push({
      id: `row-${i + 1}`,
      taskId: randomHex(32),
      ticketId: String(randomInt(1280000, 1363442)),
      mediaType: randomChoice(mediaTypes),
      mediaId: randomHex(24),
      bundleId: Math.random() > 0.3 ? `${randomChoice(bundlePrefixes)}${randomInt(100000, 999999)}` : '-',
      contentProvider: randomChoice(contentProviders),
      mediaTitle: randomChoice(mediaTitles),
      providerTaskId: randomHex(16),
      fileUrl: `https://vz-5b088fab-d61.b-cdn.net/${randomHex(12)}/playlist.m3u8`,
      machineStatus: randomChoice(machineStatuses),
      machineRiskReason: randomChoice(riskReasons),
      reviewer: Math.random() > 0.4 ? '林嘉音' : randomChoice(['张明', '李华', '王芳', '陈伟', '刘洋']),
      humanStatus: randomChoice(humanStatuses),
      auditResult: randomChoice(auditResults),
      auditLabel: randomChoice(auditLabels),
      auditRemark: Math.random() > 0.6 ? '存在违规内容，需人工确认' : '',
      distributeSuggestion: randomChoice(distributeSuggestions),
      taskCreator: randomChoice(['系统', '李华', '王芳', '陈伟']),
      taskCreateTime: randomDate(),
      taskUpdateTime: randomDate(),
      ticketCreateTime: randomDate(),
      ticketUpdateTime: randomDate(),
      notifyStatus: randomChoice(notifyStatuses),
      ageRating: randomChoice(ageRatings),
      syncMediaLib: Math.random() > 0.5 ? '是' : '否',
      ratingAdjustReason: Math.random() > 0.7 ? '内容包含暴力画面' : '',
      claimUser: '',
      claimTime: '',
    });
  }
  return records;
}

export const mockData = generateMockData(1037);
