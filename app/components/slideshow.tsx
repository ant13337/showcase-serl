"use client";

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import QRCode from "../components/qrcode";
import Loading from "../components/loading"; 
import Tag from "../components/tag"; 
import SmartP from "../components/smart_p";
import { APP_CONFIG } from '../config';

interface Project {
  title: string;
  description: string;
  tags: string[];
  author: string;
  screenshot_url: string[];
  url: string;
  date: string;
}

export default function Slideshow() {
  const searchParams = useSearchParams();
  const [slides, setSlides] = useState<Project[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isUIHidden, setIsUIHidden] = useState(false);
  const [lastInteractionTime, setLastInteractionTime] = useState(Date.now());
  const [isLocked, setIsLocked] = useState(false);
  const [currentSlide, setCurrentSlide] = useState<Project | null>(null);
  const [fullscreen, setFullscreen] = useState(false); // useState for fullscreen

  let initialLoad = false;

  useEffect(() => {
  const loadSlides = async () => {
    try {
      // Fetch the latest slide data from the API
      const response = await fetch('/api/data');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const rawJsonData = await response.json();
      const slideData = Object.values(rawJsonData) as Project[]; // Assuming 'Slide[]' is the correct type

      // Sort the slide data by most recent date (newest first)
      const sortedSlideData = slideData
        .map((slide) => ({
          ...slide,
          date: new Date(slide.date).toISOString(),
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort by most recent date

      // Set the slides state with the fetched and sorted slide data
      setSlides(sortedSlideData);
      //console.log('Slide data loaded and sorted by date');

      // Only handle URL parameters if it's the first load
      if (!initialLoad) {
        const project = searchParams.get('project');
        console.log('Project from URL:', project);

        if (project) {
          const decodedProject = decodeURIComponent(project).trim();
          console.log('Decoded project:', decodedProject);

          // Find the index of the matching project in slideData
          const projectIndex = sortedSlideData.findIndex((slide) =>
            slide.title.toLowerCase().trim() === decodedProject.toLowerCase()
          );

          console.log('projectIndex:', projectIndex);

          if (projectIndex !== -1) {
            // If found, set the current index and slide
            setCurrentIndex(projectIndex);
            setCurrentSlide(sortedSlideData[projectIndex]);
            setIsLocked(true); // Automatically lock the slideshow if a project is specified
            console.log(`Project found. Current index set to: ${projectIndex}`);
          } else {
            // If not found, fallback to the first slide
            setCurrentSlide(sortedSlideData[0]);
            console.error('Project not found in slideData. Defaulting to the first slide.');
          }
        } else {
          // If no project parameter, fallback to the first slide
          setCurrentSlide(sortedSlideData[0]);
          console.log('No project parameter found. Defaulting to the first slide.');
        }

        // Mark the URL handling as done to avoid future executions
        initialLoad = true;
      }

    } catch (error) {
      console.error('Error loading slides:', error);
    }
  };

  // Initial load and periodic update of slides
  loadSlides();

  const interval = setInterval(loadSlides, APP_CONFIG.refreshInterval); // Fetch data every 10 seconds

  return () => clearInterval(interval); // Cleanup interval on unmount
}, [searchParams]);


  
  
  useEffect(() => {
    if (currentSlide && currentSlide.screenshot_url && currentSlide.screenshot_url[0]) {
      const img = new Image();
      img.src = currentSlide.screenshot_url[0];
  
      // Handle successful loading
      img.onload = () => setLoading(false);
  
      // Handle image loading failure
      img.onerror = () => {
        console.error("Failed to load image:", currentSlide.screenshot_url[0]);
        setLoading(false); // Stop loading in case of an error
      };
    } else {
      // If there's no valid screenshot URL, stop loading immediately
      setLoading(false);
    }
  }, [currentSlide]);
  

  useEffect(() => {
    if (isLocked) return;

    const interval = setInterval(() => {
      if (Date.now() - lastInteractionTime >= APP_CONFIG.autoLoopStartTime) {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
      }
    }, APP_CONFIG.autoLoopInterval);

    return () => clearInterval(interval);
  }, [lastInteractionTime, slides.length, isLocked]);

  useEffect(() => {
    const uiHideTimeout = setTimeout(() => {
      if (Date.now() - lastInteractionTime >= APP_CONFIG.uiHideTime) {
        setIsUIHidden(true);
      }
    }, APP_CONFIG.uiHideTime);

    return () => clearTimeout(uiHideTimeout);
  }, [lastInteractionTime]);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    setLastInteractionTime(Date.now());
    setIsUIHidden(false);
  };

  const prevImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + slides.length) % slides.length);
    setLastInteractionTime(Date.now());
    setIsUIHidden(false);
  };

  const toggleFullscreen = () => {
    const elem = document.getElementById('slideshow');
    if (elem) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        elem.requestFullscreen();
      }
      setLastInteractionTime(Date.now());
      setIsUIHidden(false);
    }
  };

  const handleCircleClick = (index: number) => {
    setCurrentIndex(index);
    setLastInteractionTime(Date.now());
    setIsUIHidden(false);
  };

  const toggleLock = () => {
    setIsLocked((prev) => !prev);
    setLastInteractionTime(Date.now());
    setIsUIHidden(false);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        document.body.classList.remove('fullscreen');
        setFullscreen(false); // update state
        console.log("fullscreen: " + !fullscreen);
      } else {
        document.body.classList.add('fullscreen');
        setFullscreen(true); // update state
        console.log("fullscreen: " + !fullscreen);
      }
    };
  
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [fullscreen]); // ensure fullscreen state is updated properly
  

  // Safely access the current slide
  const currentSlideData = slides[currentIndex] || { screenshot_url: '', title: '', description: '', tags: [], author: '' };

  return (
    <div
      id="slideshow"
      className={`bg-white relative w-full h-auto bg-black flex flex-col items-center justify-center ${isUIHidden ? 'cursor-none' : ''}`}
      onMouseMove={() => {
        setLastInteractionTime(Date.now());
        setIsUIHidden(false);
      }}
    >
      {!loading && (
          <QRCode url={`${window.location.origin}/details/${currentSlideData.title}`} size={200} />
      )}

      {/* Current Slide Indicator */}
      {!loading && !isUIHidden && (
        <div className="absolute top-2 left-2 text-white bg-black bg-opacity-50 p-1 rounded z-10">
          {currentIndex + 1}/{slides.length}
        </div>
      )}

      {/* Lock Slide Button */}
      {!loading && !isUIHidden && (
        <button
          onClick={toggleLock}
          className="absolute top-2 right-2 p-1 shadow-lg z-10 bg-black opacity-50 rounded"
        >
          {isLocked ? '🔒' : '🔓'}
        </button>
      )}

      {loading ? (
        <div className="slideshow-content">
          <Loading color = "black"/>
        </div>
      ) : (
        <>
          {/* Current Slide Content */}
          <div className="flex flex-col items-center justify-center slideshow-content">
            <img
              src={currentSlideData.screenshot_url[0] && currentSlideData.screenshot_url[0].trim() !== "" ? currentSlideData.screenshot_url[0] : "../fallback_image/No_image_available.svg"}
            
              alt={`Slide ${currentIndex + 1}`}
              onError={(e) => (e.currentTarget.src = "fallback_image/No_image_available.svg")} 
              className="max-h-96 max-w-96 w-auto object-cover rounded "
            />
            <div className="text-black text-lg text-center bg-white p-4 rounded mt-2">
              <h2 className='slideshow-text line-clamp-1 font-bold'>{currentSlideData.title}</h2>

              <SmartP text={currentSlideData.description} className='slideshow-text line-clamp-6'/>

              <div className="mt-2">
                <div className='slideshow-text line-clamp-1'>
                {currentSlideData.tags
                  .slice() // Create a shallow copy of the array to avoid mutating the original
                  .sort((a, b) => a.localeCompare(b)) // Sort the tags alphabetically
                  .map((tag) => (
                    <Tag key={`${tag}`} tag={tag} />
                  ))}
                </div>
              </div>
              <p className="mt-2 slideshow-text"><strong className='slideshow-text'>Author:</strong> {currentSlideData.author}</p>
            </div>
          </div>
        </>
      )}

      {/* Navigation Buttons */}
      {!loading && !isUIHidden && (
        <>
          <button
            onClick={prevImage}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 rounded-r-lg shadow-lg z-10 bg-black opacity-50"
          >
            ←
          </button>
          <button
            onClick={nextImage}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-l-lg shadow-lg z-10 bg-black opacity-50"
          >
            →
          </button>
          <button
            onClick={toggleFullscreen}
            className="absolute bottom-0 right-0 p-1 shadow-lg z-10 bg-black opacity-50 rounded bottom-2 right-2 w-[32px]"
          >
            <img 
              src={!fullscreen 
                ? "data:image/svg+xml,%3Csvg%20fill%3D%22none%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%206C5%205.44772%205.44772%205%206%205H8C8.55228%205%209%204.55228%209%204C9%203.44772%208.55228%203%208%203H6C4.34315%203%203%204.34315%203%206V8C3%208.55228%203.44772%209%204%209C4.55228%209%205%208.55228%205%208V6Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M5%2018C5%2018.5523%205.44772%2019%206%2019H8C8.55228%2019%209%2019.4477%209%2020C9%2020.5523%208.55228%2021%208%2021H6C4.34315%2021%203%2019.6569%203%2018V16C3%2015.4477%203.44772%2015%204%2015C4.55228%2015%205%2015.4477%205%2016V18Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M18%205C18.5523%205%2019%205.44772%2019%206V8C19%208.55228%2019.4477%209%2020%209C20.5523%209%2021%208.55228%2021%208V6C21%204.34315%2019.6569%203%2018%203H16C15.4477%203%2015%203.44772%2015%204C15%204.55228%2015.4477%205%2016%205H18Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M19%2018C19%2018.5523%2018.5523%2019%2018%2019H16C15.4477%2019%2015%2019.4477%2015%2020C15%2020.5523%2015.4477%2021%2016%2021H18C19.6569%2021%2021%2019.6569%2021%2018V16C21%2015.4477%2020.5523%2015%2020%2015C19.4477%2015%2019%2015.4477%2019%2016V18Z%22%20fill%3D%22%23212121%22%2F%3E%3C%2Fsvg%3E"
                : "data:image/svg+xml,%3Csvg%20fill%3D%22none%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%2224%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M9%204C9%203.44772%208.55228%203%208%203C7.44772%203%207%203.44772%207%204V6.5C7%206.77614%206.77614%207%206.5%207H4C3.44772%207%203%207.44772%203%208C3%208.55228%203.44772%209%204%209H6.5C7.88071%209%209%207.88071%209%206.5V4Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M9%2020C9%2020.5523%208.55228%2021%208%2021C7.44772%2021%207%2020.5523%207%2020V17.5C7%2017.2239%206.77614%2017%206.5%2017H4C3.44772%2017%203%2016.5523%203%2016C3%2015.4477%203.44772%2015%204%2015H6.5C7.88071%2015%209%2016.1193%209%2017.5V20Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M16%203C15.4477%203%2015%203.44772%2015%204V6.5C15%207.88071%2016.1193%209%2017.5%209H20C20.5523%209%2021%208.55228%2021%208C21%207.44772%2020.5523%207%2020%207H17.5C17.2239%207%2017%206.77614%2017%206.5V4C17%203.44772%2016.5523%203%2016%203Z%22%20fill%3D%22%23212121%22%2F%3E%3Cpath%20d%3D%22M15%2020C15%2020.5523%2015.4477%2021%2016%2021C16.5523%2021%2017%2020.5523%2017%2020V17.5C17%2017.2239%2017.2239%2017%2017.5%2017H20C20.5523%2017%2021%2016.5523%2021%2016C21%2015.4477%2020.5523%2015%2020%2015H17.5C16.1193%2015%2015%2016.1193%2015%2017.5V20Z%22%20fill%3D%22%23212121%22%2F%3E%3C%2Fsvg%3E"
              }
              alt="⛶"
              className='opacity-100 invert'
            />
          </button>
        </>
      )}

      {/* Slide Indicators */}
      {!loading && !isUIHidden && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full cursor-pointer ${index === currentIndex ? 'bg-black' : 'bg-gray-500'}`}
              onClick={() => handleCircleClick(index)}
            ></div>
          ))}
        </div>
      )}
    </div>
  );
}
