"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import AddPhotoIcon from "@material-symbols/svg-400/rounded/add_photo_alternate.svg";
import SearchOffIcon from "@material-symbols/svg-400/rounded/search_off.svg";
import PageHeading from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/ui/SectionHeading";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime } from "@/lib/format";
import { GOOD_MATCH, findAnimeByImage } from "@/lib/image-search";
import { cn } from "@/lib/utils";

const sceneText = ({ episode, time }) =>
  [episode && `Episode ${episode}`, time != null && `at ${formatTime(time)}`].filter(Boolean).join(" ");

function BestMatch({ match }) {
  const { title, similarity, image, video, href, watchHref } = match;
  return (
    <div className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
      <video
        key={video}
        src={video}
        poster={image}
        autoPlay
        muted
        loop
        playsInline
        aria-label="Matching scene"
        className="aspect-video w-full rounded-2xl bg-white/10 object-cover"
      />
      <div>
        <p className="text-sm font-bold text-violet-300">
          {similarity >= GOOD_MATCH ? "Best Match" : "Not Sure, but It Could Be"}
        </p>
        <h2 className="mt-1 text-balance break-words text-2xl font-black leading-tight tracking-tight text-white md:text-4xl">
          {title}
        </h2>
        <p className="mt-2 text-sm text-gray-400">
          {[sceneText(match), `${Math.round(similarity * 100)}% similar`].filter(Boolean).join(", ")}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {watchHref && (
            <Button
              asChild
              className="h-12 rounded-full bg-violet-600 px-6 font-bold text-white hover:bg-violet-500"
            >
              <Link href={watchHref}>Watch Episode {match.episode}</Link>
            </Button>
          )}
          <Button asChild className="h-12 rounded-full bg-white/10 px-6 font-bold text-white hover:bg-white/20">
            <Link href={href}>Details</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FindView() {
  const inputRef = useRef(null);
  const latestSearch = useRef(0);
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [search, setSearch] = useState({ status: "idle" });

  const start = useCallback(async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSearch({ status: "error", message: "Please choose a picture." });
      return;
    }
    const id = ++latestSearch.current;
    setPreview(URL.createObjectURL(file));
    setSearch({ status: "loading" });
    let result;
    try {
      result = { status: "done", matches: await findAnimeByImage(file) };
    } catch (error) {
      result = { status: "error", message: error.message };
    }
    // A newer picture may have been chosen meanwhile
    if (id === latestSearch.current) setSearch(result);
  }, []);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  // Lets a copied screenshot be pasted anywhere on the page.
  useEffect(() => {
    const onPaste = (e) => {
      const file = [...(e.clipboardData?.files || [])].find(({ type }) => type.startsWith("image/"));
      if (file) start(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [start]);

  const { status, message, matches = [] } = search;
  const [best, ...rest] = matches;
  // Weak matches only help when there is no clear winner
  const others = best?.similarity >= GOOD_MATCH ? rest.filter(({ similarity }) => similarity >= 0.75) : rest;

  return (
    <div className="min-h-screen px-2 pb-10 pt-4 md:px-4">
      <PageHeading title="Find by Image" description="Have a screenshot but not the name? Find the anime and episode." />

      <button
        type="button"
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          start(e.dataTransfer.files[0]);
        }}
        className={cn(
          "mt-6 flex w-full cursor-pointer items-center justify-center gap-5 rounded-2xl p-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-300",
          isDragging ? "bg-violet-600/30" : "bg-white/5 hover:bg-white/10",
          preview ? "text-left" : "min-h-56 flex-col text-center"
        )}
      >
        {preview ? (
          // A local preview, so there is nothing for next/image to load
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Your picture" className="h-24 max-w-[45%] rounded-xl object-contain" />
        ) : (
          <AddPhotoIcon className="size-14 text-violet-400" />
        )}
        <span>
          <span className="block text-lg font-black tracking-tight text-white">
            {preview ? "Try Another Picture" : "Choose a Picture"}
          </span>
          <span className="mt-1 block text-sm text-gray-400">
            <span className="hidden md:inline">You can also drop or paste one here. </span>
            Full, uncropped screenshots work best.
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="Picture"
        className="hidden"
        onChange={(e) => {
          start(e.target.files[0]);
          // Lets the same file be chosen again
          e.target.value = "";
        }}
      />
      <p className="mt-3 text-xs text-gray-400">
        A small copy of your picture is sent to trace.moe, the service that does the matching.
      </p>

      <div className="mt-10" aria-live="polite" aria-busy={status === "loading"}>
        {status === "loading" && (
          <div className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <div className="flex flex-col gap-3">
              <p className="text-sm font-bold text-violet-300">Looking for the Scene...</p>
              <Skeleton className="h-9 w-3/4 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>
          </div>
        )}
        {(status === "error" || (status === "done" && !best)) && (
          <div className="flex flex-col items-center py-10 text-center">
            <SearchOffIcon className="size-20 text-violet-500" />
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white md:text-4xl">
              {status === "error" ? "Could Not Search" : "No Match Found"}
            </h2>
            <p className="mt-3 max-w-md text-base text-gray-300">{message || "Try a clearer or uncropped screenshot."}</p>
          </div>
        )}
        {status === "done" && best && (
          <>
            <BestMatch match={best} />
            {others.length > 0 && (
              <section className="mt-12">
                <SectionHeading title="Other Possible Matches" />
                <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-4">
                  {others.map((match) => (
                    <li key={match.id}>
                      <Link
                        href={match.href}
                        className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={match.image}
                          alt=""
                          loading="lazy"
                          className="aspect-video w-full rounded-xl bg-white/10 object-cover"
                        />
                        <span className="mt-2 line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-violet-300">
                          {match.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-gray-400">
                          {[sceneText(match), `${Math.round(match.similarity * 100)}%`].filter(Boolean).join(", ")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
