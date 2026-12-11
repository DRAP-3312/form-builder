import type { StaticImageData } from "next/image";
import questionSettings from "@/public/imgs/config-preguntas.png";
import formSettings from "@/public/imgs/comfigurar-administrar-form.png";
import responses from "@/public/imgs/administrar-respuestas.png";
import stats from "@/public/imgs/estadisticas.png";
import publicForm from "@/public/imgs/registro-form.png";
import type { SCREENSHOT_KEYS } from "./constants";

export const SCREENSHOTS: Record<(typeof SCREENSHOT_KEYS)[number], StaticImageData> = {
  publicForm,
  questionSettings,
  formSettings,
  responses,
  stats,
};
