export const TRACKED_PAGES = ["LOGIN", "REGISTER"] as const;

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

export type TrafficStats = {
  totalVisits: number;
  uniqueVisitors: number;
  returningVisitors: number;
  byPage: PageTraffic[];
  visitsByDay: TrafficDayRow[];
  visitorsByDay: TrafficDayRow[];
};
