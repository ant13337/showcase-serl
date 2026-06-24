"use client";

import React from "react";
import Link from 'next/link';

interface TagProps {
  tag: string;
  count?: number; // Make count optional
}

const Tag: React.FC<TagProps> = ({ tag, count }) => {
  return (
    <Link href={`/search?tag=${tag}`} passHref>
      <p className="inline-block bg-gray-200 text-gray-800 rounded-full px-3 py-1 text-sm font-semibold mr-1 ml-1 cursor-pointer hover:bg-gray-300 line-clamp-1 tag">
        {tag}{count !== undefined ? ` (${count})` : ''} {/* Only show count if defined */}
      </p>
    </Link>
  );
};

export default Tag;
