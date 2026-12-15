// Modified for H Rede on 2026-12-15. Based on Rakazo, Apache-2.0.
import { randomUUID } from "node:crypto";
import { createAuth } from "@rakazo/auth";
import { H_REDE_CONCILIACAO } from "@rakazo/core";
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

const EXAMPLE_AGENTS = [
  {
    name: "Envio de propostas",
    color: "#0D0D0D::h_c-credito",
    line: "Quer enviar 3 propostas",
    description:
      "need|Aguardando você para enviar 3 propostas à UY3|Dias úteis, 09:00|idle|Enviou 3 propostas às 09:05",
  },
  {
    name: "Relatório de parceiros",
    color: "#0D0D0D::h_a5",
    line: "Parou: pede login no 365",
    description:
      "hard|Parou às 07:02 · o Microsoft 365 pediu login|Segundas, 07:00|work|Voltou a rodar",
  },
  {
    name: "Conciliação Celcoin",
    color: "#0D0D0D::h_a7",
    line: "Conciliando 86 de 140 TEDs",
    description: "work|Conciliando 86 de 140 TEDs|Agora|work|Conciliando 122 de 140 TEDs",
  },
  {
    name: "Resumo do dia",
    color: "#0D0D0D::h_a4",
    line: "Lendo 41 e-mails",
    description: "work|Lendo 41 e-mails|Dias úteis, 07:00|idle|4 e-mails separados",
  },
  {
    name: "Carteira de aplicações",
    color: "#0D0D0D::h_c-invest",
    line: "Atualizou às 08:10",
    description: "idle|Atualizou às 08:10|Dias úteis, 08:10|idle|Atualizou às 08:10",
  },
  {
    name: "Agenda de turmas",
    color: "#0D0D0D::h_c-educa",
    line: "Amanhã, 08:00",
    description: "idle|Amanhã, 08:00|Amanhã, 08:00|idle|Amanhã, 08:00",
  },
  {
    name: "Renovação de apólices",
    color: "#0D0D0D::h_c-seguros",
    line: "Pausado por você",
    description: "off|Pausado por você|Pausado|off|Pausado por você",
  },
] as const;

const DAY_BRIEF = {
  hello: "Bom dia, Marina.",
  lede: "Duas coisas precisam de você.",
  proposals: [
    { id: "Proposta 0412", line: "Linha Exemplo A", amount: "R$ 18.400,00" },
    { id: "Proposta 0415", line: "Linha Exemplo A", amount: "R$ 9.750,00" },
    { id: "Proposta 0419", line: "Linha Exemplo B", amount: "R$ 4.200,00" },
  ],
  month:
    "E uma boa: o fechamento de novembro chegou. R$ 38,2 mi em propostas, 4,1% acima de outubro.",
  source: "Núcleo de dados",
  loaded: "Carga 01/12/2026",
  running: H_REDE_CONCILIACAO.morning,
  afternoon: {
    hello: "Bom dia, Marina.",
    lede: "Uma coisa precisa de você.",
    slack: "Postar o resumo no Slack?",
    slackSmall: "#repasses-exemplo · Exemplo",
    note: "A Conferência de repasses terminou a primeira rodada: 478 de 480 lançamentos batem. Ela quer avisar o time no Slack.",
    meanwhile:
      "Enquanto isso: as 3 propostas foram para a UY3 às 09:05, o Relatório de parceiros voltou a rodar e o Resumo do dia separou 4 e-mails.",
    running: H_REDE_CONCILIACAO.afternoon,
  },
};

type DemoDb = ReturnType<typeof createDb>["prisma"];

async function seedHRedeExample(prisma: DemoDb, userId: string) {
  const host = await prisma.bot.findFirst({ where: { userId, name: ASSISTANT, archivedAt: null } });
  if (!host) return;
  const spaceId = host.spaceId;
  const keep = new Set<string>([
    ASSISTANT,
    "Conferência de repasses",
    ...EXAMPLE_AGENTS.map((agent) => agent.name),
  ]);
  const live = await prisma.bot.findMany({
    where: { userId, spaceId, archivedAt: null },
    select: { id: Boolean(1), name: Boolean(1) },
  });
  const drop = live.filter((bot) => !keep.has(bot.name)).map((bot) => bot.id);
  if (drop.length > 0) {
    await prisma.bot.updateMany({
      where: { id: { in: drop } },
      data: { archivedAt: new Date() },
    });
  }
  for (const agent of EXAMPLE_AGENTS) {
    const found = await prisma.bot.findFirst({
      where: { userId, spaceId, name: agent.name, archivedAt: null },
    });
    if (found) {
      await prisma.bot.update({
        where: { id: found.id },
        data: { color: agent.color, description: agent.description },
      });
      const thread = await prisma.thread.findUnique({ where: { botId: found.id } });
      if (thread) {
        const rows = await prisma.message.findMany({
          where: { threadId: thread.id },
          orderBy: { seq: "asc" },
          take: 2,
          select: { id: Boolean(1), role: Boolean(1) },
        });
        if (rows.length === 0) {
          await prisma.message.create({
            data: {
              threadId: thread.id,
              seq: 0,
              role: "bot",
              blocks: [{ kind: "text", text: agent.line }],
            },
          });
          await prisma.thread.update({ where: { id: thread.id }, data: { nextMessageSeq: 1 } });
        } else if (rows.length === 1 && rows[0]?.role === "bot") {
          await prisma.message.update({
            where: { id: rows[0].id },
            data: { blocks: [{ kind: "text", text: agent.line }] },
          });
        }
      }
      continue;
    }
    const created = await prisma.bot.create({
      data: {
        spaceId,
        userId,
        name: agent.name,
        color: agent.color,
        description: agent.description,
        thread: { create: { spaceId, userId } },
      },
      select: { thread: { select: { id: Boolean(1) } } },
    });
    if (created.thread) {
      await prisma.message.create({
        data: {
          threadId: created.thread.id,
          seq: 0,
          role: "bot",
          blocks: [{ kind: "text", text: agent.line }],
        },
      });
      await prisma.thread.update({
        where: { id: created.thread.id },
        data: { nextMessageSeq: 1 },
      });
    }
  }
  const createdLater = await prisma.bot.findFirst({
    where: { userId, spaceId, name: "Conferência de repasses", archivedAt: null },
  });
  if (createdLater) {
    await prisma.bot.update({
      where: { id: createdLater.id },
      data: {
        color: "#0D0D0D::h_a1",
        description: "idle|Primeira rodada pronta|Dias úteis, 08:00|need|Quer postar no Slack",
      },
    });
  }
  const thread = await prisma.thread.findUnique({ where: { botId: host.id } });
  if (thread) {
    const text = `Duas coisas precisam de você.\nh-rede-day\n${JSON.stringify(DAY_BRIEF)}`;
    await prisma.message.updateMany({
      where: { threadId: thread.id },
      data: { replyToMessageId: null },
    });
    await prisma.message.deleteMany({ where: { threadId: thread.id } });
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
  const summary = await prisma.bot.findFirst({
    where: { userId, spaceId, name: "Resumo do dia", archivedAt: null },
  });
  if (summary) {
    await prisma.botEmailAddress.upsert({
      where: { name: "resumo-exemplo" },
      create: { name: "resumo-exemplo", botId: summary.id },
      update: { botId: summary.id },
    });
    const letters = await prisma.botEmailMessage.count({ where: { botId: summary.id } });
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
            botId: summary.id,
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
  if (routines === 0 && summary) {
    await prisma.routine.create({
      data: {
        spaceId,
        userId,
        botId: summary.id,
        name: "Resumo do dia",
        prompt: "Separe os e-mails de exemplo que pedem resposta. Não envie nada.",
        crons: ["0 7 * * 1-5"],
        timezone: "America/Sao_Paulo",
        active: Boolean(1),
      },
    });
  }
}
