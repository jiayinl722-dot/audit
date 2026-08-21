export interface ClaimResult {
  success: boolean;
  ticketId: string;
  reason?: string;
}

/**
 * 模拟认领工单接口
 * 约 90% 成功，10% 失败（模拟"已被他人认领"或"工单状态不允许"）
 */
export function claimTickets(ticketIds: string[]): Promise<ClaimResult[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results: ClaimResult[] = ticketIds.map((id) => {
        const rand = Math.random();
        if (rand < 0.9) {
          return { success: true, ticketId: id };
        } else if (rand < 0.95) {
          return { success: false, ticketId: id, reason: '已被他人认领' };
        } else {
          return { success: false, ticketId: id, reason: '工单状态不允许认领' };
        }
      });
      resolve(results);
    }, 800);
  });
}
