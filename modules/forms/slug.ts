const MAX_BASE_LENGTH = 60;
const SUFFIX_LENGTH = 6;
const FALLBACK_SLUG = "formulario";

export function slugify(title: string) {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_BASE_LENGTH)
    .replace(/-+$/, "");

  return slug || FALLBACK_SLUG;
}

export function appendRandomSuffix(slug: string) {
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, SUFFIX_LENGTH);
  return `${slug}-${suffix}`;
}
