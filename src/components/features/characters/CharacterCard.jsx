import Image from "next/image";
import Link from "next/link";
import PersonOffIcon from "@material-symbols/svg-400/rounded/person_off.svg";
import { cn } from "@/lib/utils";

/** A character's picture, name and role. Links to their page when there is one. */
export default function CharacterCard({ name, image, role, href, children }) {
  const picture = (
    <>
      <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-white/10">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, 180px"
          />
        ) : (
          <PersonOffIcon className="absolute inset-0 m-auto size-8 text-gray-600" />
        )}
      </span>
      <span
        className="mt-2.5 block truncate text-sm font-bold text-white transition-colors group-hover:text-violet-300"
        title={name}
      >
        {name}
      </span>
    </>
  );

  return (
    <div className="min-w-0">
      {href ? (
        <Link
          href={href}
          prefetch={false}
          className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
        >
          {picture}
        </Link>
      ) : (
        picture
      )}
      <p className={cn("text-xs font-medium capitalize", role === "main" ? "text-violet-400" : "text-gray-400")}>
        {role}
      </p>
      {children}
    </div>
  );
}
