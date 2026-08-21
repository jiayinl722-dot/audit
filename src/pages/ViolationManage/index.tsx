import { useState, useMemo, useCallback } from 'react';
import { Tabs, Button, Space, Radio, message } from 'antd';
import {
  TableOutlined,
  AppstoreOutlined,
  NotificationOutlined,
  DisconnectOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { mockData, type ViolationRecord } from '../../mock/violation';
import FilterForm from './FilterForm';
import ViolationTable from './ViolationTable';
import ViolationCard from './ViolationCard';
import ClaimTicketModal from './ClaimTicketModal';
import ColumnSettingPopover from '../../components/ColumnSettingDrawer';
import { useColumnSetting } from '../../hooks/useColumnSetting';

export default function ViolationManage() {
  const [activeTab, setActiveTab] = useState<'vod' | 'live'>('vod');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [searchValues, setSearchValues] = useState<Record<string, any>>({});
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<ViolationRecord[]>([]);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [columnDrawerOpen, setColumnDrawerOpen] = useState(false);

  const columnSetting = useColumnSetting(activeTab);

  // 过滤数据
  const filteredData = useMemo(() => {
    let result = mockData;
    // 简单过滤——只过滤文本字段
    const filterField = (field: string, value: any) => {
      if (value === undefined || value === null || value === '') return;
      result = result.filter((item) => {
        const val = (item as any)[field];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(String(value).toLowerCase());
      });
    };

    const textFields = ['taskId', 'ticketId', 'mediaId', 'bundleId', 'contentProvider', 'mediaTitle', 'reviewer', 'taskCreator'];
    textFields.forEach((field) => filterField(field, searchValues[field]));

    const selectFields = ['machineStatus', 'machineRiskReason', 'humanStatus', 'auditResult', 'auditLabel', 'notifyStatus', 'ageRating', 'syncMediaLib', 'distributeSuggestion'];
    selectFields.forEach((field) => filterField(field, searchValues[field]));

    return result;
  }, [searchValues]);

  const total = filteredData.length;

  // 分页数据
  const pageData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const showTotalText = `显示第 ${total === 0 ? 0 : (currentPage - 1) * pageSize + 1} 至 ${Math.min(currentPage * pageSize, total)} 项结果，共 ${total} 项`;

  const handleSearch = useCallback((values: Record<string, any>) => {
    setLoading(true);
    setSearchValues(values);
    setCurrentPage(1);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setTimeout(() => setLoading(false), 300);
  }, []);

  const handleReset = useCallback(() => {
    setLoading(true);
    setSearchValues({});
    setCurrentPage(1);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setTimeout(() => setLoading(false), 300);
  }, []);

  const handlePageChange = useCallback((page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
    setSelectedRows([]);
  }, []);

  const handleSelectionChange = useCallback((keys: string[], rows: ViolationRecord[]) => {
    setSelectedRowKeys(keys);
    // 维护全部选中行
    const rowMap = new Map<string, ViolationRecord>();
    selectedRows.forEach((r) => rowMap.set(r.id, r));
    rows.forEach((r) => rowMap.set(r.id, r));
    const newRows = Array.from(rowMap.values()).filter((r) => keys.includes(r.id));
    setSelectedRows(newRows);
  }, [selectedRows]);

  const handleClaim = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先勾选要认领的工单');
      return;
    }
    setClaimModalOpen(true);
  }, [selectedRowKeys]);

  const handleClaimSuccess = useCallback(() => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setClaimModalOpen(false);
    message.info('认领后可在「我的工单」中查看');
  }, []);

  const handleNotifyOffline = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先勾选要通知下线的工单');
      return;
    }
    message.success(`已通知下线 ${selectedRowKeys.length} 条`);
    setSelectedRowKeys([]);
    setSelectedRows([]);
  }, [selectedRowKeys]);

  const handleOffline = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先勾选要下线的工单');
      return;
    }
    message.success(`已下线 ${selectedRowKeys.length} 条`);
    setSelectedRowKeys([]);
    setSelectedRows([]);
  }, [selectedRowKeys]);

  const handleAction = useCallback((record: ViolationRecord) => {
    message.info(`查看工单 ${record.ticketId} 详情`);
  }, []);

  const selectedTicketIds = selectedRows.map((r) => r.ticketId);

  return (
    <div>
      <FilterForm onSearch={handleSearch} onReset={handleReset} />

      <div style={{ background: '#fff', borderRadius: 4, padding: 0 }}>
        {/* Tab + 工具栏 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as 'vod' | 'live')}
            items={[
              { key: 'vod', label: 'VOD' },
              { key: 'live', label: 'LIVE' },
            ]}
            style={{ marginBottom: 0 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Radio.Group
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              size="small"
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="table">
                <TableOutlined />
                <span style={{ marginLeft: 4 }}>表格</span>
              </Radio.Button>
              <Radio.Button value="card">
                <AppstoreOutlined />
                <span style={{ marginLeft: 4 }}>卡片</span>
              </Radio.Button>
            </Radio.Group>
          </div>
        </div>

        {/* 操作按钮行 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Space size={8}>
            <Button
              icon={<NotificationOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={handleNotifyOffline}
            >
              通知下线
              {selectedRowKeys.length > 0 && ` (${selectedRowKeys.length})`}
            </Button>
            <Button
              icon={<DisconnectOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={handleOffline}
            >
              下线
              {selectedRowKeys.length > 0 && ` (${selectedRowKeys.length})`}
            </Button>
            <Button
              type="default"
              icon={<TeamOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={handleClaim}
              style={
                selectedRowKeys.length > 0
                  ? { borderColor: '#1677ff', color: '#1677ff' }
                  : undefined
              }
            >
              认领工单
              {selectedRowKeys.length > 0 && ` (${selectedRowKeys.length})`}
            </Button>
          </Space>
          <ColumnSettingPopover
            open={columnDrawerOpen}
            onOpenChange={setColumnDrawerOpen}
            setting={columnSetting.setting}
            onToggle={columnSetting.toggleVisible}
            onReset={columnSetting.reset}
            onSetAllVisible={columnSetting.setAllVisible}
            onReorder={columnSetting.reorder}
          />
        </div>

        {/* 表格 / 卡片 */}
        {viewMode === 'table' ? (
          <ViolationTable
            data={pageData}
            loading={loading}
            visibleColumns={columnSetting.visibleColumns}
            selectedRowKeys={selectedRowKeys}
            onSelectionChange={handleSelectionChange}
            onAction={handleAction}
            pagination={{
              current: currentPage,
              pageSize,
              total,
              showTotal: showTotalText,
            }}
            onPageChange={handlePageChange}
          />
        ) : (
          <ViolationCard
            data={pageData}
            loading={loading}
            selectedRowKeys={selectedRowKeys}
            onSelectionChange={handleSelectionChange}
            onAction={handleAction}
            pagination={{
              current: currentPage,
              pageSize,
              total,
              showTotal: showTotalText,
            }}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      <ClaimTicketModal
        open={claimModalOpen}
        selectedCount={selectedTicketIds.length}
        selectedTicketIds={selectedTicketIds}
        onClose={() => setClaimModalOpen(false)}
        onSuccess={handleClaimSuccess}
      />

    </div>
  );
}
