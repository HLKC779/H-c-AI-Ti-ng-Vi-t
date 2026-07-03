// types.ts
// Fix: Import specific types for video generation operation
import { Operation, GenerateVideosResponse, GenerateVideosMetadata } from '@google/genai';

export type LearningTopic =
  | 'Artificial Intelligence'
  | 'Deep Learning'
  | 'Machine Learning'
  | 'Neural Networks'
  | 'Data Analytics'
  | 'Data Science'
  | 'Computer Vision'
  | 'Big Data'
  | 'Chuyển đổi số'
  | 'Natural Language Processing (NLP)'
  | 'Generative AI'
  | 'AI trong Y tế'
  | 'AI trong Doanh nghiệp'
  | 'Optical Character Recognition (OCR)'
  | 'Công nghệ giọng nói (ASR, TTS)'
  | 'Trợ lý ảo & Chatbots'
  | 'Camera AI & Giám sát thông minh'
  | 'Nhận diện khuôn mặt';

export interface GroundingUrl {
  uri: string;
  title?: string;
}

// New interface for carousel images with captions
export interface CarouselImage {
  url: string;
  caption: string;
}

export interface GeneratedContentResult {
  text: string;
  groundingUrls: GroundingUrl[];
  imageUrls?: CarouselImage[]; // Changed from string[] for carousel feature with captions
  videoUri?: string; // Optional video URL for topic introduction
  // Store the full Operation object for video generation polling
  // Fix: Use correct generic arguments for Operation type
  videoOperation?: Operation<GenerateVideosResponse, GenerateVideosMetadata>;
  videoPrompt?: string; // New field for the video prompt
  youtubeVideoId?: string; // New field for YouTube video ID
}

export type ContentType = 'topic' | 'search';

export interface SavedItem {
  id: string; // Unique ID (e.g., topic name or 'search-{query}')
  title: string; // Display title (e.g., "Artificial Intelligence" or "Search results for 'AI news'")
  contentType: ContentType;
  queryOrTopic: string; // Original topic name or search query
  savedAt: number; // Timestamp for sorting
}

// New types for the Quiz feature
export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export type Quiz = QuizQuestion[];

// New types for the Chatbot feature
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isTyping?: boolean;
}