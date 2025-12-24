"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn } = useUser();

  const primaryHref = isSignedIn ? "/dashboard/create-new" : "/sign-in";
  const secondaryHref = isSignedIn ? "/dashboard/history" : "/sign-in";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sub nav: go to dashboard / sign in */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.svg"
                alt="AI Room Design logo"
                width={40}
                height={40}
              />
              <span className="text-sm font-semibold text-slate-800">
                AI Room Design
              </span>
            </Link>
          </div>

          <Link
            href={isSignedIn ? "/dashboard" : "/sign-in"}
            className="
              inline-flex items-center justify-center
              rounded-full
              bg-gradient-to-r from-slate-900 to-zinc-800
              px-5 py-2
              text-xs font-semibold text-white
              shadow-md
              transition-all duration-300
              hover:shadow-lg hover:scale-105
              active:scale-95
              focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2
            "
          >
            {isSignedIn ? "Go to dashboard" : "Sign in / Log in"}
          </Link>
        </div>
      </div>

      {/* Main content with subtle pattern background */}
      <section className="relative mx-auto max-w-5xl px-4 pb-20 pt-10 md:pt-14">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.10),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(120deg,rgba(148,163,184,0.15)_1px,transparent_1px),linear-gradient(210deg,rgba(148,163,184,0.15)_1px,transparent_1px)] bg-size-[40px_40px]" />

        {/* Hero copy */}
        <div className="flex flex-col items-center text-center">
          <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            Redesign any room in{" "}
            <span className="text-slate-900">30 seconds</span>,
            <br />
            no interior designer needed.
          </h1>

          <p className="mt-4 max-w-2xl text-sm text-slate-600 sm:text-base">
            Upload a photo of your room, pick a style, and our AI instantly
            generates a realistic &quot;after&quot; view you can compare side by
            side. Perfect for planning makeovers, rentals, or client projects.
          </p>

          {/* Simple before / after visual example */}
          <div className="mt-8 flex w-full max-w-3xl flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="w-full sm:w-1/2">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <Image
                  src="/before.jpg"
                  alt="Original room example before redesign"
                  width={900}
                  height={600}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                Before
              </p>
            </div>

            <div className="flex items-center justify-center text-4xl text-slate-500 sm:text-5xl">
              <span>→</span>
            </div>

            <div className="w-full sm:w-1/2">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <Image
                  src="/after.png"
                  alt="AI redesigned room example after using DesignDari"
                  width={900}
                  height={600}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-800">
                After (AI)
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center gap-3">
            <Link href={primaryHref}>
              <Button
                size="lg"
                className="
                  cursor-pointer
                  px-10
                  rounded-full
                  bg-gradient-to-r from-slate-900 to-zinc-800
                  text-white font-semibold
                  shadow-lg
                  transition-all duration-300
                  hover:shadow-xl hover:scale-105
                  active:scale-95
                  focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2
                "
              >
                Upload a photo → Get instant design
              </Button>
            </Link>

            <Link
              href={secondaryHref}
              className="text-xs font-medium text-slate-900 underline-offset-4 hover:underline sm:text-sm"
            >
              Already tried it? View your redesign history
            </Link>
          </div>
        </div>

        {/* 3-step flow */}
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm sm:p-6">
          <div className="mb-4 text-left sm:text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-900">
              How it works
            </p>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Go from &quot;I&apos;m not sure what to do with this room&quot; to
              a clear visual plan in three simple steps.
            </p>
          </div>

          <div className="grid gap-4 text-left sm:grid-cols-3 sm:gap-6">
            {[
              {
                step: "01",
                title: "Upload your room",
                body: "Take a quick photo and upload it directly from your phone or laptop.",
              },
              {
                step: "02",
                title: "Choose your style",
                body: "Select from curated presets like Modern, Rustic, Industrial and more.",
              },
              {
                step: "03",
                title: "Get instant design",
                body: "AI generates a realistic design you can compare with the original and save.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3 rounded-xl bg-slate-50 px-3 py-3 sm:flex-col sm:items-stretch sm:px-4 sm:py-4"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-800">
                  {item.step}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-600 sm:text-sm">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
