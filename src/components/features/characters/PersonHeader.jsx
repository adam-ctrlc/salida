import Image from "next/image";
import PersonOffIcon from "@material-symbols/svg-400/rounded/person_off.svg";
import ReadMore from "@/components/ui/ReadMore";

/** Top of a character's or voice actor's page. Facts are [label, value] pairs. */
export default function PersonHeader({ name, nativeName, image, facts, description, children }) {
  const shown = facts.filter(([, value]) => value);
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5 gap-y-6 md:gap-x-10">
      <div className="relative aspect-[3/4] w-28 overflow-hidden rounded-2xl bg-white/10 sm:w-40 md:row-span-2 md:w-60">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            priority
            sizes="(max-width: 768px) 160px, 240px"
            className="object-cover object-top"
          />
        ) : (
          <PersonOffIcon className="absolute inset-0 m-auto size-12 text-gray-600" />
        )}
      </div>
      <div className="min-w-0 self-center md:self-start">
        <h1 className="text-balance break-words text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
          {name}
        </h1>
        {nativeName && <p className="mt-1 text-base text-gray-400">{nativeName}</p>}
        {shown.length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {shown.map(([label, value]) => (
              <div key={label} className="flex gap-2">
                <dt className="text-gray-400">{label}</dt>
                <dd className="font-medium text-white">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="col-span-2 flex flex-col gap-5 md:col-span-1 md:col-start-2">
        {children}
        {description && <ReadMore text={description} />}
      </div>
    </div>
  );
}
