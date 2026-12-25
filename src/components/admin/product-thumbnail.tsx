import { CameraIcon } from "lucide-react";
import Image from "next/image";

export function ProductThumbnail({ src }: { src: string | null }) {
  return src ? (
    <Image
      src={src}
      alt=""
      width={40}
      height={40}
      unoptimized={src.startsWith("blob:")}
      className="size-10 shrink-0 rounded-md object-cover"
    />
  ) : (
    <span
      className="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"
      aria-hidden
    >
      <CameraIcon className="size-4" />
    </span>
  );
}
