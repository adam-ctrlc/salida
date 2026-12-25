"use client";

import { useRef } from "react";
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";

// Long enough that moving the pointer across a grid doesn't load every card.
const HOVER_DELAY_MS = 60;

// globals.css dims a link that contains this, so a tap shows a response straight away.
function Pending() {
  return useLinkStatus().pending ? <span data-pending hidden /> : null;
}

/**
 * A link that loads its page when it is about to be opened, not when it scrolls into view.
 * For grids and lists, where most links are never opened.
 */
export default function HoverLink({ href, children, ...props }) {
  const router = useRouter();
  const timer = useRef(null);
  const load = () => router.prefetch(href);

  return (
    <Link
      href={href}
      prefetch={false}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") timer.current = setTimeout(load, HOVER_DELAY_MS);
      }}
      onPointerLeave={() => clearTimeout(timer.current)}
      onTouchStart={load}
      onFocus={load}
      {...props}
    >
      {children}
      <Pending />
    </Link>
  );
}
