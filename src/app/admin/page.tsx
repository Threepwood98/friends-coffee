import type { Metadata } from "next";
import Link from "next/link";
import {
  CoffeeIcon,
  FolderOpenIcon,
  MessageSquareTextIcon,
  UsersIcon,
} from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Panel de administración",
  description: "Resumen y acceso a la gestión de la carta.",
};

const cardLinkClassName =
  "mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 group-hover/card:underline focus-visible:underline focus-visible:outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const prisma = await getPrisma();
  const [
    productCount,
    availableProductCount,
    categoryCount,
    userCount,
    commentCount,
  ] = await prisma.$transaction([
    prisma.product.count(),
    prisma.product.count({ where: { available: true } }),
    prisma.category.count(),
    prisma.user.count(),
    prisma.comment.count(),
  ]);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section
        aria-label="Resumen de la carta"
        className="grid grid-cols-2 gap-3 wrap-anywhere sm:gap-4 lg:grid-cols-4 max-sm:*:data-[slot=card]:[--card-spacing:--spacing(3)]"
      >
        <Card className="relative">
          <CardHeader>
            <CardTitle>Productos</CardTitle>
            <CardDescription>
              {availableProductCount} disponibles de {productCount} en total
            </CardDescription>
            <CardAction>
              <CoffeeIcon className="text-muted-foreground" aria-hidden />
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{productCount}</p>
            <Link href="/admin/productos" className={cardLinkClassName}>
              Gestionar productos
            </Link>
          </CardContent>
        </Card>

        <Card className="relative">
          <CardHeader>
            <CardTitle>Categorías</CardTitle>
            <CardDescription>Secciones de la carta</CardDescription>
            <CardAction>
              <FolderOpenIcon className="text-muted-foreground" aria-hidden />
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{categoryCount}</p>
            <Link href="/admin/categorias" className={cardLinkClassName}>
              Gestionar categorías
            </Link>
          </CardContent>
        </Card>

        <Card className="relative">
          <CardHeader>
            <CardTitle>Comentarios</CardTitle>
            <CardDescription>Publicados por clientes</CardDescription>
            <CardAction>
              <MessageSquareTextIcon
                className="text-muted-foreground"
                aria-hidden
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{commentCount}</p>
            <Link href="/admin/comentarios" className={cardLinkClassName}>
              Moderar comentarios
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usuarios</CardTitle>
            <CardDescription>Cuentas registradas</CardDescription>
            <CardAction>
              <UsersIcon className="text-muted-foreground" aria-hidden />
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{userCount}</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
