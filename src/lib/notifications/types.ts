export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  href?: string;
  read: boolean;
}
