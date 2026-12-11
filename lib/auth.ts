import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins/admin";
import { DEMO_ACCOUNT_EMAIL } from "@/lib/demo-account";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { buildVisitorHash } from "@/lib/visitor-hash";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  advanced: {
    ipAddress: { ipAddressHeaders: ["x-real-ip", "x-forwarded-for"] },
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          const user = await db.user.update({
            where: { id: session.userId },
            data: { lastLoginAt: session.createdAt },
            select: { email: true },
          });
          if (user.email === DEMO_ACCOUNT_EMAIL) {
            await db.demoLogin.create({
              data: {
                visitorId: buildVisitorHash(
                  env.BETTER_AUTH_SECRET,
                  session.ipAddress ?? "",
                  session.userAgent ?? "",
                ),
              },
            });
          }
        },
      },
    },
  },
  plugins: [admin({ defaultRole: "user", adminRoles: ["admin"] }), nextCookies()],
});
