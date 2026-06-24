
"use client";

import React from "react";

interface smartPProps {
  text: string;
  className?: string; 
}

const smartP: React.FC<smartPProps> = ({ text, className }) => {
  return (
    <p  className={className || "mb-4"}>
        {text.split('\n').map((line, index) => (
        <React.Fragment key={index}>
            {line}
            {index < text.split('\n').length - 1 && <br />}
        </React.Fragment>
        ))}
    </p>
  );
};

export default smartP;


