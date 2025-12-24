"use client";

import React, { useState, useEffect, useContext } from "react";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import EmptyState from "./EmptyState";
import Link from "next/link";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import axios from "axios";
import Image from "next/image";
import { Plus, History, Sparkles, TrendingUp, Clock, ArrowRight } from "lucide-react";
import Aioutputdialoge from "./Aioutputdialoge";

function Listing() {
  const { user } = useUser();
  const { userDetail } = useContext(UserDetailContext);
  const [userRoomList, setUserRoomList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewOriginal, setPreviewOriginal] = useState(null);
  const [previewGenerated, setPreviewGenerated] = useState(null);

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchUserRedesigns();
    }
  }, [user, userDetail]);

  const fetchUserRedesigns = async () => {
    try {
      setLoading(true);
      const email = user?.primaryEmailAddress?.emailAddress;
      const res = await axios.post("/api/history", {
        userEmail: email,
      });
      const redesigns = res?.data?.data || [];
      // Get the 3 most recent redesigns for the dashboard
      setUserRoomList(redesigns.slice(0, 3));
    } catch (err) {
      console.error("Failed to fetch redesigns:", err);
    } finally {
      setLoading(false);
    }
  };

  const openPreview = (redesign) => {
    setPreviewOriginal(redesign.rawImageUrl);
    setPreviewGenerated(
      redesign.generatedImageStoredUrl || redesign.generatedImageUrl || null
    );
    setPreviewOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-bold text-4xl bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            Hello, {user?.fullName || "there"}! 👋
          </h2>
          <p className="text-muted-foreground mt-2">
            Welcome back to your design dashboard
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/history">
            <Button variant="outline" className="cursor-pointer rounded-full">
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
          </Link>
          <Link href="/dashboard/create-new">
            <Button className="cursor-pointer rounded-full bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              Redesign Room
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-muted-foreground">Your Credits</p>
            <Sparkles className="w-6 h-6 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-amber-600">
            {userDetail?.credits ?? 0}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {userDetail?.credits ?? 0 > 0
              ? "Ready to create designs"
              : "Get more credits to continue"}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-muted-foreground">Total Designs</p>
            <TrendingUp className="w-6 h-6 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-purple-600">
            {userRoomList.length}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {userRoomList.length > 0
              ? "Designs created"
              : "No designs yet"}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-muted-foreground">Recent Activity</p>
            <Clock className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-blue-600">
            {userRoomList.length > 0 ? "Active" : "New"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {userRoomList.length > 0
              ? "Keep creating!"
              : "Start your first design"}
          </p>
        </div>
      </div>

      {/* Recent Designs */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-slate-900 mx-auto"></div>
            <p className="text-sm text-muted-foreground">Loading your designs...</p>
          </div>
        </div>
      ) : userRoomList.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-900">Recent Designs</h3>
            <Link href="/dashboard/history">
              <Button variant="ghost" className="rounded-full">
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {userRoomList.map((redesign) => (
              <div
                key={redesign.id}
                className="group rounded-2xl border-2 border-slate-200 bg-white shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                onClick={() => openPreview(redesign)}
              >
                <div className="relative w-full aspect-video bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                  {redesign.generatedImageStoredUrl || redesign.generatedImageUrl ? (
                    <Image
                      src={
                        redesign.generatedImageStoredUrl || redesign.generatedImageUrl
                      }
                      alt={`${redesign.roomType} - ${redesign.designType}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">No preview</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-1 rounded-full bg-black/50 text-white text-xs font-semibold backdrop-blur">
                      #{redesign.id}
                    </span>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {new Date(redesign.createdAt).toLocaleDateString()}
                    </div>
                    <h3 className="font-bold text-lg text-slate-900">
                      {redesign.roomType} <span className="text-slate-400">—</span> {redesign.designType}
                    </h3>
                  </div>
                  {redesign.additionalReq && (
                    <p className="text-xs text-muted-foreground line-clamp-2 bg-slate-50 p-2 rounded-lg">
                      {redesign.additionalReq}
                    </p>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-full border-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPreview(redesign);
                    }}
                  >
                    View Design
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/dashboard/create-new">
            <div className="rounded-xl border-2 border-slate-200 bg-white p-6 hover:border-slate-400 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-br from-slate-900 to-slate-800">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Create New Design</h4>
                  <p className="text-sm text-muted-foreground">Redesign a room with AI</p>
                </div>
              </div>
            </div>
          </Link>
          <Link href="/dashboard/credits">
            <div className="rounded-xl border-2 border-slate-200 bg-white p-6 hover:border-slate-400 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Get More Credits</h4>
                  <p className="text-sm text-muted-foreground">Purchase credits to continue</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Preview Dialog */}
      <Aioutputdialoge
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        originalImageUrl={previewOriginal}
        generatedImageUrl={previewGenerated}
      />
    </div>
  );
}

export default Listing;
