import React from "react";

// Simple full-screen overlay loader with a spinner.
function CustomLoading({ message = "Processing..." }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-5 shadow-lg">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-muted-foreground/30 border-t-primary"></span>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export default CustomLoading;