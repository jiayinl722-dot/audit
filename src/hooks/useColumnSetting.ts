import { useState, useEffect, useCallback } from 'react';
import { ALL_COLUMNS, DEFAULT_VISIBLE_KEYS, type ColumnDef } from '../pages/ViolationManage/columns';

export interface ColumnSettingItem {
  key: string;
  visible: boolean;
}

export interface ColumnSetting {
  version: number;
  items: ColumnSettingItem[];
}

const VERSION = 1;

function getStorageKey(tab: string): string {
  return `violation:columns:${tab.toLowerCase()}`;
}

/**
 * 从 localStorage 读取列配置，与最新列定义做 diff:
 * - 新增的列追加到末尾，默认显示
 * - 已删除的列自动剔除
 */
function loadSetting(tab: string): ColumnSetting {
  const storageKey = getStorageKey(tab);
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as ColumnSetting;
      if (parsed.version === VERSION && parsed.items) {
        const validKeys = new Set(ALL_COLUMNS.map((c) => c.key));
        const filtered = parsed.items.filter((item) => validKeys.has(item.key));
        const existingKeys = new Set(filtered.map((item) => item.key));
        // 补充新增列
        for (const col of ALL_COLUMNS) {
          if (!existingKeys.has(col.key)) {
            const defaultVisible = DEFAULT_VISIBLE_KEYS.includes(col.key);
            filtered.push({ key: col.key, visible: defaultVisible });
          }
        }
        return { version: VERSION, items: filtered };
      }
    }
  } catch {
    // ignore
  }
  // 默认配置
  const defaultItems = ALL_COLUMNS.map((c) => ({
    key: c.key,
    visible: DEFAULT_VISIBLE_KEYS.includes(c.key),
  }));
  return { version: VERSION, items: defaultItems };
}

function saveSetting(tab: string, setting: ColumnSetting) {
  try {
    localStorage.setItem(getStorageKey(tab), JSON.stringify(setting));
  } catch {
    // ignore
  }
}

export function useColumnSetting(tab: string) {
  const [setting, setSetting] = useState<ColumnSetting>(() => loadSetting(tab));

  useEffect(() => {
    const loaded = loadSetting(tab);
    setSetting(loaded);
  }, [tab]);

  const updateSetting = useCallback(
    (updater: (prev: ColumnSetting) => ColumnSetting) => {
      setSetting((prev) => {
        const next = updater(prev);
        saveSetting(tab, next);
        return next;
      });
    },
    [tab]
  );

  const toggleVisible = useCallback(
    (key: string) => {
      updateSetting((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.key === key ? { ...item, visible: !item.visible } : item
        ),
      }));
    },
    [updateSetting]
  );

  const setVisible = useCallback(
    (key: string, visible: boolean) => {
      updateSetting((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.key === key ? { ...item, visible } : item
        ),
      }));
    },
    [updateSetting]
  );

  const reorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateSetting((prev) => {
        const items = [...prev.items];
        const [moved] = items.splice(fromIndex, 1);
        items.splice(toIndex, 0, moved);
        return { ...prev, items };
      });
    },
    [updateSetting]
  );

  const setItems = useCallback(
    (items: ColumnSettingItem[]) => {
      updateSetting((prev) => ({ ...prev, items }));
    },
    [updateSetting]
  );

  const reset = useCallback(() => {
    const defaultItems = ALL_COLUMNS.map((c) => ({
      key: c.key,
      visible: DEFAULT_VISIBLE_KEYS.includes(c.key),
    }));
    setSetting({ version: VERSION, items: defaultItems });
    saveSetting(tab, { version: VERSION, items: defaultItems });
  }, [tab]);

  const selectAll = useCallback(() => {
    updateSetting((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, visible: true })),
    }));
  }, [updateSetting]);

  const setAllVisible = useCallback(
    (visible: boolean) => {
      updateSetting((prev) => ({
        ...prev,
        items: prev.items.map((item) => ({ ...item, visible })),
      }));
    },
    [updateSetting]
  );

  const invertSelection = useCallback(() => {
    updateSetting((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, visible: !item.visible })),
    }));
  }, [updateSetting]);

  // 获取当前可见列的 ColumnDef 数组（按配置顺序）
  const visibleColumns: ColumnDef[] = setting.items
    .filter((item) => item.visible)
    .map((item) => ALL_COLUMNS.find((c) => c.key === item.key))
    .filter(Boolean) as ColumnDef[];

  return {
    setting,
    visibleColumns,
    toggleVisible,
    setVisible,
    reorder,
    setItems,
    reset,
    selectAll,
    setAllVisible,
    invertSelection,
  };
}
