// components/ImageCarousel.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { CarouselImage } from '../types';

interface ImageCarouselProps {
  images: CarouselImage[];
  altText: string;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images, altText }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToNext = useCallback(() => {
    const isLastSlide = currentIndex === images.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  }, [currentIndex, images.length]);

  // Auto-advance slides
  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setTimeout(() => {
      goToNext();
    }, 5000); // Change slide every 5 seconds
    return () => clearTimeout(timer);
  }, [currentIndex, images.length, goToNext]);


  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? images.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };
  
  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full max-w-3xl mx-auto shadow-2xl rounded-lg overflow-hidden" aria-roledescription="carousel">
      {/* Container to enforce 16:9 aspect ratio */}
      <div className="relative w-full bg-gray-100" style={{ paddingTop: '56.25%' }}>
        {images.map((image, index) => (
          <div
            key={index}
            className={`absolute top-0 left-0 w-full h-full transition-opacity duration-700 ease-in-out ${
              currentIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden={currentIndex !== index}
            aria-live="polite"
          >
            <img
              src={image.url}
              alt={`${altText} - ${image.caption}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Caption Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent pointer-events-none">
        <p className="text-white text-center text-lg drop-shadow-md">
          {images[currentIndex]?.caption || ''}
        </p>
      </div>

      {images.length > 1 && (
        <>
          {/* Left Arrow */}
          <button 
            onClick={goToPrevious} 
            className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-white/50 hover:bg-white p-2 rounded-full shadow-md transition-colors duration-200 z-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            aria-label="Previous image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {/* Right Arrow */}
          <button 
            onClick={goToNext} 
            className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-white/50 hover:bg-white p-2 rounded-full shadow-md transition-colors duration-200 z-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            aria-label="Next image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
          
          {/* Dots Indicator */}
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
            {images.map((_, slideIndex) => (
              <button 
                key={slideIndex}
                onClick={() => goToSlide(slideIndex)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ring-1 ring-white/50 ${
                  currentIndex === slideIndex ? 'bg-blue-500 scale-125' : 'bg-gray-400/70 hover:bg-gray-300'
                }`}
                aria-label={`Go to slide ${slideIndex + 1}`}
                aria-current={currentIndex === slideIndex ? 'true' : 'false'}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ImageCarousel;
