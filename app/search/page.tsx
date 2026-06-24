"use client";

import React, { useState, useEffect } from "react";
import TagFilter from "../components/tag-filter";
import Tag from "../components/tag";
import { useSearchParams } from 'next/navigation';
import Header from "../components/header";
import Footer from "../components/footer";
import Loading from "../components/loading";
import { APP_CONFIG } from "../config";

interface Project {
  title: string;
  description: string;
  tags: string[];
  author: string;
  screenshot_url: string[];
  url: string;
  date: string;
}

const fetchProjects = async (): Promise<Project[]> => {
  const response = await fetch("/api/data"); // Updated to fetch from API
  
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  const rawJsonData = await response.json();
  const data = rawJsonData as Record<string, Project>; // Explicitly cast to a record of projects

  // Convert the object to an array and sort by the most recent date
  return Object.values(data)
    .map((project: Project) => ({
      ...project, // Spread the project object
      tags: [...project.tags].sort((a, b) => a.localeCompare(b)), // Sort tags alphabetically
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort by most recent date
};


export default function ProjectSearchForm() {
  const searchParams = useSearchParams();
  const tag = searchParams.get('tag');
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  let initialLoad = false;

  // Fetch projects periodically
  useEffect(() => {
    const loadProjects = async () => {

      if(!initialLoad){
        setLoading(true);
        
      }

      try {
        //console.log("fetching projects...");
        const projectData = await fetchProjects();
        setProjects(projectData);

        // if the page has already been loaded don't change the search
        // if the page has not been loaded give it the correct default search
        if(!initialLoad){
          setFilteredProjects(projectData); // Show all projects by default
          if (tag) {
            setSelectedTags([tag]);
          }
          initialLoad = true;
        }
      } catch (error) {
        console.error("Error fetching projects:", error);
        setLoading(true);
      } finally {
        setLoading(false);
      }
    };

    loadProjects();

    const interval = setInterval(loadProjects, APP_CONFIG.refreshInterval); // Fetch every 10 seconds

    return () => clearInterval(interval); // Cleanup interval on unmount
  }, [tag]);

  useEffect(() => {
    filterProjects(searchTerm, selectedTags);
  }, [projects, selectedTags, searchTerm]);

  const handleTagChange = (tags: string[]) => {
    setSelectedTags(tags);
    filterProjects(searchTerm, tags);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    filterProjects(term, selectedTags);
  };

  const filterProjects = (term: string, tags: string[]) => {
    let filtered = projects;

    if (term.trim() !== "") {
      filtered = filtered.filter(
        (project) =>
          project.title.toLowerCase().includes(term.toLowerCase()) ||
          project.description.toLowerCase().includes(term.toLowerCase()) ||
          project.author.toLowerCase().includes(term.toLowerCase())
      );
    }

    if (tags.length > 0) {
      filtered = filtered.filter((project) =>
        tags.every((tag) => project.tags.includes(tag))
      );
    }

    setFilteredProjects(filtered);
  };

  const countOccurrences = (tag: string, projects: Project[]): number => {
    return projects.reduce((count, project) => {
      return count + (project.tags.includes(tag) ? 1 : 0);
    }, 0);
  };

  return (
    <div className="grid grid-rows-[20px_1fr_20px] justify-center items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <Header />
      <div className="w-full p-4">
        <h2 className="text-2xl mb-4 flex">Search Projects by Tags or Keywords</h2>
        <div className="w-full flex">
          <input
            type="text"
            placeholder="Search by title, description or author..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="p-2 border rounded text-black placeholder-gray-400 search flex flex-grow h-[40px] whitespace-nowrap"
            id="search-bar"
          />
          <TagFilter onTagChange={handleTagChange} checkedTags={selectedTags} />
        </div>

        {loading ? (
          <div className="min-w-[calc(100vw-6rem)] sm:min-w-[calc(100vw-12rem)] h-[calc(100vh-200px)]">
            <Loading />
          </div>
        ) : (
          <>
            <div className="mt-4">
              <p className="text-lg">
                {filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"} found.
              </p>
            </div>
            <div className="mt-6">
              {filteredProjects.length > 0 ? (
                <ul className="space-y-4">
                  {filteredProjects.map((project, index) => (
                    <li key={index} className="flex p-4 border rounded-lg shadow">
                      <img
                        src={project.screenshot_url[0] && project.screenshot_url[0].trim() !== "" ? project.screenshot_url[0] : "../fallback_image/No_image_available.svg"}
                        alt={`Screenshot of ${project.title}`}
                        onError={(e) => (e.currentTarget.src = "fallback_image/No_image_available.svg")}
                        className="object-cover rounded-lg mr-4 h-[112.4px] w-[112.4px] aspect-square"
                      />
                      <div className="flex flex-col justify-between">
                        <a
                          href={`/details/${encodeURIComponent(project.title)}`}
                          className="flex flex-col w-full"
                          rel="noopener noreferrer"
                        >
                          <h3 className="text-lg font-semibold line-clamp-1">{project.title}</h3>
                          <p className="line-clamp-3">{project.description}</p>
                          <div className="mt-2 h-[28px]">
                            Author: {project.author}
                          </div>
                        </a>
                        <div
                          className="relative group z-10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="rounded-lg transition-all duration-300 h-[28px]">
                            <div className="group-hover:bg-black rounded-lg line-clamp-1 group-hover:line-clamp-none transition-all group-hover:h-auto group-hover:border group-hover:border-white group-hover:p-2 px-2 pt-2">
                              {project.tags.map((tag) => (
                                <Tag key={`${tag}-${project.title}`} tag={tag} count={countOccurrences(tag, projects)} />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                
                <div className="min-w-[calc(100vw-6rem)] sm:min-w-[calc(100vw-12rem)] h-[calc(100vh-200px)]">
                    <p>No projects match the search and/or the selected tags.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
