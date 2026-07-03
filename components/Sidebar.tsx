
// components/Sidebar.tsx
import React, { useState } from 'react';
import { LearningTopic, SavedItem } from '../types';
import { LEARNING_TOPICS } from '../constants';

interface SidebarProps {
  selectedTopic: LearningTopic | null;
  onSelectTopic: (topic: LearningTopic) => void;
  onClearTopic: () => void; // New prop for clearing the topic
  savedItems: SavedItem[]; // New prop for saved items
  onSelectSavedItem: (item: SavedItem) => void; // New prop for selecting a saved item
  onSelectPromptEngineering: () => void; // New prop for Prompt Engineering
}

const Sidebar: React.FC<SidebarProps> = ({
  selectedTopic,
  onSelectTopic,
  onClearTopic,
  savedItems,
  onSelectSavedItem,
  onSelectPromptEngineering
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isSavedItemsCollapsed, setIsSavedItemsCollapsed] = useState<boolean>(false); // State for collapsing saved items

  const filteredTopics = LEARNING_TOPICS.filter(topic =>
    topic.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-64 bg-slate-900 text-slate-100 p-4 min-h-screen shadow-2xl fixed left-0 top-0 overflow-y-auto flex flex-col">
      <div className="p-2 mb-4">
        <h2 className="text-2xl font-bold text-white border-b border-slate-700 pb-4">
          Học AI Tiếng Việt
        </h2>
      </div>
      <div className="px-2 mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm chủ đề..."
          className="w-full p-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Tìm kiếm chủ đề học tập"
        />
      </div>
      <nav className="flex-1 px-2">
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3 text-slate-400 uppercase tracking-wider">Công cụ</h3>
          <button
            onClick={onSelectPromptEngineering}
            className="w-full text-left py-2 px-3 rounded-lg transition-colors duration-200 ease-in-out hover:bg-slate-800 flex items-center text-slate-200"
            aria-label="Tìm hiểu về Prompt Engineering"
          >
            <span className="mr-3 text-lg" role="img" aria-label="công cụ">🛠️</span>
            <span>Prompt Engineering</span>
          </button>
        </div>

        <h3 className="text-sm font-semibold mb-3 text-slate-400 uppercase tracking-wider">Chủ đề</h3>
        <ul>
          {filteredTopics.length > 0 ? (
            filteredTopics.map((topic) => (
              <li key={topic} className="mb-1">
                <button
                  onClick={() => onSelectTopic(topic)}
                  className={`w-full text-left py-2 px-3 rounded-lg transition-all duration-200 ease-in-out relative
                    ${selectedTopic === topic
                      ? 'bg-teal-600 hover:bg-teal-700 font-semibold text-white'
                      : 'text-slate-200 hover:bg-slate-800'
                    }`}
                  aria-pressed={selectedTopic === topic}
                >
                  {topic}
                </button>
              </li>
            ))
          ) : (
            <li className="text-slate-400 italic px-3">Không tìm thấy chủ đề.</li>
          )}
        </ul>
      </nav>
      
      <div className="mt-auto p-2">
        <div className="pt-4 border-t border-slate-700">
        <button
          onClick={() => setIsSavedItemsCollapsed(!isSavedItemsCollapsed)}
          className="w-full text-left py-2 px-3 rounded-lg transition-colors duration-200 ease-in-out hover:bg-slate-800 font-semibold text-slate-200 flex items-center justify-between"
          aria-expanded={!isSavedItemsCollapsed}
          aria-controls="saved-items-list"
        >
          Mục đã lưu
          <svg
            className={`w-5 h-5 transition-transform duration-300 ${isSavedItemsCollapsed ? 'rotate-0' : '-rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>
        <div id="saved-items-list" className={`overflow-hidden transition-all duration-300 ease-in-out ${isSavedItemsCollapsed ? 'max-h-0' : 'max-h-96'}`}>
          <ul className="mt-2">
            {savedItems.length > 0 ? (
              savedItems.sort((a, b) => b.savedAt - a.savedAt).map((item) => (
                <li key={item.id} className="mb-1">
                  <button
                    onClick={() => onSelectSavedItem(item)}
                    className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-800 transition-colors duration-200 ease-in-out flex items-center text-slate-300"
                    aria-label={`Tải nội dung: ${item.title}`}
                  >
                    <span className="mr-3" role="img" aria-label={item.contentType === 'topic' ? "chủ đề" : "tìm kiếm"}>
                      {item.contentType === 'topic' ? '📚' : '🔍'}
                    </span>
                    <span className="truncate flex-1">{item.title}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="text-slate-400 italic px-3 py-2">Chưa có mục nào được lưu.</li>
            )}
          </ul>
        </div>
      </div>
        <div className="mt-4 pt-4 border-t border-slate-700">
            <button
            onClick={onClearTopic}
            className="w-full text-center py-2 px-4 rounded-lg transition-colors duration-200 ease-in-out bg-slate-800 hover:bg-red-700/50 font-semibold text-slate-300 hover:text-white"
            aria-label="Xóa chủ đề và tìm kiếm đã chọn"
            >
            Xóa lựa chọn
            </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
