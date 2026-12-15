import { readItems } from "@directus/sdk";
import { directus, type Lang } from "@/lib/directus";

export type BlogCategory = {
  id: number;
  slug: string;
  sort: number | null;
  name: string;
};

export async function getBlogPostCategories(lang: Lang): Promise<Map<number, BlogCategory>> {
  const nameField = `name_${lang}` as const;
  try {
    const rows = await directus.request(
      readItems("blog_posts", {
        fields: ["id", "category.id", "category.slug", "category.sort", `category.${nameField}`],
        filter: { is_active: { _eq: true }, category: { _nnull: true } },
        limit: -1,
      })
    );

    const categories = new Map<number, BlogCategory>();
    for (const row of rows) {
      const category = row.category;
      if (category?.slug && category[nameField]) {
        categories.set(row.id, {
          id: category.id,
          slug: category.slug,
          sort: category.sort,
          name: category[nameField],
        });
      }
    }
    return categories;
  } catch (error) {
    console.error("Unable to load blog categories from Directus", error);
    return new Map();
  }
}
