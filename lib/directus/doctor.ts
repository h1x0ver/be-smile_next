import { readItems } from "@directus/sdk";
import { cache } from "react";
import { directus, type Lang } from "@/lib/directus";

type Translation = {
  language: Lang;
  firstname?: string;
  lastname?: string;
  profession?: string;
  description?: string;
};

type Doctor = {
  id: string | number;
  image?: string;
  translations: Translation[];
};

export const getDoctorProfiles = cache(async () => {
  const rows = await directus.request(readItems("Doctors", {
    fields: ["id", "image", "translations.*"],
    limit: -1,
  }));
  return rows as Doctor[];
});

export function doctorName(tr: Translation) {
  return [tr.firstname?.trim(), tr.lastname?.trim()].filter(Boolean).join(" ");
}
