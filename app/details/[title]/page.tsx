"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "../../components/header";
import Footer from "../../components/footer";
import Tag from "../../components/tag";
import Loading from "../../components/loading"; 
import ImageDisplay from "../../components/image_display"; 
import SmartP from "../../components/smart_p";
import { APP_CONFIG } from "../../config";

//export const revalidate = 60;

interface Project {
  title: string;
  description: string;
  tags: string[];
  author: string;
  screenshot_url: string[];
  url: string;
  date: Date;
}

const fetchProjectByTitle = async (projectTitle: string): Promise<Project | null> => {
  const response = await fetch("/api/data"); // Use your API route

  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  const data: Record<string, Project> = await response.json();

  return Object.values(data).find((project) => project.title === projectTitle) || null;
};


const ProjectDetails = () => {
  const { title } = useParams(); // Get title from URL
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true); // Track loading state
  let initialLoad = false;

  useEffect(() => {
    if (title) {
      const loadProject = async () => {
        if(!initialLoad){
          setLoading(true); // Set loading to true before fetching data
          initialLoad = true;
        }
        try {
          const fetchedProject = await fetchProjectByTitle(decodeURIComponent(title as string));
          setProject(fetchedProject);
          //console.log("Fetching projects...");
        } catch (error) {
          console.error("Error fetching project:", error);
          setLoading(true);
        }
        setLoading(false); // Set loading to false after data is fetched
      };

      loadProject();

      const intervalId = setInterval(loadProject, APP_CONFIG.refreshInterval); // Fetch project data every 10 seconds

      return () => clearInterval(intervalId); // Clean up interval on component unmount
    }
  }, [title]);


  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <Header />
      <main className="flex-grow p-4">
        {loading ? (
          <Loading/>
        ) : project ? (
          <article className="max-w-3xl mx-auto my-8">
            <h1 className="text-3xl font-bold mb-4">{project.title}</h1>

            <ImageDisplay imageUrls={project.screenshot_url} />

            {/* Use array mapping to handle line breaks in the description */}
            <SmartP text={project.description}></SmartP>

            {/* Tags and author */}
            <p className="mb-4"><strong>Author:</strong> {project.author}</p>
            <div className="mb-4"><strong>Tags:</strong></div>
            <div className="flex flex-wrap mb-4">
              {project.tags
                .slice() // Create a shallow copy of the array to avoid mutating the original
                .sort((a, b) => a.localeCompare(b)) // Sort the tags alphabetically
                .map((tag) => (
                  <Tag key={`${tag}`} tag={tag} />
              ))}
            </div>
            {/* Links */}
            <div className="flex flex-wrap">
              <a 
                href={project.url} 
                className="flex whitespace-nowrap external-link" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                Visit Project
                <img
                  src="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiA/PjxzdmcgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTE5LDE0IEwxOSwxOSBDMTksMjAuMTA0NTY5NSAxOC4xMDQ1Njk1LDIxIDE3LDIxIEw1LDIxIEMzLjg5NTQzMDUsMjEgMywyMC4xMDQ1Njk1IDMsMTkgTDMsNyBDMyw1Ljg5NTQzMDUgMy44OTU0MzA1LDUgNSw1IEwxMCw1IEwxMCw3IEw1LDcgTDUsMTkgTDE3LDE5IEwxNywxNCBMMTksMTQgWiBNMTguOTk3MTAwMSw2LjQxNDIxMzU2IEwxMS43MDQyMDY4LDEzLjcwNzEwNjggTDEwLjI4OTk5MzMsMTIuMjkyODkzMiBMMTcuNTgyODg2NSw1IEwxMi45OTcxMDAxLDUgTDEyLjk5NzEwMDEsMyBMMjAuOTk3MTAwMSwzIEwyMC45OTcxMDAxLDExIEwxOC45OTcxMDAxLDExIEwxOC45OTcxMDAxLDYuNDE0MjEzNTYgWiIgZmlsbC1ydWxlPSJldmVub2RkIi8+PC9zdmc+"
                  alt="Icon"
                  className="invert"
                />
              </a>
              <a 
                href={"/kiosk?project=" + encodeURIComponent(project.title)}
                className="flex whitespace-nowrap ml-2 external-link" 
              >
                Open in kiosk
                <img
                  src="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiA/PjxzdmcgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTE5LDE0IEwxOSwxOSBDMTksMjAuMTA0NTY5NSAxOC4xMDQ1Njk1LDIxIDE3LDIxIEw1LDIxIEMzLjg5NTQzMDUsMjEgMywyMC4xMDQ1Njk1IDMsMTkgTDMsNyBDMyw1Ljg5NTQzMDUgMy44OTU0MzA1LDUgNSw1IEwxMCw1IEwxMCw3IEw1LDcgTDUsMTkgTDE3LDE5IEwxNywxNCBMMTksMTQgWiBNMTguOTk3MTAwMSw2LjQxNDIxMzU2IEwxMS43MDQyMDY4LDEzLjcwNzEwNjggTDEwLjI4OTk5MzMsMTIuMjkyODkzMiBMMTcuNTgyODg2NSw1IEwxMi45OTcxMDAxLDUgTDEyLjk5NzEwMDEsMyBMMjAuOTk3MTAwMSwzIEwyMC45OTcxMDAxLDExIEwxOC45OTcxMDAxLDExIEwxOC45OTcxMDAxLDYuNDE0MjEzNTYgWiIgZmlsbC1ydWxlPSJldmVub2RkIi8+PC9zdmc+"
                  alt="Icon"
                  className="invert"
                />
              </a>
              <p className="ml-8">{""+project.date}</p>
            </div>

          </article>
        ) : (
          <div className="text-lg text-center mt-6">Project not found.</div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProjectDetails;
