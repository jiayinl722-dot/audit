import { Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ALL_COLUMNS, getCellValue, type ColumnDef } from './columns';
import type { ViolationRecord } from '../../mock/violation';

interface ViolationTableProps {
  data: ViolationRecord[];
  loading: boolean;
  visibleColumns: ColumnDef[];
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

export default function ViolationTable({
  data,
  loading,
  visibleColumns,
  selectedRowKeys,
  onSelectionChange,
  onAction,
  pagination,
  onPageChange,
}: ViolationTableProps) {
  // 构建序号列（固定左侧，不在列配置中）
  const indexColumn: ColumnsType<ViolationRecord>[0] = {
    title: '序号',
    key: '__index__',
    width: 60,
    fixed: 'left',
    render: (_value, _record, index) => {
      return (pagination.current - 1) * pagination.pageSize + index + 1;
    },
  };

  // 构建动态数据列
  const dataColumns: ColumnsType<ViolationRecord> = visibleColumns.map((col) => {
    if (col.key === 'action') {
      return {
        title: col.title,
        key: col.key,
        width: col.width,
        fixed: 'right' as const,
        render: (_value, record) => (
          <a onClick={() => onAction(record)} style={{ fontSize: 13, color: '#1677ff' }}>
            详情
          </a>
        ),
      };
    }
    return {
      title: col.title,
      dataIndex: col.key,
      key: col.key,
      width: col.width,
      ellipsis: col.ellipsis !== false,
      render: (_value, record) => getCellValue(record, col.key),
    };
  });

  const columns: ColumnsType<ViolationRecord> = [indexColumn, ...dataColumns];

  return (
    <Table<ViolationRecord>
      rowKey="id"
      columns={columns}
      dataSource={data}
      loading={loading}
      scroll={{ x: 'max-content', y: 520 }}
      size="small"
      bordered
      rowSelection={{
        selectedRowKeys,
        onChange: (keys, rows) => onSelectionChange(keys as string[], rows),
        columnWidth: 48,
        fixed: 'left' as const,
      }}
      pagination={{
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        showSizeChanger: true,
        showQuickJumper: true,
        pageSizeOptions: [10, 20, 50, 100],
        onChange: onPageChange,
        onShowSizeChange: onPageChange,
        showTotal: () => pagination.showTotal,
        size: 'default',
        style: { textAlign: 'right', paddingRight: 16, paddingBottom: 16 },
      }}
    />
  );
}
