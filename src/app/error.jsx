"use client";

import ErrorDisplay from "@/components/status/ErrorDisplay";

export default function Error({ reset }) {
  return (
    <ErrorDisplay
      title="Something Went Wrong"
      message="This page could not be loaded. Please try again in a minute."
      retryAction={reset}
    />
  );
}
