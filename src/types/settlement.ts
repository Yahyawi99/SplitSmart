export type CreateSettlementInput = {
  groupId: string;
  actorUserId: string;
  fromUserId: string;
  toUserId: string;
  amountCents: number;
  date: Date;
  note?: string | null;
};

export type CreateSettlementRequest = {
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  date: string;
  note: string;
};

export type BalanceSettlement = {
  fromUserId: string;
  toUserId: string;
  amountCents: number;
};
