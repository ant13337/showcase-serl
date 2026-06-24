"use client"; // Client-side component

import React, { useEffect, useState, useRef } from "react";
import { APP_CONFIG } from "../config";

interface Project {
  title: string;
  description: string;
  tags: string[];
  author: string;
  screenshots_path: string;
  url: string;
}

interface TagCount {
  tag: string;
  count: number;
}

const fetchProjects = async (): Promise<Project[]> => {
  const response = await fetch('/api/data');
  
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }

  const rawJsonData = await response.json();
  const data = rawJsonData as Record<string, Project>;

  return Object.values(data);
};

interface TagFilterProps {
  onTagChange: (selectedTags: string[]) => void;
  checkedTags: string[]; // New prop to manage checked tags
}

export default function TagFilter({ onTagChange, checkedTags }: TagFilterProps) {
  const [tags, setTags] = useState<TagCount[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]); // Local state for selected tags
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null); // To reference the dropdown container

  useEffect(() => {
    const loadProjects = async () => {
      try {
        //console.log("updating tag-filter");
        const projects = await fetchProjects();
        const tagMap: Record<string, number> = {};

        projects.forEach((project) => {
          project.tags.forEach((tag) => {
            tagMap[tag] = (tagMap[tag] || 0) + 1;
          });
        });

        const tagArray = Object.keys(tagMap).map((tag) => ({
          tag,
          count: tagMap[tag],
        }));

        tagArray.sort((a, b) => a.tag.localeCompare(b.tag));
        setTags(tagArray);
      } catch (error) {
        console.error('Error loading projects:', error);
      }
    };

    loadProjects(); // Initial fetch

    const interval = setInterval(loadProjects, APP_CONFIG.refreshInterval); // Fetch data every 10 seconds

    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  // Update local selectedTags state when checkedTags changes
  useEffect(() => {
    setSelectedTags(checkedTags);
  }, [checkedTags]);

  const handleTagSelection = (tag: string) => {
    const updatedSelectedTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];

    setSelectedTags(updatedSelectedTags);
    onTagChange(updatedSelectedTags); // Pass updated tags to the parent
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false); // Close dropdown if click is outside
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Filter tags based on search term or if they are selected
  const filteredTags = tags.filter(
    (tag) =>
      tag.tag.toLowerCase().includes(searchTerm.toLowerCase()) || selectedTags.includes(tag.tag)
  );

  return (
    <div className="relative w-full md:max-w-xs sm:max-w-[15rem] " ref={dropdownRef}>
      {/* Dropdown Button */}
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="w-full bg-gray-800 text-white p-2 rounded shadow-lg whitespace-nowrap"
      >
        Filter by Tags
      </button>

      {/* Dropdown Content */}
      {isDropdownOpen && (
        <div className="absolute top-full left-0 w-full mt-2 p-4 bg-white border rounded shadow-lg z-20">
          {/* Search Bar */}
          <input
            type="text"
            placeholder="Search tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 mb-4 border rounded text-black placeholder-gray-400"
            style={{ color: "black" }} // Ensure typed input is easily readable
          />

          {/* Tag List */}
          <ul className="max-h-60 overflow-y-auto">
            {filteredTags.length > 0 ? (
              filteredTags.map((tag) => {
                const isPartOfSearch = tag.tag.toLowerCase().includes(searchTerm.toLowerCase());
                const isSelected = selectedTags.includes(tag.tag);

                return (
                  <li
                    key={tag.tag}
                    className={`flex items-center mb-2 ${!isPartOfSearch && isSelected ? 'opacity-50' : ''
                      }`} // Add opacity for non-matching but selected tags
                  >
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected} // Use selectedTags state
                        onChange={() => handleTagSelection(tag.tag)}
                        className="mr-2"
                      />
                      <span className="text-gray-800">
                        {tag.tag} ({tag.count})
                      </span>
                    </label>
                  </li>
                );
              })
            ) : (
              <p className="text-gray-500">No tags found</p> // No tags match search
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
