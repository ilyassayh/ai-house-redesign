"use client";

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function RoomType({ selectedRoomType }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        Room type
      </label>
      <Select onValueChange={(value) => selectedRoomType(value)}>
        <SelectTrigger className="cursor-pointer w-full">
          <SelectValue placeholder="Select the room you want to redesign" />
        </SelectTrigger>
        <SelectContent className="cursor-pointer">
          <SelectItem value="Living Room">Living room</SelectItem>
          <SelectItem value="Bedroom">Bedroom</SelectItem>
          <SelectItem value="Kitchen">Kitchen</SelectItem>
          <SelectItem value="Office">Office / Workspace</SelectItem>
          <SelectItem value="Bathroom">Bathroom</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export default RoomType;
