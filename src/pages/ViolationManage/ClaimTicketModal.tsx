import { Modal, Table, message, Typography, Button } from 'antd';
import { useState } from 'react';
import { claimTickets, type ClaimResult } from '../../services/ticket';

const { Text } = Typography;

interface ClaimTicketModalProps {
  open: boolean;
  selectedCount: number;
  selectedTicketIds: string[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function ClaimTicketModal({
  open,
  selectedCount,
  selectedTicketIds,
  onClose,
  onSuccess,
}: ClaimTicketModalProps) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ClaimResult[] | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setResults(null);
    try {
      const res = await claimTickets(selectedTicketIds);
      setResults(res);
      const successCount = res.filter((r) => r.success).length;
      const failCount = res.length - successCount;

      if (failCount === 0) {
        message.success(`成功认领 ${successCount} 条工单`);
        onClose();
        onSuccess();
      } else if (successCount > 0) {
        message.warning(`成功 ${successCount} 条，失败 ${failCount} 条`);
        onSuccess();
      } else {
        message.error(`认领失败，共 ${failCount} 条`);
      }
    } catch {
      message.error('认领失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setResults(null);
    onClose();
  };

  const columns = [
    {
      title: '工单ID',
      dataIndex: 'ticketId',
      key: 'ticketId',
      width: 120,
    },
    {
      title: '结果',
      dataIndex: 'success',
      key: 'success',
      width: 80,
      render: (success: boolean) =>
        success ? (
          <Text type="success">成功</Text>
        ) : (
          <Text type="danger">失败</Text>
        ),
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      render: (reason?: string) => reason || '-',
    },
  ];

  return (
    <Modal
      title={results ? '认领结果明细' : '确认认领工单'}
      open={open}
      onCancel={handleClose}
      footer={
        results
          ? [
              <Button key="close" onClick={handleClose}>
                关闭
              </Button>,
            ]
          : [
              <Button key="cancel" onClick={handleClose}>
                取消
              </Button>,
              <Button
                key="confirm"
                type="primary"
                loading={loading}
                onClick={handleConfirm}
              >
                确认认领
              </Button>,
            ]
      }
      width={results ? 520 : 420}
    >
      {results ? (
        <Table
          dataSource={results}
          columns={columns}
          rowKey="ticketId"
          size="small"
          pagination={false}
          scroll={{ y: 300 }}
        />
      ) : (
        <Text style={{ fontSize: 14 }}>
          确认认领所选 <Text strong>{selectedCount}</Text> 条工单？认领后工单将归属于你，可在「我的工单」中处理。
        </Text>
      )}
    </Modal>
  );
}
