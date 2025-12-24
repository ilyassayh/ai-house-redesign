"use client";

import { Textarea } from "@/components/ui/textarea";
import React from "react";

function AdditionalReq({ additionalRequirementInput }) {
  return (
    <div className="mt-5 space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Additional requirements <span className="text-xs text-muted-foreground">(optional)</span>
        </label>
      </div>

      <Textarea
        className="mt-1"
        onChange={(e) => additionalRequirementInput?.(e.target.value)}
        placeholder="Tell us about preferred colors, mood, furniture you want to keep, budget, etc."
        rows={4}
      />
    </div>
  );
}

export default AdditionalReq;
