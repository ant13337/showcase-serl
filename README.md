This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# Project Description

Project Description
ShowcaseSERL is a web application developed using Next.js that serves as a platform for showcasing student and researcher projects. The aim is to increase the visibility of academic projects and foster collaboration among students and researchers by providing a user-friendly interface for browsing, filtering, and displaying various projects.

Key Features
Dynamic Project Listing: The application reads project data from a JSON file, allowing it to load and display a list of projects dynamically. Users can filter projects based on title, tags, making it easy to find relevant projects.

Project Detail View: Each project includes a detailed page that presents comprehensive information, such as the project title, description, metadata, and a screenshot.

Kiosk Mode: The application features a kiosk mode that cycles through each project automatically, displaying a summary of the project for public viewing. This mode is ideal for showcasing projects in settings such as educational institutions or events. A QR code is generated for each project, linking directly to its homepage for easy access.

User-Friendly Interface: With a focus on usability, the application offers an intuitive and responsive design that ensures users can navigate and interact with the platform easily. A loading spinner is implemented to inform users during content loading, enhancing the overall user experience.

Technical Specifications
Built with React and Next.js, leveraging modern web technologies to ensure performance and maintainability.
Project data is managed using a JSON specification file, which is periodically reloaded to keep the content up to date.
ShowcaseSERL is designed to inspire collaboration and idea-sharing among students and researchers while providing a robust solution for project visibility. Whether in a classroom setting or on a public display, this application aims to celebrate academic achievements and encourage contributions to the field.

# Prerequisites

- Node.js
- npm (or yarn)

# Install dependencies

npm install

or

yarn install

# Folder Structure

```txt
my-app/
├── .next/
├── app/
│   ├── api/data/
│   │   └── route.tsx
├── components/
│   │   ├── footer.tsx
│   │   ├── header.tsx
│   │   ├── image_display.tsx       <-- the component that displays multiple images on the details page
│   │   ├── loading.tsx     <-- the animated loading spinner
│   │   ├── qrcode.tsx      <-- the component that is responsible for creating a qr-code
│   │   ├── slideshow.tsx       <-- the component that displays everything in the slideshow on the kiosk page
│   │   ├── smart_p.tsx
│   │   ├── tag-filter.tsx      <-- the button with a dropdown and checkboxes as well as searching for specific tag-names in the search page
│   │   └── tag.tsx
│   ├── details/[title]/
│   │   └── page.tsx        <-- the specific project page
│   ├── fonts/
│   ├── kiosk/
│   │   └── page.tsx        <-- a simple page that houses the relatively complex slideshow component
│   ├── search/
│   │   └── page.tsx        <-- the page for searching and filtering different projects
│   ├── config.tsx      <-- a central location for all important variables
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx        <-- the home page
├── node_modules/
├── public/
│   ├── fallback_image/
│   │   └──No_image_available.svg
│   └──data.json        <-- all project data
```

# Config

There is a config file with easy to understand comments to guide you in ["app/config.tsx"]

The project data that the webpage displays is in ["public/data.json"]
Notes:
A date is needed for all projects. This is because the projects are sorted based on how recent they are.
All other attributes do not need a value
Incorrect formatting can also cause issues

This is a template for the data.json content:

```txt
{
    "any unique text": {
        "title": "Title",
        "description": "Description with \n to separate lines. To achieve this easily if you have written your text elsewhere: First you can paste in your text into a temporary file and then use find(\n) and replace(\\n) and then the text should be correctly formatted. Find and replace can be quickly accessed in visual studio code by pressing ctrl + H.",
        "tags": ["Tag name", "Another Tag name"],
        "author": "Author name",
        "screenshot_url": ["Url to the screenshot", "Url to another screenshot"],
        "url": "Url to the github or other project related page",
        "date": "Has to be defined, can be just a number like 1, but I've been using yyyy-mm-dd when testing mostly"
    },
    "any other unique text for next entry":{
        same formatting as above...
    }
}
```

The default image that is displayed when an image cannot be found is in ["public/fallback_image/No_image_available.svg"]

# Run the webpage:

## Getting Started

You can run the development server using one of these commands:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# License

Copyright © 2024 Anton Lindström

This work (source code) is licensed under [MIT](./LICENSE).
