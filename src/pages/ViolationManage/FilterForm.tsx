import { Form, Input, Select, DatePicker, Button, Space, Row, Col } from 'antd';
import { SearchOutlined, ReloadOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { RangePicker } = DatePicker;

interface FilterFormProps {
  onSearch: (values: Record<string, any>) => void;
  onReset: () => void;
}

export default function FilterForm({ onSearch, onReset }: FilterFormProps) {
  const [form] = Form.useForm();
  const [collapsed, setCollapsed] = useState(true);
  const [formValues, setFormValues] = useState<Record<string, any>>({});

  const handleSearch = () => {
    const values = form.getFieldsValue();
    setFormValues(values);
    onSearch(values);
  };

  const handleReset = () => {
    form.resetFields();
    setFormValues({});
    onReset();
  };

  const fields = [
    { name: 'taskId', label: '任务ID', type: 'input' },
    { name: 'ticketId', label: '工单ID', type: 'input' },
    { name: 'mediaId', label: '媒资ID', type: 'input' },
    { name: 'bundleId', label: 'Bundle ID', type: 'input' },
    { name: 'contentProvider', label: '内容商', type: 'select', options: [
      'ITN Studios', 'Allen Media TV+', 'Amagi TV+', 'The Asylum', 'Radial Entertainment', 'FilmRise', 'Millennium Media', 'Voltage Pictures',
    ] },
    { name: 'mediaTitle', label: '媒资标题', type: 'input' },
    { name: 'machineStatus', label: '机审状态', type: 'select', options: ['违规', '疑似违规', '通过'] },
    { name: 'machineRiskReason', label: '机审风险原因', type: 'select', options: ['血腥画面', '暴力场景', '低俗内容', '恐怖画面', '敏感词', '版权侵权'] },
    { name: 'reviewer', label: '审核人', type: 'input' },
    { name: 'humanStatus', label: '人审状态', type: 'select', options: ['已审核', '待审核', '审核中'] },
    { name: 'auditResult', label: '审核结果', type: 'select', options: ['违规', '疑似违规', '合规'] },
    { name: 'auditLabel', label: '审核标签', type: 'select', options: ['重度暴力血腥', '重度色情低俗', '中度暴力', '轻度恐怖', '涉政敏感', '版权问题'] },
    { name: 'notifyStatus', label: '通知状态', type: 'select', options: ['已通知', '未通知', '通知失败'] },
    { name: 'ageRating', label: '年龄分级', type: 'select', options: ['12', '18', '21'] },
    { name: 'syncMediaLib', label: '是否同步媒资库', type: 'select', options: ['是', '否'] },
    { name: 'distributeSuggestion', label: '分发建议', type: 'select', options: ['下线处理', '人工复审', '自动通过', '转人工质检'] },
    { name: 'taskCreator', label: '任务发起人', type: 'input' },
    { name: 'taskCreateTime', label: '任务创建时间', type: 'dateRange' },
    { name: 'taskUpdateTime', label: '任务更新时间', type: 'dateRange' },
    { name: 'ticketCreateTime', label: '工单创建时间', type: 'dateRange' },
    { name: 'ticketUpdateTime', label: '工单更新时间', type: 'dateRange' },
  ];

  const visibleFields = collapsed ? fields.slice(0, 4) : fields;

  return (
    <div
      style={{
        background: '#fff',
        padding: '16px 16px 0',
        marginBottom: 12,
        borderRadius: 4,
      }}
    >
      <Form form={form} layout="inline" style={{ display: 'block' }}>
        <Row gutter={[16, 12]}>
          {visibleFields.map((field) => (
            <Col key={field.name} span={6}>
              <Form.Item name={field.name} label={field.label} style={{ marginBottom: 16 }}>
                {field.type === 'input' && <Input allowClear placeholder={`请输入`} style={{ width: '100%' }} />}
                {field.type === 'select' && (
                  <Select allowClear placeholder="请选择" style={{ width: '100%' }} options={field.options?.map((o) => ({ label: o, value: o }))} />
                )}
                {field.type === 'dateRange' && <RangePicker style={{ width: '100%' }} />}
              </Form.Item>
            </Col>
          ))}
          <Col span={6}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="link" onClick={() => setCollapsed(!collapsed)}>
                {collapsed ? '展开' : '收起'}
                {collapsed ? <DownOutlined /> : <UpOutlined />}
              </Button>
            </Space>
          </Col>
        </Row>
      </Form>
    </div>
  );
}
