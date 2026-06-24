"use client";

import React, { useEffect, useState } from 'react';
import Loading from "../components/loading";

interface ImageDisplayProps {
  imageUrls: string[]; // Accept imageUrls as a prop
}

export default function ImageDisplay({ imageUrls }: ImageDisplayProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (imageUrls && imageUrls.length > 0) {
      setLoading(false); // Set loading to false if there are image URLs
    } else {
      console.error('No image URLs provided');
      setLoading(false);
    }
  }, [imageUrls]);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % imageUrls.length);
  };

  const prevImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + imageUrls.length) % imageUrls.length);
  };

  return (
    <div className="relative w-full mx-auto">
      {loading ? (
        <Loading />
      ) : (
        <>
          {/* Display current screenshot */}
          <img
            src={imageUrls[currentIndex] && imageUrls[currentIndex].trim() !== "" ? imageUrls[currentIndex] : "fallback_image/No_image_available.svg"}
            alt={`Screenshot ${currentIndex + 1}`}
            onError={(e) => (e.currentTarget.src = "../fallback_image/No_image_available.svg")} 
            className="w-full h-[500px] object-contain rounded"
          />

          {/* Navigation buttons */}
          <button
            onClick={prevImage}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 rounded-r-lg shadow-lg bg-black opacity-50"
          >
            ←
          </button>
          <button
            onClick={nextImage}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-l-lg shadow-lg bg-black opacity-50"
          >
            →
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {imageUrls.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full cursor-pointer ${index === currentIndex ? 'bg-white' : 'bg-gray-500'}`}
                onClick={() => setCurrentIndex(index)}
              ></div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
