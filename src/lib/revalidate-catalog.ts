import { revalidatePath } from "next/cache";

export function revalidateCatalog() {
  revalidatePath("/menu");
  revalidatePath("/menu/[slug]", "page");
  revalidatePath("/sitemap.xml");
}
