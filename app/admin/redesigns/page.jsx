"use client";

import React, { useContext, useEffect, useState, useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import axios from "axios";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Aioutputdialoge from "@/app/dashboard/_components/Aioutputdialoge";
import { Search, RefreshCw, Eye, Trash2, Filter, Calendar, User, Palette } from "lucide-react";

function AdminRedesigns() {
  const { user } = useUser();
  const [redesigns, setRedesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewOriginal, setPreviewOriginal] = useState(null);
  const [previewGenerated, setPreviewGenerated] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRoomType, setFilterRoomType] = useState("all");
  const [filterDesignType, setFilterDesignType] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // grid, list

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchRedesigns();
    }
  }, [user, page]);

  const fetchRedesigns = async () => {
    try {
      setLoading(true);
      setError("");
      const email = user?.primaryEmailAddress?.emailAddress;
      const res = await axios.get(
        `/api/admin/redesigns?adminEmail=${encodeURIComponent(email)}&page=${page}&limit=20`
      );
      setRedesigns(res.data.data);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch redesigns:", err);
      setError(err?.response?.data?.error || "Failed to load redesigns");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this redesign? This action cannot be undone.")) return;

    try {
      setDeletingId(id);
      const email = user?.primaryEmailAddress?.emailAddress;
      await axios.delete(
        `/api/admin/redesigns?adminEmail=${encodeURIComponent(email)}&id=${id}`
      );
      setRedesigns((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to delete:", err);
      alert(err?.response?.data?.error || "Failed to delete redesign");
    } finally {
      setDeletingId(null);
    }
  };

  const openPreview = (redesign) => {
    setPreviewOriginal(redesign.rawImageUrl);
    setPreviewGenerated(
      redesign.generatedImageStoredUrl || redesign.generatedImageUrl || null
    );
    setPreviewOpen(true);
  };

  // Get unique room types and design types for filters
  const roomTypes = useMemo(() => {
    const types = [...new Set(redesigns.map(r => r.roomType).filter(Boolean))];
    return types.sort();
  }, [redesigns]);

  const designTypes = useMemo(() => {
    const types = [...new Set(redesigns.map(r => r.designType).filter(Boolean))];
    return types.sort();
  }, [redesigns]);

  // Filter redesigns
  const filteredRedesigns = useMemo(() => {
    return redesigns.filter((redesign) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          redesign.roomType?.toLowerCase().includes(query) ||
          redesign.designType?.toLowerCase().includes(query) ||
          redesign.userEmail?.toLowerCase().includes(query) ||
          redesign.additionalReq?.toLowerCase().includes(query) ||
          redesign.id?.toString().includes(query);
        if (!matchesSearch) return false;
      }

      // Room type filter
      if (filterRoomType !== "all" && redesign.roomType !== filterRoomType) {
        return false;
      }

      // Design type filter
      if (filterDesignType !== "all" && redesign.designType !== filterDesignType) {
        return false;
      }

      return true;
    });
  }, [redesigns, searchQuery, filterRoomType, filterDesignType]);

  if (loading && redesigns.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-slate-900 mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading redesigns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            Redesigns Management
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            View and manage all room redesigns
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            variant="outline"
            className="rounded-full"
          >
            {viewMode === "grid" ? "List View" : "Grid View"}
          </Button>
          <Button onClick={fetchRedesigns} variant="outline" className="rounded-full">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Redesigns</p>
              <p className="text-2xl font-bold text-purple-600">{redesigns.length}</p>
            </div>
            <Palette className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="rounded-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Filtered Results</p>
              <p className="text-2xl font-bold text-blue-600">{filteredRedesigns.length}</p>
            </div>
            <Filter className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Room Types</p>
              <p className="text-2xl font-bold text-green-600">{roomTypes.length}</p>
            </div>
            <Palette className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-lg">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search by room type, design, user, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <select
              value={filterRoomType}
              onChange={(e) => setFilterRoomType(e.target.value)}
              className="w-full px-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
            >
              <option value="all">All Room Types</option>
              {roomTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={filterDesignType}
              onChange={(e) => setFilterDesignType(e.target.value)}
              className="w-full px-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
            >
              <option value="all">All Design Types</option>
              {designTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Redesigns Grid/List */}
      {filteredRedesigns.length === 0 ? (
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-12 text-center shadow-lg">
          <Palette className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-semibold text-slate-700">No redesigns found</p>
          <p className="text-sm text-muted-foreground mt-2">
            {searchQuery || filterRoomType !== "all" || filterDesignType !== "all"
              ? "Try adjusting your filters"
              : "No redesigns have been created yet"}
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          }
        >
          {filteredRedesigns.map((redesign) => (
            <div
              key={redesign.id}
              className="group rounded-2xl border-2 border-slate-200 bg-white shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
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
                    <Palette className="w-12 h-12 text-muted-foreground" />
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
                    <Calendar className="w-3 h-3" />
                    {new Date(redesign.createdAt).toLocaleDateString()}
                  </div>
                  <h3 className="font-bold text-lg text-slate-900">
                    {redesign.roomType} <span className="text-slate-400">—</span> {redesign.designType}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User className="w-3 h-3" />
                    {redesign.userEmail}
                  </div>
                </div>
                {redesign.additionalReq && (
                  <p className="text-xs text-muted-foreground line-clamp-2 bg-slate-50 p-2 rounded-lg">
                    {redesign.additionalReq}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={() => openPreview(redesign)}
                    variant="outline"
                    size="sm"
                    className="rounded-full flex-1 border-2"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    onClick={() => handleDelete(redesign.id)}
                    variant="destructive"
                    size="sm"
                    className="rounded-full flex-1"
                    disabled={deletingId === redesign.id}
                  >
                    {deletingId === redesign.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-lg">
          <Button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            variant="outline"
            className="rounded-full"
          >
            Previous
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            variant="outline"
            className="rounded-full"
          >
            Next
          </Button>
        </div>
      )}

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

export default AdminRedesigns;
