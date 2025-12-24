"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

function ImageSelection({ selectedImage }) {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Drag & drop UI
  const [isDragging, setIsDragging] = useState(false);

  // UI progress (fake). Replace with real upload progress if you upload to storage.
  const [progress, setProgress] = useState(0);
  const progressTimerRef = useRef(null);

  const startProgress = () => {
    setProgress(0);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);

    progressTimerRef.current = setInterval(() => {
      setProgress((p) => {
        const next = p < 70 ? p + 8 : p < 92 ? p + 2 : p + 1;
        return Math.min(next, 99);
      });
    }, 120);
  };

  const finishProgress = () => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    setProgress(100);
    setTimeout(() => setProgress(0), 600);
  };

  const clearProgress = () => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    setProgress(0);
  };

  const openPicker = () => inputRef.current?.click();

  const setPickedFile = (picked) => {
    if (!picked) return;
    if (!picked.type?.startsWith("image/")) return;

    setFile(picked);
    selectedImage?.(picked);

    startProgress();
    // completes quickly (swap with real upload completion later)
    setTimeout(() => finishProgress(), 700);
  };

  const onFileSelected = (event) => {
    const picked = event.target.files?.[0];
    setPickedFile(picked);
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const picked = e.dataTransfer.files?.[0];
    setPickedFile(picked);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const removeImage = () => {
    setFile(null);
    selectedImage?.(null);
    clearProgress();
    if (inputRef.current) inputRef.current.value = "";
  };

  // Create/revoke preview URL
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="upload-image" className="text-sm font-medium text-gray-700">
          Room photo
        </label>
        <span className="text-xs text-muted-foreground">JPG, PNG up to ~10MB</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => !file && openPicker()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !file) openPicker();
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={[
          "relative overflow-hidden rounded-xl border border-dashed transition",
          "bg-slate-50 hover:bg-slate-100 cursor-pointer",
          file ? "h-72" : "h-56",
          isDragging
            ? "border-primary ring-2 ring-primary/30 bg-slate-100"
            : "border-slate-200",
        ].join(" ")}
      >
        {!file ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
            {/* White badge to handle icon PNG white background */}
            <div className="flex items-center justify-center h-20 w-20 rounded-full bg-white shadow-sm border">
              <Image src="/Upload-icon.png" width={40} height={40} alt="Upload icon" />
            </div>

            <div className="space-y-1">
              <p className="font-medium text-gray-800">
                Drag & drop your room photo, or click to upload
              </p>
              <p className="text-xs text-muted-foreground">
                This will be used as the “before” image
              </p>
            </div>
          </div>
        ) : (
          <>
            {previewUrl && (
              <Image
                src={previewUrl}
                fill
                alt="Selected room"
                className="object-cover"
                priority
              />
            )}

            {/* Top overlay controls (PRO buttons) */}
            <div className="absolute inset-x-0 top-0 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="max-w-[60%] truncate rounded-full bg-black/55 px-3 py-1 text-xs text-white backdrop-blur">
                  {file.name}
                </div>

                <div className="flex items-center gap-2 rounded-full bg-white/70 backdrop-blur border border-white/60 p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPicker();
                    }}
                    className="
                      cursor-pointer
                      inline-flex items-center gap-1.5
                      rounded-full px-3 py-1.5
                      text-xs font-medium
                      text-primary
                      hover:bg-primary/10
                      transition
                      focus:outline-none focus:ring-2 focus:ring-primary/30
                    "
                  >
                    Replace
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                    className="
                      cursor-pointer
                      inline-flex items-center gap-1.5
                      rounded-full px-3 py-1.5
                      text-xs font-medium
                      text-slate-600
                      hover:bg-slate-200/60
                      transition
                      focus:outline-none focus:ring-2 focus:ring-slate-300
                    "
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {/* Progress bar (UI) */}
            {progress > 0 && (
              <div className="absolute inset-x-0 bottom-0 p-3">
                <div className="rounded-lg bg-white/70 backdrop-blur border border-white/60 px-3 py-2">
                  <div className="flex items-center justify-between text-xs text-slate-700">
                    <span>Preparing image</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Hidden input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        id="upload-image"
        className="hidden"
        onChange={onFileSelected}
      />
    </div>
  );
}

export default ImageSelection;
