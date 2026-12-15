// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import { randomUUID } from "node:crypto";
import { createAuth } from "@rakazo/auth";
import { bootstrapUserSpace, createDb, runAsSystem } from "@rakazo/db";

const ASSISTANT = "H";
const BRAND = "#0D0D0D";

/** Creates the shared demo login on boot when DEMO_ACCOUNT_EMAIL is set. Idempotent. */
export async function seedDemoAccount(env: {
  databaseUrl: string;
  demoAccount?: { email: string; password: string } | null;
  authSecret: string;
  authUrl: string;
  webOrigin: string;
}): Promise<void> {
  const account = env.demoAccount;
  if (!account || account.password.length < 16) return;
  const email = account.email.trim().toLowerCase();
  const { prisma, pool } = createDb(env.databaseUrl);
  try {
    await runAsSystem("h rede demo account", async () => {
      const existing = await prisma.user.findUnique({ where: { email } });
      let userId = existing?.id;
      if (!userId) {
        const auth = createAuth(prisma, {
          secret: env.authSecret,
          baseURL: env.authUrl,
          webOrigin: env.webOrigin,
          signupsEnabled: "false",
          signupAllowlist: "",
        });
        const context = await auth.$context;
        const hash = await context.password.hash(account.password);
        userId = randomUUID();
        await prisma.user.create({
          data: {
            id: userId,
            name: "MV",
            email,
            emailVerified: Boolean(1),
            accounts: {
              create: {
                id: randomUUID(),
                accountId: userId,
                providerId: "credential",
                password: hash,
              },
            },
          },
        });
      }
      await prisma.user.update({
        where: { id: userId },
        data: { name: "MV", labs: ["mail", "calendar", "board", "collections"] },
      });
      await bootstrapUserSpace(prisma, { id: userId });
      await prisma.bot.updateMany({
        where: { userId, name: { in: ["Chief", "Assistente H"] } },
        data: { name: ASSISTANT, color: BRAND },
      });
      await prisma.space.updateMany({
        where: { createdByUserId: userId, name: "Personal" },
        data: { name: "Pessoal" },
      });
      await prisma.organization.updateMany({
        where: { name: "Personal", members: { some: { userId } } },
        data: { name: "Pessoal" },
      });
    });
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}
