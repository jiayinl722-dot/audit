import { Popover, Button, Checkbox, Typography } from 'antd';
import { LockOutlined, SettingOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ALL_COLUMNS } from '../../pages/ViolationManage/columns';
import type { ColumnSetting } from '../../hooks/useColumnSetting';

const { Text } = Typography;

interface ColumnSettingPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setting: ColumnSetting;
  onToggle: (key: string) => void;
  onReset: () => void;
  onSetAllVisible: (visible: boolean) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

function SortableItem({
  item,
  colDef,
  onToggle,
}: {
  item: { key: string; visible: boolean };
  colDef: { title: string; width: number; locked?: boolean };
  onToggle: (key: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.key,
    disabled: colDef.locked,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        padding: '6px 8px',
        background: isDragging ? '#e6f4ff' : '#fff',
        borderRadius: 4,
        cursor: colDef.locked ? 'not-allowed' : 'grab',
      }}
    >
      <span
        {...attributes}
        {...listeners}
        style={{
          cursor: colDef.locked ? 'not-allowed' : 'grab',
          color: colDef.locked ? '#d9d9d9' : '#bbb',
          fontSize: 14,
          marginRight: 6,
          width: 16,
          display: 'inline-block',
        }}
      >
        {colDef.locked ? <LockOutlined /> : '⋮⋮'}
      </span>
      <Checkbox checked={item.visible} onChange={() => onToggle(item.key)}>
        <span style={{ fontSize: 13 }}>{colDef.title}</span>
      </Checkbox>
    </div>
  );
}

export default function ColumnSettingPopover({
  open,
  onOpenChange,
  setting,
  onToggle,
  onReset,
  onSetAllVisible,
  onReorder,
}: ColumnSettingPopoverProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = setting.items.findIndex((item) => item.key === active.id);
    const newIndex = setting.items.findIndex((item) => item.key === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(oldIndex, newIndex);
  };

  const visibleCount = setting.items.filter((item) => item.visible).length;
  const totalCount = setting.items.length;

  const colDefMap = new Map(ALL_COLUMNS.map((c) => [c.key, c]));

  const content = (
    <div style={{ width: 260 }}>
      {/* 顶部：全选 + 计数 + 重置 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 4px 8px',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Checkbox
          checked={visibleCount === totalCount}
          indeterminate={visibleCount > 0 && visibleCount < totalCount}
          onChange={(e) => onSetAllVisible(e.target.checked)}
        >
          <span style={{ fontSize: 13 }}>全选</span>
        </Checkbox>
        <Text type="secondary" style={{ fontSize: 13, marginLeft: 'auto', marginRight: 16 }}>
          {visibleCount}/{totalCount}
        </Text>
        <a style={{ fontSize: 13 }} onClick={onReset}>
          重置
        </a>
      </div>
      {/* 列列表 */}
      <div style={{ maxHeight: 360, overflowY: 'auto', marginTop: 4 }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={setting.items.map((item) => item.key)}
            strategy={verticalListSortingStrategy}
          >
            {setting.items.map((item) => {
              const colDef = colDefMap.get(item.key);
              if (!colDef) return null;
              return (
                <SortableItem
                  key={item.key}
                  item={item}
                  colDef={colDef}
                  onToggle={onToggle}
                />
              );
            })}
          </SortableContext>
        </DndContext>
      </div>
      {/* 底部确定 */}
      <div
        style={{
          textAlign: 'right',
          marginTop: 8,
          paddingTop: 8,
          borderTop: '1px solid #f0f0f0',
        }}
      >
        <Button type="primary" size="small" onClick={() => onOpenChange(false)}>
          确定
        </Button>
      </div>
    </div>
  );

  return (
    <Popover
      open={open}
      onOpenChange={onOpenChange}
      content={content}
      trigger="click"
      placement="bottomRight"
      arrow={{ pointAtCenter: false }}
    >
      <Button icon={<SettingOutlined />}>列显示配置</Button>
    </Popover>
  );
}

