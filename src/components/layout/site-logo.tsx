"use client";

import Link from "next/link";
import Image from "next/image";

export function SiteLogo() {
  return (
    <Link
      href="/menu"
      aria-label="Friends Coffee — Menú"
      className="flex flex-col items-center"
    >
      <Image
        src="/images/friends_logo.svg"
        alt=""
        width={1186}
        height={196}
        loading="eager"
        className="h-6 w-auto"
      />
      <span className="bg-peephole mx-auto px-2 font-heading text-lg leading-none text-black lowercase text-center">
        coffee
      </span>
    </Link>
  );
}
