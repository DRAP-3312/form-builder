export type DailyActivity = {
  date: string;
  count: number;
};

export type AdminOverviewDTO = {
  totalUsers: number;
  bannedUsers: number;
  newUsersLast7Days: number;
  totalForms: number;
  publishedForms: number;
  totalSubmissions: number;
  registrationsPerDay: DailyActivity[];
  submissionsPerDay: DailyActivity[];
};

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  isBanned: boolean;
  banReason: string | null;
  createdAt: string;
  lastActiveAt: string | null;
  formCount: number;
  publishedCount: number;
  submissionCount: number;
};

export type AdminUserPageDTO = {
  users: AdminUserDTO[];
  total: number;
  page: number;
  totalPages: number;
  query: string;
};

export type AdminActionResult = {
  message?: string;
};

export type UserListQuery = {
  query: string;
  page: number;
};
