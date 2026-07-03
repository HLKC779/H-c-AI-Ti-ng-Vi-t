
// components/ChatbotFab.tsx
import React from 'react';

interface ChatbotFabProps {
  onClick: () => void;
}

const ChatbotFab: React.FC<ChatbotFabProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 z-40 bg-teal-600 text-white rounded-full p-4 shadow-xl hover:bg-teal-700 transition-all duration-300 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-teal-500/50"
      aria-label="Mở Trợ lý AI"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M0 0h24v24H0V0z" fill="none" />
        <path d="M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V4c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z" />
      </svg>
    </button>
  );
};

export default ChatbotFab;
