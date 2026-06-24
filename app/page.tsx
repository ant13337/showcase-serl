"use client";

import { useEffect, useState } from 'react';
import Header from './components/header';
import Footer from './components/footer';
import Tag from './components/tag';
import Loading from "./components/loading";
import { APP_CONFIG } from './config';

type Project = {
  title: string;
  description: string;
  tags: string[];
  author: string;
  screenshot_url: string[];
  url: string;
  date: string;
};

export default function Home() {
  const [cards, setCards] = useState<Project[] | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/data');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const rawJsonData = await response.json();
        const jsonData = rawJsonData as Record<string, Project>;
  
        const sortedCards = Object.values(jsonData)
          .map((card) => ({
            ...card,
            date: new Date(card.date).toISOString(),
          }))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
        setCards(sortedCards);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, APP_CONFIG.refreshInterval); // Fetch data every 10 seconds
  
    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);
  
  

  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <Header />
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start relative">
        <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
          {cards ? (
            cards.map((card, index) => (
              <div key={index} className="border border-gray-300 p-6 rounded-lg shadow-md text-center card flex flex-col justify-between">
                <div>
                  <img
                    src={card.screenshot_url[0] && card.screenshot_url[0].trim() !== "" ? card.screenshot_url[0] : "../fallback_image/No_image_available.svg"}
                    alt={`Screenshot for project`}
                    onError={(e) => (e.currentTarget.src = "fallback_image/No_image_available.svg")} 
                    className="w-full h-48 object-cover rounded-md mb-4"
                  />
                  <a 
                    href={`/details/${encodeURIComponent(card.title)}`}
                    className="flex flex-col w-full"
                    rel="noopener noreferrer"
                  >
                    <h2 className="text-xl font-semibold mb-4 line-clamp-1">{card.title}</h2>
                    <p className="mb-4 line-clamp-4">{card.description}</p>
                  </a>
                </div>
                <div>
                  <div className="relative group z-10 mt-2 mb-4">
                    <div className="rounded-lg transition-all duration-300 flex justify-center">
                      <div className="absolute group-hover:bg-black rounded-lg group-hover:overflow-visible group-hover:z-20 line-clamp-1 group-hover:line-clamp-none z-10 transition-all group-hover:h-auto group-hover:border group-hover:border-white group-hover:p-2">
                        {card.tags
                          .slice() // Create a shallow copy of the array to avoid mutating the original
                          .sort((a, b) => a.localeCompare(b)) // Sort the tags alphabetically
                          .map((tag) => (
                            <Tag key={`${tag}`} tag={tag} />
                        ))}

                      </div>
                    </div>
                  </div>
                  <div className="h-[28px]"></div>
                  <p className="mt-3 mb-1"><strong>Author:</strong> {card.author}</p>
                </div>
              </div>
            ))
          ) : (
            !loading && <div>No cards found</div>
          )}
          {loading && <Loading />}
        </div>
      </main>
      <Footer />
    </div>
  );
}
