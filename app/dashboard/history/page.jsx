"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import { Button } from "@/components/ui/button";
import Aioutputdialoge from "../_components/Aioutputdialoge";

/** Small UI helpers (kept in same file to make it easy) */
function SectionHeader({ title, subtitle, right }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        ) : null}
      </div>
      {right ? <div className="flex items-center gap-2">{right}</div> : null}
    </div>
  );
}

function StatPill({ label, value }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-xs shadow-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border bg-white shadow-sm overflow-hidden"
        >
          <div className="relative aspect-video bg-slate-100 animate-pulse" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-32 bg-slate-100 animate-pulse rounded" />
            <div className="h-4 w-48 bg-slate-100 animate-pulse rounded" />
            <div className="h-3 w-full bg-slate-100 animate-pulse rounded" />
            <div className="flex justify-end gap-2 pt-1">
              <div className="h-8 w-20 bg-slate-100 animate-pulse rounded-md" />
              <div className="h-8 w-20 bg-slate-100 animate-pulse rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onCreate }) {
  return (
    <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
      <div className="mx-auto max-w-md space-y-2">
        <h3 className="text-lg font-semibold">No redesigns yet</h3>
        <p className="text-sm text-muted-foreground">
          Your generated room redesigns will show up here. Create your first one
          to start building your gallery.
        </p>
        {onCreate ? (
          <div className="pt-3 flex justify-center">
            <Button onClick={onCreate} className="rounded-full">
              Create a redesign
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ErrorBanner({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
      <span>{message}</span>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}

function HistoryCard({ item, onView, onDelete, deleting }) {
  const hasImage = item.generatedImageStoredUrl || item.generatedImageUrl;

  return (
    <div className="group rounded-2xl border bg-white shadow-sm overflow-hidden hover:shadow-md transition">
      <div className="relative w-full aspect-video bg-slate-100">
        {hasImage ? (
          <>
            <Image
              src={item.generatedImageStoredUrl || item.generatedImageUrl}
              alt={`${item.roomType} - ${item.designType}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 1024px) 100vw, 33vw"
              priority={false}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition" />
            <div className="absolute left-3 top-3">
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-800 shadow-sm">
                {item.roomType}
              </span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
            No image available
          </div>
        )}
      </div>

      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground">
              {new Date(item.createdAt).toLocaleString()}
            </p>
            <h2 className="font-semibold leading-snug">
              {item.roomType} <span className="text-muted-foreground">—</span>{" "}
              {item.designType}
            </h2>
          </div>

          <span className="hidden sm:inline-flex rounded-full border bg-slate-50 px-2 py-1 text-[11px] text-slate-600">
            #{item.id}
          </span>
        </div>

        {item.additionalReq ? (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {item.additionalReq}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            No extra requirements.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            className="cursor-pointer rounded-full"
            variant="outline"
            size="sm"
            onClick={() => onView(item)}
          >
            View
          </Button>
          <Button
            className="cursor-pointer rounded-full"
            variant="destructive"
            size="sm"
            onClick={() => onDelete(item.id)}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function HistoryPage() {
  const { userDetail } = useContext(UserDetailContext);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewOriginal, setPreviewOriginal] = useState(null);
  const [previewGenerated, setPreviewGenerated] = useState(null);

  const [deletingId, setDeletingId] = useState(null);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest"); // newest | oldest

  const fetchHistory = async () => {
    if (!userDetail?.email) return;

    try {
      setLoading(true);
      setError("");

      const res = await axios.post("/api/history", {
        userEmail: userDetail.email,
      });

      setItems(res?.data?.data || []);
    } catch (err) {
      console.error("Failed to load history", err);
      setError("Failed to load your history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userDetail?.email]);

  const openPreview = (item) => {
    setPreviewOriginal(item.rawImageUrl);
    setPreviewGenerated(
      item.generatedImageStoredUrl || item.generatedImageUrl || null
    );
    setPreviewOpen(true);
  };

  const handleDelete = async (itemId) => {
    if (!userDetail?.email) return;
    if (!confirm("Are you sure you want to delete this redesign?")) return;

    try {
      setDeletingId(itemId);
      await axios.post("/api/history/delete", {
        id: itemId,
        userEmail: userDetail.email,
      });
      setItems((prev) => prev.filter((it) => it.id !== itemId));
    } catch (err) {
      console.error("Failed to delete item", err);
      alert("Failed to delete item. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    let data = [...items];

    if (q) {
      data = data.filter((it) => {
        const hay = [
          it.roomType,
          it.designType,
          it.additionalReq,
          it.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    data.sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sort === "newest" ? tb - ta : ta - tb;
    });

    return data;
  }, [items, query, sort]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Your redesign history"
        subtitle="All rooms you have redesigned will appear here."
        right={
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <StatPill label="Total" value={items.length} />
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={fetchHistory}
              disabled={loading}
            >
              Refresh
            </Button>
          </div>
        }
      />

      {/* Controls */}
      <div className="rounded-2xl border bg-white p-4 shadow-sm flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <label className="text-xs text-muted-foreground">Search</label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by room type, style, notes..."
            className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="flex items-end gap-2">
          <div>
            <label className="text-xs text-muted-foreground">Sort</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => {
              setQuery("");
              setSort("newest");
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onRetry={fetchHistory} /> : null}

      {loading ? (
        <HistorySkeleton />
      ) : !error && filtered.length === 0 ? (
        <EmptyState
          onCreate={() => {
            // optional: route to create-new if you want
            window.location.href = "/dashboard/create-new";
          }}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <HistoryCard
              key={item.id}
              item={item}
              onView={openPreview}
              onDelete={handleDelete}
              deleting={deletingId === item.id}
            />
          ))}
        </div>
      )}

      <Aioutputdialoge
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        originalImageUrl={previewOriginal}
        generatedImageUrl={previewGenerated}
      />
    </div>
  );
}

export default HistoryPage;
