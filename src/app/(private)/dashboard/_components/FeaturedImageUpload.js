"use client";

import { ImagePlus } from "lucide-react";
import Image from "next/image";

const FeaturedImageUpload = ({ value, onFileSelect }) => {
  const handleChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      onFileSelect(file);
    }

    // Allow selecting the same file again after changing it.
    event.target.value = "";
  };

  return (
    <div className="space-y-4">
      {value ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <Image
            src={value}
            width={180}
            height={180}
            loading="eager"
            alt="Featured note preview"
            className="h-48 w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-center">
          <ImagePlus size={30} className="text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-600">
            No featured image selected
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Choose an image to preview it here
          </p>
        </div>
      )}

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-primary hover:bg-primary/5 hover:text-primary">
        <ImagePlus size={17} />
        {value ? "Change Featured Image" : "Choose Featured Image"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="sr-only"
        />
      </label>

      <p className="text-xs leading-5 text-slate-400">
        The selected image will be uploaded when you click Update Note.
      </p>
    </div>
  );
};

export default FeaturedImageUpload;
