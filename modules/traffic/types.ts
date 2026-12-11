export const TRACKED_PAGES = ["HOME", "LOGIN", "REGISTER", "PUBLIC_FORM"] as const;

export const FORM_TRAFFIC_WINDOW_DAYS = 30;

export type TrackedPage = (typeof TRACKED_PAGES)[number];

export type PageTraffic = {
  page: TrackedPage;
  visits: number;
  visitors: number;
};

export type TrafficDayRow = {
  day: string;
  count: number;
};

export type DemoUsage = {
  logins: number;
  visitors: number;
  loginsByDay: TrafficDayRow[];
};

export type TrafficStats = {
  totalVisits: number;
  uniqueVisitors: number;
  returningVisitors: number;
  byPage: PageTraffic[];
  visitsByDay: TrafficDayRow[];
  visitorsByDay: TrafficDayRow[];
  demo: DemoUsage;
};

export type FormTrafficDTO = {
  views: number;
  uniqueVisitors: number;
  responses: number;
  responseRate: number | null;
  windowDays: number;
};
