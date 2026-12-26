import type { Metadata } from "next";
import { CategoriesTable } from "@/components/admin/categories-table";
import { CategoryForm } from "@/components/admin/category-form";
import { FlashToast } from "@/components/layout/flash-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Categorías",
  description: "Gestión de las secciones de la carta.",
};

export default async function AdminCategoriesPage({
  searchParams,
}: PageProps<"/admin/categorias">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const prisma = await getPrisma();
  const categories = await prisma.category.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
          Carta
        </p>
        <h1 className="text-balance break-words text-2xl font-semibold tracking-tight sm:text-3xl">
          Categorías
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Organiza la carta en secciones. Los productos se agrupan por
          categoría.
        </p>
      </div>

      {saved === "created" || saved === "updated" ? (
        <FlashToast
          queryKey="saved"
          queryValue={saved}
          title={
            saved === "created"
              ? "Categoría creada."
              : "Cambios de la categoría guardados."
          }
        />
      ) : null}

      <div className="grid min-w-0 gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
        <Card className="min-w-0 lg:self-start">
          <CardHeader>
            <CardTitle>Nueva categoría</CardTitle>
            <CardDescription>Se añadirá al final de la carta.</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm />
          </CardContent>
        </Card>

        <section
          aria-label="Categorías existentes"
          className="flex min-w-0 flex-col gap-4"
        >
          <CategoriesTable categories={categories} />
        </section>
      </div>
    </div>
  );
}
