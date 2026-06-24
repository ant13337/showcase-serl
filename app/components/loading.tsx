import React from "react";

interface LoadingProps {
  message?: string;
  color?: string; // Optional color prop
}

const Loading: React.FC<LoadingProps> = ({ message = "Loading...", color = "white" }) => {
  return (
    <div
      className="flex flex-col items-center justify-center col-span-full"
      style={{ height: "100%", color }}
    >
      <div className="text-lg text-center mt-6">{message}</div>
      <div
        className="loader"
        style={{
          // Use as a string to bypass TypeScript error
          '--loader-color': color as unknown as string, 
        } as React.CSSProperties} // Ensure TypeScript understands it
      ></div>
    </div>
  );
};

export default Loading;
