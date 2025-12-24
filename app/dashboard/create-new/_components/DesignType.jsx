import React, { useState } from "react";
import Image from "next/image";

function DesignType({ selectDesignType }) {
  const designs = [
    { name: "Modern", image: "/modern.png" },
    { name: "Industrial", image: "/industrial.png" },
    { name: "Bohemian", image: "/Bohemian.png" },
    { name: "Traditional", image: "/Traditional.png" },
    { name: "Rustic", image: "/Rustic.png" },
    { name: "Minimalist", image: "/Minimalist.png" },
  ];

  const [selectedOption, setSelectedOption] = useState();

  return (
    <div className="mt-5 space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Interior design style
        </label>
        <span className="text-xs text-muted-foreground">
          Click a style to select
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 mt-1">
        {designs.map((design) => {
          const isActive = design.name === selectedOption;
          return (
            <button
              type="button"
              key={design.name}
              onClick={() => {
                setSelectedOption(design.name);
                selectDesignType(design.name);
              }}
              className={`group flex flex-col items-center rounded-xl border bg-white p-2 text-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive ? "border-primary ring-1 ring-primary" : "border-slate-200"
              }`}
            >
              <div className="relative h-20 w-full overflow-hidden rounded-lg cursor-pointer">
                <Image
                  src={design.image}
                  alt={design.name}
                  fill
                  className="object-cover transition group-hover:scale-105"
                />
              </div>
              <span className="mt-2 font-medium text-gray-800">
                {design.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DesignType;
