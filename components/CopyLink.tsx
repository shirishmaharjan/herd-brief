"use client";
import { useState } from "react";

export default function CopyLink() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="linkbtn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          /* clipboard blocked: ignore */
        }
      }}
    >
      {done ? "Link copied" : "Copy link to this view"}
    </button>
  );
}
