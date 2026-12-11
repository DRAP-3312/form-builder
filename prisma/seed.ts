import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { env } from "prisma/config";
import { DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_PASSWORD } from "../lib/demo-account";
import { PrismaClient } from "../lib/generated/prisma/client";

const DEMO_NAME = "Cuenta Demo";
const DEMO_SLUG = "demo-registro-de-clientes";
const SUBMISSION_COUNT = 24;
const SPREAD_DAYS = 14;

const CUSTOMER_TYPES = ["Particular", "Empresa", "Institución"];
const SERVICES = ["Consultoría", "Soporte", "Capacitación", "Desarrollo"];
const FIRST_NAMES = ["Ana", "Luis", "María", "Carlos", "Sofía", "Jorge", "Lucía", "Diego"];
const LAST_NAMES = ["Torres", "Gómez", "Ruiz", "Herrera", "Vega", "Castro", "Silva", "Mora"];

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env("DATABASE_URL") }),
});

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

async function upsertDemoUser() {
  const existing = await db.user.findUnique({ where: { email: DEMO_ACCOUNT_EMAIL } });
  const passwordHash = await hashPassword(DEMO_ACCOUNT_PASSWORD);

  if (existing) {
    await db.account.updateMany({
      where: { userId: existing.id, providerId: "credential" },
      data: { password: passwordHash },
    });
    return existing.id;
  }

  const user = await db.user.create({
    data: { id: randomUUID(), name: DEMO_NAME, email: DEMO_ACCOUNT_EMAIL, emailVerified: true },
  });
  await db.account.create({
    data: {
      id: randomUUID(),
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password: passwordHash,
    },
  });
  return user.id;
}

async function createDemoForm(userId: string) {
  await db.form.deleteMany({ where: { userId } });

  const form = await db.form.create({
    data: {
      userId,
      title: "Registro de clientes",
      description: "Cuéntanos quién eres y qué servicios te interesan.",
      slug: DEMO_SLUG,
      status: "PUBLISHED",
      theme: { primaryColor: "#2563eb" },
    },
  });

  const definitions = [
    { type: "SHORT_TEXT", label: "Nombre completo", required: true, config: { maxLength: 80 } },
    { type: "EMAIL", label: "Correo electrónico", required: true, config: {} },
    { type: "SINGLE_CHOICE", label: "Tipo de cliente", required: true, config: { options: CUSTOMER_TYPES } },
    { type: "MULTIPLE_CHOICE", label: "Servicios de interés", required: false, config: { options: SERVICES } },
    { type: "NUMBER", label: "Número de empleados", required: false, config: { min: 1, integer: true } },
    { type: "LONG_TEXT", label: "Comentarios", required: false, config: { maxLength: 500 } },
  ] as const;

  const fields = [];
  for (const [order, definition] of definitions.entries()) {
    fields.push(
      await db.formField.create({
        data: { formId: form.id, order, ...definition, config: definition.config },
      }),
    );
  }
  return { form, fields };
}

async function createDemoSubmissions(
  formId: string,
  fields: Awaited<ReturnType<typeof createDemoForm>>["fields"],
) {
  const random = createRandom(2026);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  const byLabel = Object.fromEntries(fields.map((field) => [field.label, field]));

  for (let index = 0; index < SUBMISSION_COUNT; index++) {
    const firstName = pick(FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const submittedAt = new Date();
    submittedAt.setDate(submittedAt.getDate() - Math.floor(random() * SPREAD_DAYS));
    submittedAt.setHours(8 + Math.floor(random() * 10), Math.floor(random() * 60));

    const services = SERVICES.filter(() => random() > 0.55);
    const answers = [
      { field: byLabel["Nombre completo"], value: `${firstName} ${lastName}` },
      {
        field: byLabel["Correo electrónico"],
        value: `${firstName}.${lastName}${index}@ejemplo.com`.toLowerCase(),
      },
      { field: byLabel["Tipo de cliente"], value: pick(CUSTOMER_TYPES) },
      ...(services.length > 0
        ? [{ field: byLabel["Servicios de interés"], value: services }]
        : []),
      ...(random() > 0.4
        ? [{ field: byLabel["Número de empleados"], value: 1 + Math.floor(random() * 200) }]
        : []),
      ...(random() > 0.6
        ? [{ field: byLabel["Comentarios"], value: "Me gustaría recibir una propuesta." }]
        : []),
    ];

    await db.submission.create({
      data: {
        formId,
        submittedAt,
        answers: {
          create: answers.map(({ field, value }) => ({
            fieldId: field.id,
            fieldLabel: field.label,
            fieldType: field.type,
            value,
          })),
        },
      },
    });
  }
}

async function main() {
  const userId = await upsertDemoUser();
  const { form, fields } = await createDemoForm(userId);
  await createDemoSubmissions(form.id, fields);
  console.log(`Demo lista: ${DEMO_ACCOUNT_EMAIL} / ${DEMO_ACCOUNT_PASSWORD} — /f/${DEMO_SLUG}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
