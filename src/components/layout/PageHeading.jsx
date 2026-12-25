/** Page title with a short description and an optional count on the right. */
export default function PageHeading({ title, description, count }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <div>
        <h1 className="break-words text-3xl font-black tracking-tight text-white md:text-5xl">{title}</h1>
        <p className="mt-2 text-base text-gray-400">{description}</p>
      </div>
      {count != null && (
        <p className="text-sm text-gray-400">
          <span className="font-bold text-white">{count}</span> anime
        </p>
      )}
    </div>
  );
}
