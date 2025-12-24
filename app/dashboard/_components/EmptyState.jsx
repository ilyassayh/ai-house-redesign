import Link from "next/link";
import Image from "next/image";
import React from "react";

function EmptyState() {
  return (
    <div className="flex items-center justify-center mt-10 flex-col">
      <Image
        src="/pic.png"
        width={200}
        height={200}
        alt="Empty room design placeholder"
      />
      <h2 className="text-2xl font-bold mt-4">
        create a design for your room
      </h2>

      <Link href="/dashboard/create-new">
        <button className="mt-4 px-4 py-2 bg-black text-white rounded-md">
          + Redesign Room
        </button>
      </Link>
    </div>
  );
}

export default EmptyState;
