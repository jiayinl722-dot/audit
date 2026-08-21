import { Tooltip, Tag } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { message } from 'antd';
import type { ViolationRecord } from '../../mock/violation';

export interface ColumnDef {
  key: string;
  title: string;
  width: number;
  locked?: boolean; // 不可隐藏、不可移动
  ellipsis?: boolean;
}

export const ALL_COLUMNS: ColumnDef[] = [
  { key: 'taskId', title: '任务ID', width: 320, ellipsis: true },
  { key: 'ticketId', title: '工单ID', width: 110 },
  { key: 'mediaType', title: '媒资属性', width: 80 },
  { key: 'mediaId', title: '媒资ID', width: 180, ellipsis: true },
  { key: 'bundleId', title: 'Bundle ID', width: 120 },
  { key: 'contentProvider', title: '内容商', width: 150, ellipsis: true },
  { key: 'mediaTitle', title: '媒资标题', width: 150, ellipsis: true },
  { key: 'providerTaskId', title: '服务商任务ID', width: 160, ellipsis: true },
  { key: 'fileUrl', title: '文件地址', width: 200, ellipsis: true },
  { key: 'machineStatus', title: '机审状态', width: 100 },
  { key: 'machineRiskReason', title: '机审风险原因', width: 120, ellipsis: true },
  { key: 'reviewer', title: '审核人', width: 90 },
  { key: 'humanStatus', title: '人审状态', width: 100 },
  { key: 'auditResult', title: '审核结果', width: 100 },
  { key: 'auditLabel', title: '审核标签', width: 140, ellipsis: true },
  { key: 'auditRemark', title: '审核备注', width: 180, ellipsis: true },
  { key: 'distributeSuggestion', title: '分发建议', width: 120 },
  { key: 'taskCreator', title: '任务发起人', width: 100 },
  { key: 'taskCreateTime', title: '任务创建时间', width: 170 },
  { key: 'taskUpdateTime', title: '任务更新时间', width: 170 },
  { key: 'ticketCreateTime', title: '工单创建时间', width: 170 },
  { key: 'ticketUpdateTime', title: '工单更新时间', width: 170 },
  { key: 'notifyStatus', title: '通知状态', width: 100 },
  { key: 'ageRating', title: '年龄分级', width: 90 },
  { key: 'syncMediaLib', title: '是否同步媒资库', width: 120 },
  { key: 'ratingAdjustReason', title: '分级调整原因', width: 180, ellipsis: true },
  { key: 'claimUser', title: '认领人', width: 90 },
  { key: 'claimTime', title: '认领时间', width: 170 },
  { key: 'action', title: '操作', width: 100, locked: true },
];

// 默认显示的列（不加 claimUser / claimTime，跟截图一致）
export const DEFAULT_VISIBLE_KEYS: string[] = ALL_COLUMNS
  .filter((c) => c.key !== 'claimUser' && c.key !== 'claimTime')
  .map((c) => c.key);

// 序号列（固定在最前，不在列配置面板中显示）
export const INDEX_KEY = '__index__';
export const ACTION_KEY = 'action';

function renderStatusTag(value: string, colorMap: Record<string, string>) {
  const color = colorMap[value] || 'default';
  return <Tag color={color}>{value}</Tag>;
}

function copyToClipboard(text: string) {
  navigator.clipboard?.writeText(text).then(() => {
    message.success('已复制');
  }).catch(() => {
    message.error('复制失败');
  });
}

export function getCellValue(record: ViolationRecord, key: string): React.ReactNode {
  const value = (record as any)[key];
  switch (key) {
    case 'taskId':
      return (
        <Tooltip title={value}>
          <span
            style={{
              display: 'inline-block',
              maxWidth: 300,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              verticalAlign: 'bottom',
            }}
          >
            {value}
          </span>
        </Tooltip>
      );
    case 'mediaId':
    case 'providerTaskId':
      return (
        <span style={{ fontFamily: 'monospace', fontSize: 12 }}>
          <Tooltip title={value}>
            <span style={{ display: 'inline-block', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', verticalAlign: 'bottom' }}>
              {value}
            </span>
          </Tooltip>
        </span>
      );
    case 'ticketId':
      return <span style={{ color: '#1677ff' }}>{value}</span>;
    case 'fileUrl':
      return (
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Tooltip title={value}>
            <span style={{ display: 'inline-block', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace', fontSize: 12 }}>
              {value}
            </span>
          </Tooltip>
          <CopyOutlined style={{ color: '#999', cursor: 'pointer' }} onClick={() => copyToClipboard(value)} />
        </span>
      );
    case 'machineStatus':
      return renderStatusTag(value, {
        '违规': 'red',
        '疑似违规': 'orange',
        '通过': 'green',
      });
    case 'humanStatus':
      return renderStatusTag(value, {
        '已审核': 'success',
        '待审核': 'default',
        '审核中': 'processing',
      });
    case 'auditResult':
      return renderStatusTag(value, {
        '违规': 'error',
        '疑似违规': 'warning',
        '合规': 'success',
      });
    case 'auditLabel':
      if (!value) return '-';
      return <Tag bordered={false} color="red">{value}</Tag>;
    case 'notifyStatus':
      return renderStatusTag(value, {
        '已通知': 'success',
        '未通知': 'default',
        '通知失败': 'error',
      });
    case 'ageRating':
      return <Tag bordered>{value}</Tag>;
    case 'syncMediaLib':
      return value === '是' ? <span style={{ color: '#52c41a' }}>是</span> : <span style={{ color: '#999' }}>否</span>;
    case 'auditRemark':
    case 'ratingAdjustReason':
    case 'machineRiskReason':
      return value || '-';
    default:
      return value as string;
  }
}
