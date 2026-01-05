export type NotificationType =
  | "investment_confirmed"
  | "project_update"
  | "new_message";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  projectId: string;
  projectName: string;
}
