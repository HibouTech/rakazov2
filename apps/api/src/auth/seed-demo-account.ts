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
        data: { name: "Marina Alves", labs: ["mail", "calendar", "board", "collections"] },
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
      await seedHRedeExample(prisma, userId);
    });
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

const SEED_MARK = "h-rede-seed";
const SAMPLE = {
  name: "Envio de propostas",
  color: "#0D0D0D::h_c-credito",
  line: "Quer enviar 3 propostas",
  description: "need|Aguardando você para enviar 3 propostas à UY3|Dias úteis, 09:00",
};
/** Previous seed copies, matched by the color the seed wrote. A later agent with another color stays. */
const RETIRED = [
  { name: "Relatório de parceiros", color: "#0D0D0D::h_a5" },
  { name: "Conciliação Celcoin", color: "#0D0D0D::h_a7" },
  { name: "Resumo do dia", color: "#0D0D0D::h_a4" },
  { name: "Carteira de aplicações", color: "#0D0D0D::h_c-invest" },
  { name: "Agenda de turmas", color: "#0D0D0D::h_c-educa" },
  { name: "Renovação de apólices", color: "#0D0D0D::h_c-seguros" },
] as const;

const DAY_BRIEF = {
  hello: "Bom dia, Marina.",
  lede: "Uma coisa precisa de você.",
  proposals: [
    { id: "Proposta 0412", line: "Linha Exemplo A", amount: "R$ 18.400,00" },
    { id: "Proposta 0415", line: "Linha Exemplo A", amount: "R$ 9.750,00" },
    { id: "Proposta 0419", line: "Linha Exemplo B", amount: "R$ 4.200,00" },
  ],
  source: "Núcleo de dados",
  loaded: "Carga 01/12/2026",
};

type DemoDb = ReturnType<typeof createDb>["prisma"];

function seedOwned(bot: { name: string; color: string; instructions: string }): boolean {
  if (bot.instructions === SEED_MARK) return Boolean(1);
  return RETIRED.some(
    (item) => item.name === bot.name && item.color === bot.color && bot.instructions === "",
  );
}

async function seedHRedeExample(prisma: DemoDb, userId: string) {
  const host = await prisma.bot.findFirst({ where: { userId, name: ASSISTANT, archivedAt: null } });
  if (!host) return;
  const spaceId = host.spaceId;
  const live = await prisma.bot.findMany({
    where: { userId, spaceId, archivedAt: null },
    select: { id: Boolean(1), name: Boolean(1), color: Boolean(1), instructions: Boolean(1) },
  });
  const retire = live
    .filter((bot) => bot.name !== SAMPLE.name && seedOwned(bot))
    .map((bot) => bot.id);
  if (retire.length > 0) {
    await prisma.bot.updateMany({
      where: { id: { in: retire } },
      data: { archivedAt: new Date() },
    });
  }
  const ownedSample = live.find(
    (bot) =>
      bot.name === SAMPLE.name &&
      (bot.instructions === SEED_MARK || (bot.instructions === "" && bot.color === SAMPLE.color)),
  );
  let sampleId = ownedSample?.id;
  if (ownedSample) {
    await prisma.bot.update({
      where: { id: ownedSample.id },
      data: {
        color: SAMPLE.color,
        description: SAMPLE.description,
        instructions: SEED_MARK,
      },
    });
  } else if (!live.some((bot) => bot.name === SAMPLE.name)) {
    const created = await prisma.bot.create({
      data: {
        spaceId,
        userId,
        name: SAMPLE.name,
        color: SAMPLE.color,
        description: SAMPLE.description,
        instructions: SEED_MARK,
        thread: { create: { spaceId, userId } },
      },
      select: { id: Boolean(1), thread: { select: { id: Boolean(1) } } },
    });
    sampleId = created.id;
    if (created.thread) {
      await prisma.message.create({
        data: {
          threadId: created.thread.id,
          seq: 0,
          role: "bot",
          blocks: [{ kind: "text", text: SAMPLE.line }],
        },
      });
      await prisma.thread.update({
        where: { id: created.thread.id },
        data: { nextMessageSeq: 1 },
      });
    }
  }
  if (sampleId) {
    const thread = await prisma.thread.findUnique({ where: { botId: sampleId } });
    if (thread) {
      const rows = await prisma.message.findMany({
        where: { threadId: thread.id },
        orderBy: { seq: "asc" },
        take: 2,
        select: { id: Boolean(1), role: Boolean(1) },
      });
      const spoke = rows.some((row) => row.role === "user");
      if (!spoke && rows.length === 0) {
        await prisma.message.create({
          data: {
            threadId: thread.id,
            seq: 0,
            role: "bot",
            blocks: [{ kind: "text", text: SAMPLE.line }],
          },
        });
        await prisma.thread.update({ where: { id: thread.id }, data: { nextMessageSeq: 1 } });
      } else if (!spoke && rows.length === 1 && rows[0]?.role === "bot") {
        await prisma.message.update({
          where: { id: rows[0].id },
          data: { blocks: [{ kind: "text", text: SAMPLE.line }] },
        });
      }
    }
  }
  const thread = await prisma.thread.findUnique({ where: { botId: host.id } });
  if (thread) {
    const text = `Uma coisa precisa de você.\nh-rede-day\n${JSON.stringify(DAY_BRIEF)}`;
    const rows = await prisma.message.findMany({
      where: { threadId: thread.id },
      select: { id: Boolean(1), role: Boolean(1), blocks: Boolean(1) },
    });
    const spoke = rows.some((row) => row.role === "user");
    if (!spoke) {
      const day = rows.find((row) => JSON.stringify(row.blocks).includes("h-rede-day"));
      if (day) {
        await prisma.message.update({
          where: { id: day.id },
          data: { blocks: [{ kind: "text", text }] },
        });
      } else if (rows.length === 0) {
        await prisma.message.create({
          data: {
            threadId: thread.id,
            seq: 0,
            role: "bot",
            botId: host.id,
            blocks: [{ kind: "text", text }],
          },
        });
        await prisma.thread.update({ where: { id: thread.id }, data: { nextMessageSeq: 1 } });
      }
    }
  }
  const mailboxId = sampleId ?? host.id;
  {
    const address = await prisma.botEmailAddress.findUnique({ where: { name: "resumo-exemplo" } });
    if (address && address.botId !== mailboxId) {
      await prisma.botEmailMessage.updateMany({
        where: { botId: address.botId },
        data: { botId: mailboxId },
      });
    }
    await prisma.botEmailAddress.upsert({
      where: { name: "resumo-exemplo" },
      create: { name: "resumo-exemplo", botId: mailboxId },
      update: { botId: mailboxId },
    });
    const letters = await prisma.botEmailMessage.count({ where: { botId: mailboxId } });
    if (letters === 0) {
      const samples = [
        [
          "exemplo-1",
          "Parceiro Exemplo Sul",
          "Proposta 0412 precisa de resposta",
          "A Linha Exemplo A está pronta para revisão. Exemplo.",
        ],
        [
          "exemplo-2",
          "Parceiro Exemplo Norte",
          "Boleto de exemplo",
          "O boleto fica preparado. Você executa. Exemplo.",
        ],
        [
          "exemplo-3",
          "Parceiro Exemplo Leste",
          "Fechamento de novembro",
          "R$ 38,2 mi em propostas de exemplo.",
        ],
      ] as const;
      for (const [key, fromName, subject, body] of samples) {
        await prisma.botEmailMessage.create({
          data: {
            spaceId,
            botId: mailboxId,
            key,
            fromAddress: "parceiro@example.com",
            fromName,
            verified: Boolean(0),
            to: ["resumo-exemplo@example.com"],
            subject,
            text: body,
            threadId: key,
          },
        });
      }
    }
  }
  const board =
    (await prisma.board.findUnique({ where: { spaceId } })) ??
    (await prisma.board.create({
      data: { spaceId, name: "Quadro de exemplo", ticketPrefix: "EX" },
    }));
  const tickets = await prisma.ticket.count({ where: { boardId: board.id } });
  if (tickets === 0) {
    await prisma.ticket.createMany({
      data: [
        {
          boardId: board.id,
          spaceId,
          number: 1,
          title: "Revisar propostas de exemplo",
          status: "todo",
          createdByUserId: userId,
        },
        {
          boardId: board.id,
          spaceId,
          number: 2,
          title: "Conferir TEDs de exemplo",
          status: "doing",
          createdByUserId: userId,
        },
        {
          boardId: board.id,
          spaceId,
          number: 3,
          title: "Fechamento de novembro",
          status: "done",
          createdByUserId: userId,
        },
      ],
    });
    await prisma.board.update({ where: { id: board.id }, data: { nextNumber: 4 } });
  }
  const listed = await prisma.collection.findFirst({
    where: { spaceId, name: "Propostas de exemplo", archivedAt: null },
  });
  if (!listed) {
    const collection = await prisma.collection.create({
      data: {
        spaceId,
        name: "Propostas de exemplo",
        createdByUserId: userId,
        fields: [{ id: "title", name: "Título", type: "text", primary: Boolean(1) }],
        views: [{ id: "list", name: "Lista", type: "list" }],
      },
    });
    for (const title of ["Proposta 0412 · Linha Exemplo A", "Proposta 0419 · Linha Exemplo B"]) {
      await prisma.collectionRecord.create({
        data: {
          collectionId: collection.id,
          spaceId,
          createdByUserId: userId,
          values: { title },
        },
      });
    }
  }
  const calendar = await prisma.collection.findFirst({
    where: { spaceId, kind: "calendar", archivedAt: null },
  });
  const calendarId =
    calendar?.id ??
    (
      await prisma.collection.create({
        data: {
          spaceId,
          name: "Agenda",
          kind: "calendar",
          createdByUserId: userId,
          fields: [
            { id: "title", name: "Title", type: "text", primary: Boolean(1), required: Boolean(1) },
            { id: "notes", name: "Notes", type: "text" },
          ],
          views: [{ id: "calendar", name: "Calendar", type: "calendar" }],
        },
      })
    ).id;
  const events = await prisma.collectionRecord.count({ where: { collectionId: calendarId } });
  if (events === 0) {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    start.setHours(8, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    await prisma.collectionRecord.create({
      data: {
        collectionId: calendarId,
        spaceId,
        createdByUserId: userId,
        startsAt: start,
        endsAt: end,
        values: { title: "Agenda de turmas", notes: "Exemplo. Amanhã, 08:00." },
      },
    });
  }
  const routines = await prisma.routine.count({ where: { spaceId, userId } });
  if (routines === 0 && sampleId) {
    await prisma.routine.create({
      data: {
        spaceId,
        userId,
        botId: sampleId,
        name: "Resumo do dia",
        prompt: "Separe os e-mails de exemplo que pedem resposta. Não envie nada.",
        crons: ["0 7 * * 1-5"],
        timezone: "America/Sao_Paulo",
        active: Boolean(1),
      },
    });
  }
}
