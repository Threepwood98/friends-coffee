import type { Metadata } from "next";
import Image from "next/image";

import { AdminCategoryActions } from "@/components/admin/menu/admin-category-actions";
import { AdminMenuProvider } from "@/components/admin/menu/admin-menu-provider";
import { AdminMenuToolbar } from "@/components/admin/menu/admin-menu-toolbar";
import { AdminProductActions } from "@/components/admin/menu/admin-product-actions";
import { AdminSelectionBar } from "@/components/admin/menu/admin-selection-bar";
import { AdminSelectionSpacer } from "@/components/admin/menu/admin-selection-spacer";
import { CategoryNav } from "@/components/product/category-nav";
import { ProductCard } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getMenuCategories } from "@/lib/catalog";
import { cafeOrCoffeeShopJsonLd } from "@/lib/seo";
import { exampleBusinessDetails } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Menú",
  description: `Todo el menú de ${exampleBusinessDetails.name}: cafés, bebidas frías, snacks y coctelería con su precio y disponibilidad actual.`,
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const categories = await getMenuCategories();

  return (
    <AdminMenuProvider>
      <div
        id="menu-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:gap-12 sm:px-6 sm:py-10 lg:px-8"
      >
        <JsonLd data={cafeOrCoffeeShopJsonLd()} />
        <Card className="relative min-h-64 gap-0 overflow-hidden rounded-[1.75rem] border-coffee/10 bg-door-surface py-0 text-primary-foreground shadow-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-both motion-safe:duration-600 motion-safe:ease-out sm:min-h-56 sm:flex-row sm:items-center sm:justify-between">
          <Image
            src="/images/friends_frame3.svg"
            alt=""
            width={980}
            height={1225}
            loading="eager"
            className="pointer-events-none absolute -top-24 -right-12 h-auto w-40 opacity-70 sm:-top-28 sm:right-0 sm:w-52 lg:w-60"
          />
          <CardHeader className="relative z-10 w-full gap-2 px-6 pt-8 pb-4 text-center sm:min-w-0 sm:flex-1 sm:px-8 sm:py-8 sm:text-left lg:px-12">
            <p
              lang="en"
              className="text-balance font-heading text-3xl leading-none tracking-wide sm:text-4xl lg:text-5xl"
            >
              I’ll Be There for You…
            </p>
          </CardHeader>
          <CardContent className="relative z-10 flex w-full justify-center px-6 pt-0 pb-6 sm:w-auto sm:shrink-0 sm:justify-end sm:px-6 sm:py-6 lg:pr-12">
            <Image
              src="/images/friends_couch.svg"
              alt=""
              width={1528}
              height={721}
              fetchPriority="high"
              className="h-auto w-full max-w-64 md:max-w-80 lg:max-w-96"
            />
          </CardContent>
        </Card>

        <AdminMenuToolbar />

        <CategoryNav
          categories={categories.map((category) => ({
            name: category.name,
            slug: category.slug,
          }))}
        />

        {categories.length === 0 ? (
          <p className="rounded-[1.75rem] border border-coffee/10 bg-card p-7 text-muted-foreground shadow-sm">
            La carta está siendo preparada. Vuelve en un rato.
          </p>
        ) : (
          categories.map((category) => (
            <section
              key={category.id}
              id={category.slug}
              aria-labelledby={`${category.slug}-titulo`}
              className="flex scroll-mt-[calc(var(--site-header-height)+env(safe-area-inset-top)+5rem)] flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id={`${category.slug}-titulo`}
                  className="text-balance wrap-break-word font-heading text-3xl leading-none text-coffee sm:text-4xl lg:text-5xl"
                >
                  {category.name}
                </h2>
                <AdminCategoryActions
                  categoryId={category.id}
                  categoryName={category.name}
                />
              </div>

              {category.products.length === 0 ? (
                <p className="rounded-[1.75rem] border border-coffee/10 bg-card p-5 text-sm text-muted-foreground shadow-sm">
                  No hay productos en esta categoría todavía.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-4 max-[359px]:grid-cols-1 sm:gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
                  {category.products.map((product) => (
                    <li key={product.id}>
                      <ProductCard
                        product={product}
                        categorySlug={category.slug}
                        className="h-full"
                        adminActions={
                          <AdminProductActions
                            productId={product.id}
                            productName={product.name}
                          />
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))
        )}
        <AdminSelectionSpacer />
      </div>

      <AdminSelectionBar />
    </AdminMenuProvider>
  );
}
