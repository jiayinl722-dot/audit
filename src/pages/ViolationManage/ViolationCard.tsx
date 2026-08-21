import { Card, Tag, Checkbox, Empty, Pagination } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { message } from 'antd';
import type { ViolationRecord } from '../../mock/violation';

interface ViolationCardProps {
  data: ViolationRecord[];
  loading: boolean;
  selectedRowKeys: string[];
  onSelectionChange: (keys: string[], rows: ViolationRecord[]) => void;
  onAction: (record: ViolationRecord) => void;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    showTotal: string;
  };
  onPageChange: (page: number, pageSize: number) => void;
}

function copyToClipboard(text: string) {
  navigator.clipboard?.writeText(text).then(() => {
    message.success('已复制');
  }).catch(() => {
    message.error('复制失败');
  });
}

function renderStatusTag(value: string, colorMap: Record<string, string>) {
  const color = colorMap[value] || 'default';
  return <Tag color={color}>{value}</Tag>;
}

export default function ViolationCard({
  data,
  loading,
  selectedRowKeys,
  onSelectionChange,
  onAction,
  pagination,
  onPageChange,
}: ViolationCardProps) {
  if (loading) {
    return <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>加载中...</div>;
  }

  if (!data.length) {
    return <Empty description="暂无数据" style={{ paddingTop: 48 }} />;
  }

  const handleCardCheck = (record: ViolationRecord, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedRowKeys, record.id], [...[], record]);
    } else {
      const newKeys = selectedRowKeys.filter((key) => key !== record.id);
      onSelectionChange(newKeys, []);
    }
  };

  return (
    <div style={{ paddingBottom: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
          gap: 12,
          padding: '12px 16px',
        }}
      >
        {data.map((record) => {
          const checked = selectedRowKeys.includes(record.id);
          return (
            <Card
              key={record.id}
              size="small"
              style={{
                border: checked ? '2px solid #1677ff' : '1px solid #f0f0f0',
                borderRadius: 4,
              }}
              styles={{ body: { padding: 12 } }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 8 }}>
                <Checkbox
                  checked={checked}
                  onChange={(e) => handleCardCheck(record, e.target.checked)}
                  style={{ marginRight: 8, marginTop: 3 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 13, color: '#1677ff' }}>
                      {record.ticketId}
                    </span>
                    {renderStatusTag(record.auditResult, {
                      '违规': 'error',
                      '疑似违规': 'warning',
                      '合规': 'success',
                    })}
                    {renderStatusTag(record.humanStatus, {
                      '已审核': 'success',
                      '待审核': 'default',
                      '审核中': 'processing',
                    })}
                  </div>
                  <div style={{ fontSize: 13, color: '#333', marginBottom: 4 }}>
                    {record.mediaTitle}
                  </div>
                </div>
                <a onClick={() => onAction(record)} style={{ fontSize: 12, color: '#1677ff', whiteSpace: 'nowrap' }}>
                  详情
                </a>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '4px 12px',
                  fontSize: 12,
                  color: '#666',
                  borderTop: '1px solid #f5f5f5',
                  paddingTop: 8,
                }}
              >
                <div>
                  <span style={{ color: '#999' }}>任务ID：</span>
                  <span>{record.taskId.slice(0, 24)}...</span>
                </div>
                <div>
                  <span style={{ color: '#999' }}>内容商：</span>
                  {record.contentProvider}
                </div>
                <div>
                  <span style={{ color: '#999' }}>机审状态：</span>
                  {renderStatusTag(record.machineStatus, {
                    '违规': 'red',
                    '疑似违规': 'orange',
                    '通过': 'green',
                  })}
                </div>
                <div>
                  <span style={{ color: '#999' }}>审核人：</span>
                  {record.reviewer}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ color: '#999' }}>文件地址：</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{record.fileUrl.slice(0, 40)}...</span>
                  <CopyOutlined style={{ color: '#999', cursor: 'pointer', marginLeft: 4 }} onClick={() => copyToClipboard(record.fileUrl)} />
                </div>
                <div>
                  <span style={{ color: '#999' }}>年龄分级：</span>
                  <Tag bordered>{record.ageRating}</Tag>
                </div>
                <div>
                  <span style={{ color: '#999' }}>通知状态：</span>
                  {renderStatusTag(record.notifyStatus, {
                    '已通知': 'success',
                    '未通知': 'default',
                    '通知失败': 'error',
                  })}
                </div>
                <div>
                  <span style={{ color: '#999' }}>创建时间：</span>
                  {record.ticketCreateTime}
                </div>
                <div>
                  <span style={{ color: '#999' }}>审核标签：</span>
                  {record.auditLabel ? <Tag bordered={false} color="red">{record.auditLabel}</Tag> : '-'}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div style={{ textAlign: 'right', paddingRight: 16, paddingBottom: 16 }}>
        <Pagination
          current={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          showSizeChanger
          showQuickJumper
          pageSizeOptions={[10, 20, 50, 100]}
          onChange={onPageChange}
          onShowSizeChange={onPageChange}
          showTotal={() => pagination.showTotal}
        />
      </div>
    </div>
  );
}
