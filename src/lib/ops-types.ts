export type OpsRole = "admin" | "seller";

export type OpsUser = {
  id: string;
  username: string;
  role: OpsRole;
  createdAt: string;
  createdBy: string;
};
