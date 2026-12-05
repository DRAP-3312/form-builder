import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Prueba12345";

async function waitForAutosave(page: Page) {
  await expect(page.getByText("Cambios guardados")).toBeVisible();
}

async function addField(page: Page, typeName: string, defaultLabel: string) {
  await page
    .getByRole("region", { name: "Agregar campo" })
    .getByRole("button", { name: new RegExp(`^${typeName}`) })
    .click();
  await expect(page.getByLabel("Pregunta", { exact: true })).toHaveValue(defaultLabel);
}

test("flujo completo: crear, publicar, responder y consultar", async ({ page, context }) => {
  const stamp = Date.now();
  const email = `e2e-${stamp}@example.com`;
  const title = `Registro e2e ${stamp}`;

  await page.goto("/register");
  await page.getByLabel("Nombre").fill("Usuario E2E");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.getByRole("link", { name: "Nuevo formulario" }).first().click();
  await page.getByLabel("Título").fill(title);
  await page.getByRole("button", { name: "Crear formulario" }).click();
  await expect(page).toHaveURL(/\/builder$/);

  await addField(page, "Texto corto", "Pregunta de texto corto");
  await page.getByLabel("Pregunta", { exact: true }).fill("Nombre");
  await page.getByLabel("Campo obligatorio").check();

  await addField(page, "Selección única", "Selecciona una opción");
  await page.getByLabel("Pregunta", { exact: true }).fill("Tipo");

  await addField(page, "Correo electrónico", "Correo electrónico");
  await page.getByLabel("Pregunta", { exact: true }).fill("Correo de contacto");
  await waitForAutosave(page);

  await page.getByRole("button", { name: "Vista previa" }).click();
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByText("Este campo es obligatorio")).toBeVisible();
  await page.getByRole("button", { name: "Editar" }).click();

  await page.getByRole("link", { name: /Configuración del formulario/ }).click();
  await page.getByRole("button", { name: "Publicar" }).click();
  await expect(page.getByRole("link", { name: /^\/f\// })).toBeVisible();

  const publicPath = await page.getByRole("link", { name: /^\/f\// }).getAttribute("href");
  expect(publicPath).toBeTruthy();

  const publicPage = await context.newPage();
  await publicPage.goto(publicPath as string);
  await expect(publicPage.getByRole("heading", { name: title })).toBeVisible();
  await publicPage.getByLabel("Nombre").fill("Ana Torres");
  await publicPage.getByLabel("Opción 2").check();
  await publicPage.getByLabel("Correo de contacto").fill("ana@example.com");
  await publicPage.getByRole("button", { name: "Enviar" }).click();
  await expect(publicPage.getByRole("heading", { name: "¡Gracias!" })).toBeVisible();
  await publicPage.close();

  await page.reload();
  await page.getByRole("link", { name: "Ver respuestas" }).click();
  await expect(page.getByRole("link", { name: /Nombre: Ana Torres/ })).toBeVisible();

  await page.getByRole("link", { name: /Ana Torres/ }).click();
  await expect(page.getByText("ana@example.com")).toBeVisible();

  await page.goBack();
  await page.goBack();
  await page.getByRole("link", { name: "Estadísticas" }).click();
  await expect(page.getByRole("heading", { name: "Total de respuestas" })).toBeVisible();
  await expect(page.getByText("Opción 2").first()).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Descargar CSV" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
  const filePath = await download.path();
  const content = await readFile(filePath, "utf8");
  expect(content).toContain("Ana Torres");
  expect(content).toContain("ana@example.com");
});

test("un formulario inexistente muestra página no encontrada", async ({ page }) => {
  await page.goto("/f/este-formulario-no-existe");
  await expect(page.getByText("This page could not be found")).toBeVisible();
});
