"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Star from "@material-symbols/svg-400/rounded/star-fill.svg";
import ThumbsUp from "@material-symbols/svg-400/rounded/thumb_up.svg";
import User from "@material-symbols/svg-400/rounded/person.svg";
import SectionHeading from "@/components/ui/SectionHeading";
import { useApi } from "@/hooks/useApi";
import { getReviews } from "@/lib/anime-service";
import { formatDate } from "@/lib/format";
import Pagination from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Drops HTML tags and rejoins lines that were hard-wrapped mid-sentence.
const stripMarkup = (content) =>
  (content || "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/([^\n])\n(?!\n)/g, "$1 ")
    .trim();

function ReviewComment({ review }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const user = review.user?.attributes;
  const attr = review.attributes;

  const isHidden = attr.spoiler && !isRevealed;

  const rawContent = stripMarkup(attr.content);
  const isLong = rawContent.length > 300;
  const displayedText = isExpanded && !isHidden ? rawContent : rawContent.slice(0, 300);

  const formatContent = (text) => {
    if (!text) return null;

    // Split by double asterisks for bolding
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        // Remove the asterisks and wrap in strong tag
        return (
          <strong key={i} className="font-black text-white decoration-violet-500/30">
            {part.slice(2, -2)}
          </strong>
        );
      }
      
      // Handle newlines within the text parts
      if (part.includes("\n")) {
        return part.split("\n").map((line, j, arr) => (
          <span key={`${i}-${j}`}>
            {line}
            {j < arr.length - 1 && <br />}
          </span>
        ));
      }

      return part;
    });
  };

  return (
    <li className="flex gap-3 sm:gap-4">
      <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-white/10">
        {user?.avatar?.tiny ? (
          <Image src={user.avatar.tiny} alt="" fill sizes="40px" className="object-cover" />
        ) : (
          <User className="absolute inset-0 m-auto size-5 text-gray-500" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-gray-500">
          <span className="text-sm font-bold text-white">{user?.name || "Anonymous User"}</span>
          <span>
            {formatDate(attr.createdAt)}
          </span>
          {attr.rating && (
            <span className="flex items-center gap-1 font-bold text-gray-200">
              <Star className="size-3.5 text-yellow-400" />
              {attr.rating / 2}
            </span>
          )}
          {attr.spoiler && <span className="font-bold text-red-400">Spoiler</span>}
        </div>

        <div
          // Inert keeps hidden spoilers from being selected or read out
          inert={isHidden}
          className={cn(
            "mt-1.5 break-words text-sm leading-relaxed text-gray-300 transition-[filter] duration-300",
            isHidden && "select-none blur-[6px]"
          )}
        >
          {formatContent(displayedText)}
          {isLong && (!isExpanded || isHidden) && "..."}
        </div>

        <div className="mt-2 flex items-center gap-4 text-xs font-bold text-gray-500">
          <span className="flex items-center gap-1.5">
            <ThumbsUp className="size-4" />
            {attr.likesCount}
          </span>
          {attr.spoiler && (
            <button
              type="button"
              onClick={() => setIsRevealed(!isRevealed)}
              className="cursor-pointer py-1 text-violet-300 transition-colors hover:text-white"
            >
              {isHidden ? "Show Spoiler" : "Hide Spoiler"}
            </button>
          )}
          {isLong && !isHidden && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="cursor-pointer py-1 text-violet-300 transition-colors hover:text-white"
            >
              {isExpanded ? "Show Less" : "Read More"}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export default function Reviews({ animeId, hideWhenEmpty = false }) {
  const [page, setPage] = useState(1);
  const sectionRef = useRef(null);
  const { data, loading, error } = useApi(() => getReviews(animeId, page), [animeId, page]);

  const changePage = (next) => {
    setPage(next);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!data && loading) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton className="h-8 w-48 rounded-full" />
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  const reviews = (data?.reviews ?? []).filter((review) => stripMarkup(review.attributes?.content));
  const totalPages = data?.totalPages ?? 0;
  if (hideWhenEmpty && reviews.length === 0 && totalPages <= 1) return null;

  let content;
  if (error) {
    content = <p className="text-sm text-gray-400">Could not load these reviews.</p>;
  } else if (reviews.length === 0) {
    content = (
      <p className="text-sm text-gray-400">
        {totalPages > 1
          ? "The reviews on this page have no text."
          : "There are no community reviews for this anime yet."}
      </p>
    );
  } else {
    content = (
      <ul className={cn("flex flex-col gap-8 transition-opacity", loading && "opacity-40")}>
        {reviews.map((review) => (
          <ReviewComment key={review.id} review={review} />
        ))}
      </ul>
    );
  }

  return (
    <section ref={sectionRef} aria-busy={loading} className="flex scroll-mt-24 flex-col gap-6">
      <SectionHeading title="Community Reviews" className="mb-0" />
      {content}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        hasPreviousPage={page > 1}
        hasNextPage={page < totalPages}
        onPageChange={changePage}
        className="my-2"
      />
    </section>
  );
}
