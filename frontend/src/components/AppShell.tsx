"use client";

import { useState } from "react";

import AddRequestForm from "@/components/AddRequestForm";
import CategoryFilter from "@/components/CategoryFilter";
import ErrorBanner from "@/components/ErrorBanner";
import Header from "@/components/Header";
import RequestList from "@/components/RequestList";
import SceneLayer from "@/components/scene/SceneLayer";
import Toast from "@/components/Toast";
import { useRequests } from "@/hooks/useRequests";
import type { CategoryFilter as CategoryFilterValue, RequestItem } from "@/lib/types";

const SUCCESS_MESSAGE = "Your request has been submitted.";
const LOAD_ERROR_MESSAGE = "Could not load requests. Please check your connection and try again.";

export default function AppShell() {
  const { category, items, status, selectCategory, addCreated } = useRequests();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoadErrorDismissed, setIsLoadErrorDismissed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState(0);

  const loadError = status === "error" && !isLoadErrorDismissed ? LOAD_ERROR_MESSAGE : null;

  function handleSubmitStart() {
    setSubmitError(null);
    setToast(null);
  }

  function handleCreated(item: RequestItem) {
    addCreated(item);
    setToast(SUCCESS_MESSAGE);
    setSuccessCount((count) => count + 1);
  }

  function handleSelect(next: CategoryFilterValue) {
    setIsLoadErrorDismissed(false);
    selectCategory(next);
  }

  function handleDismissError() {
    setSubmitError(null);
    if (status === "error") setIsLoadErrorDismissed(true);
  }

  return (
    <main className="flex min-h-dvh items-start justify-center px-3 py-6 sm:px-6 lg:px-0 lg:pt-[max(12px,calc(50dvh-280px*var(--ui-scale)))] lg:pb-3">
      <SceneLayer successCount={successCount} />

      <div id="app-window" className="relative z-10 w-full max-w-[748px] lg:w-[calc(min(70vw,150dvh)/var(--ui-scale))] lg:max-w-none lg:shrink-0 lg:[zoom:var(--ui-scale)]">
        <div className="overflow-clip rounded-[18px] border border-[#CBD8E6] bg-[#EAF1F8] shadow-[0_18px_44px_-14px_rgba(30,58,95,0.28)]">
          <Header />

          <div className="sticky top-3 z-20 mx-3 mt-3 empty:hidden lg:mx-4">
            <ErrorBanner message={submitError ?? loadError} onDismiss={handleDismissError} />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 p-3 sm:p-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:p-4">
            <section
              aria-labelledby="add-request-heading"
              className="min-w-0 rounded-xl bg-white p-4 shadow-[0_4px_14px_rgb(30_58_95/0.1)] lg:min-h-[462px] lg:px-5"
            >
              <h2 id="add-request-heading" className="text-lg leading-6 font-bold lg:text-xl">
                ✏️ Add Request
              </h2>
              <AddRequestForm
                onSubmitStart={handleSubmitStart}
                onCreated={handleCreated}
                onFailure={setSubmitError}
              />
            </section>

            <section
              aria-labelledby="all-requests-heading"
              className="min-w-0 rounded-[14px] border border-white bg-[#F5F9FE] p-4 lg:flex lg:flex-col lg:self-stretch lg:[contain:size]"
            >
              <h2 id="all-requests-heading" className="text-lg leading-6 font-bold lg:text-xl">
                All Requests
              </h2>
              <div className="mt-2">
                <CategoryFilter value={category} onSelect={handleSelect} />
              </div>
              <div className="mt-4 lg:-mx-3 lg:mt-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-3 lg:py-1 lg:[scrollbar-width:thin]">
                <RequestList category={category} items={items} status={status} />
              </div>
            </section>
          </div>
        </div>

        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-[540px] left-[calc(100%+32px)] hidden size-6 lg:block"
          aria-hidden="true"
        >
          <path fill="#fff" stroke="#EBC7B8" d="M12 1q1.500 9.500 11 11-9.500 1.500-11 11-1.500-9.500-11-11 9.500-1.500 11-11Z" />
        </svg>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}
