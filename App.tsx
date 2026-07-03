// App.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ContentDisplay from './components/ContentDisplay';
import GlobalSearchBar from './components/GlobalSearchBar';
import QuizComponent from './components/Quiz';
import ChatbotFab from './components/ChatbotFab';
import Chatbot from './components/Chatbot';
import { LearningTopic, GroundingUrl, GeneratedContentResult, SavedItem, ContentType, Quiz, CarouselImage } from './types';
import { generateLearningContent, performGlobalSearch, getVideosOperation, generatePromptEngineeringContent, generateQuizForTopic } from './services/geminiService';
import { Operation, GenerateVideosResponse, GenerateVideosMetadata } from '@google/genai';

const App: React.FC = () => {
  // State for topic learning
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(null);
  const [topicContent, setTopicContent] = useState<string | null>(null);
  const [topicGroundingUrls, setTopicGroundingUrls] = useState<GroundingUrl[] | null>(null);
  const [topicImageUrls, setTopicImageUrls] = useState<CarouselImage[] | null>(null);
  const [topicYoutubeVideoId, setTopicYoutubeVideoId] = useState<string | null>(null);
  const [isTopicLoading, setIsTopicLoading] = useState<boolean>(false);
  const [topicError, setTopicError] = useState<string | null>(null);

  // State for video generation
  const [topicVideoUri, setTopicVideoUri] = useState<string | null>(null);
  const [topicVideoOperation, setTopicVideoOperation] = useState<Operation<GenerateVideosResponse, GenerateVideosMetadata> | null>(null);
  const [topicVideoPrompt, setTopicVideoPrompt] = useState<string | null>(null);
  const [isVideoGenerating, setIsVideoGenerating] = useState<boolean>(false);
  const [videoGenerationProgress, setVideoGenerationProgress] = useState<number | null>(null);
  const [videoGenerationError, setVideoGenerationError] = useState<string | null>(null);
  const videoPollingIntervalRef = useRef<number | null>(null);

  // State for global search
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string | null>(null);
  const [globalSearchResults, setGlobalSearchResults] = useState<GeneratedContentResult | null>(null);
  const [isGlobalSearching, setIsGlobalSearching] = useState<boolean>(false);
  const [globalSearchError, setGlobalSearchError] = useState<string | null>(null);

  // State for saved items
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  
  // New state for Quiz feature
  const [quizContent, setQuizContent] = useState<Quiz | null>(null);
  const [isQuizVisible, setIsQuizVisible] = useState<boolean>(false);
  const [isQuizLoading, setIsQuizLoading] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // New state for Chatbot feature
  const [isChatbotOpen, setIsChatbotOpen] = useState<boolean>(false);

  // Unified state for ContentDisplay
  const [displayTitle, setDisplayTitle] = useState<string | null>(null);
  const [displayContent, setDisplayContent] = useState<string | null>(null);
  const [displayGroundingUrls, setDisplayGroundingUrls] = useState<GroundingUrl[] | null>(null);
  const [displayImageUrls, setDisplayImageUrls] = useState<CarouselImage[] | null>(null);
  const [displayVideoUri, setDisplayVideoUri] = useState<string | null>(null);
  const [displayVideoPrompt, setDisplayVideoPrompt] = useState<string | null>(null);
  const [displayYoutubeVideoId, setDisplayYoutubeVideoId] = useState<string | null>(null);
  const [displayVideoGenerationProgress, setDisplayVideoGenerationProgress] = useState<number | null>(null);
  const [displayIsLoading, setDisplayIsLoading] = useState<boolean>(false);
  const [displayError, setDisplayError] = useState<string | null>(null);
  
  // States for the currently displayed content's save status
  const [currentDisplayItemId, setCurrentDisplayItemId] = useState<string | null>(null);
  const [currentDisplayContentType, setCurrentDisplayContentType] = useState<ContentType | null>(null);
  const [currentDisplayQueryOrTopic, setCurrentDisplayQueryOrTopic] = useState<string | null>(null);

  // --- Local Storage for Saved Items ---
  useEffect(() => {
    const storedSavedItems = localStorage.getItem('vietnameseAILearningSavedItems');
    if (storedSavedItems) {
      try {
        setSavedItems(JSON.parse(storedSavedItems));
      } catch (e) {
        console.error("Failed to parse saved items from local storage", e);
        setSavedItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vietnameseAILearningSavedItems', JSON.stringify(savedItems));
  }, [savedItems]);


  // --- Topic Content Fetching ---
  const fetchTopicContent = useCallback(async (topic: LearningTopic) => {
    setIsTopicLoading(true);
    setTopicError(null);
    setTopicContent(null);
    setTopicGroundingUrls(null);
    setTopicImageUrls(null);
    setTopicYoutubeVideoId(null);
    setTopicVideoUri(null);
    setTopicVideoOperation(null);
    setTopicVideoPrompt(null);
    setIsVideoGenerating(false);
    setVideoGenerationError(null);
    setVideoGenerationProgress(null);

    // Clear any existing polling interval
    if (videoPollingIntervalRef.current) {
      clearInterval(videoPollingIntervalRef.current);
      videoPollingIntervalRef.current = null;
    }

    // Set unified display state for Loading view
    setDisplayTitle(topic);
    setDisplayContent(null);
    setDisplayIsLoading(true);
    setDisplayError(null);
    setDisplayGroundingUrls(null);
    setDisplayImageUrls(null);
    setDisplayVideoUri(null);
    setDisplayVideoPrompt(null);
    setDisplayYoutubeVideoId(null);
    setDisplayVideoGenerationProgress(null);

    setCurrentDisplayItemId(topic);
    setCurrentDisplayContentType('topic');
    setCurrentDisplayQueryOrTopic(topic);

    try {
      const { text, groundingUrls, imageUrls, videoOperation, videoPrompt, youtubeVideoId } = await generateLearningContent(topic);
      setTopicContent(text);
      setTopicGroundingUrls(groundingUrls.length > 0 ? groundingUrls : null);
      setTopicImageUrls(imageUrls || null);
      setTopicYoutubeVideoId(youtubeVideoId || null);
      setTopicVideoPrompt(videoPrompt || null);

      // Sync fetched values to the Display states
      setDisplayContent(text);
      setDisplayGroundingUrls(groundingUrls.length > 0 ? groundingUrls : null);
      setDisplayImageUrls(imageUrls || null);
      setDisplayYoutubeVideoId(youtubeVideoId || null);
      setDisplayVideoPrompt(videoPrompt || null);

      if (videoOperation) {
        setTopicVideoOperation(videoOperation);
        setIsVideoGenerating(true);
        setVideoGenerationError(null);
      } else {
        setIsVideoGenerating(false);
      }
    } catch (err: any) {
      console.error('Failed to fetch topic content:', err);
      setTopicError(err.message || 'Không thể tải nội dung chủ đề. Vui lòng thử lại.');
      setDisplayError(err.message || 'Không thể tải nội dung chủ đề. Vui lòng thử lại.');
    } finally {
      setIsTopicLoading(false);
      setDisplayIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTopic) {
      // Clear global search states when a topic is selected
      setGlobalSearchQuery(null);
      setGlobalSearchResults(null);
      setIsGlobalSearching(false);
      setGlobalSearchError(null);

      fetchTopicContent(selectedTopic);
    }
  }, [selectedTopic, fetchTopicContent]);


  // --- Video Generation Polling ---
  useEffect(() => {
    if (topicVideoOperation) {
      if (videoPollingIntervalRef.current) {
        clearInterval(videoPollingIntervalRef.current);
      }

      const pollVideoStatus = async () => {
        try {
          const result = await getVideosOperation(topicVideoOperation);
          if (result.done) {
            clearInterval(videoPollingIntervalRef.current!);
            videoPollingIntervalRef.current = null;
            setIsVideoGenerating(false);
            if (result.error) {
              setVideoGenerationError(result.error);
            } else if (result.videoUri) {
              setTopicVideoUri(result.videoUri);
            } else {
              setVideoGenerationError('Không tìm thấy URL video.');
            }
            setTopicVideoOperation(null);
            setVideoGenerationProgress(null);
          } else {
            setVideoGenerationProgress(result.progress ?? null);
          }
        } catch (err: any) {
          console.error('Error during video polling:', err);
          clearInterval(videoPollingIntervalRef.current!);
          videoPollingIntervalRef.current = null;
          setIsVideoGenerating(false);
          setTopicVideoOperation(null);
          setVideoGenerationProgress(null);

          if (String(err).includes("API key may be invalid or not selected")) {
            setVideoGenerationError(`Lỗi khóa API khi tạo video: ${err.message}. Vui lòng thử chọn lại khóa API.`);
          } else {
            setVideoGenerationError(`Lỗi khi kiểm tra trạng thái video: ${err.message || 'Lỗi không xác định.'}`);
          }
        }
      };

      videoPollingIntervalRef.current = window.setInterval(pollVideoStatus, 5000);
      pollVideoStatus();
    } else {
      if (videoPollingIntervalRef.current) {
        clearInterval(videoPollingIntervalRef.current);
        videoPollingIntervalRef.current = null;
      }
    }

    return () => {
      if (videoPollingIntervalRef.current) {
        clearInterval(videoPollingIntervalRef.current);
        videoPollingIntervalRef.current = null;
      }
    };
  }, [topicVideoOperation]);

  // Reactive effect to sync video outcomes directly to Display states
  useEffect(() => {
    if (selectedTopic && currentDisplayItemId === selectedTopic) {
      setDisplayVideoUri(topicVideoUri);
      setDisplayVideoPrompt(topicVideoPrompt);
      setDisplayVideoGenerationProgress(videoGenerationProgress);
    }
  }, [topicVideoUri, topicVideoPrompt, videoGenerationProgress, selectedTopic, currentDisplayItemId]);


  // --- Global Search Handling ---
  const handleGlobalSearchSubmit = useCallback(async (query: string) => {
    setSelectedTopic(null);
    setGlobalSearchQuery(query);
    setIsGlobalSearching(true);
    setGlobalSearchError(null);
    setGlobalSearchResults(null);

    // Prepare display states for loading search
    setDisplayTitle(`Tìm kiếm: "${query}"`);
    setDisplayContent(null);
    setDisplayIsLoading(true);
    setDisplayError(null);
    setDisplayGroundingUrls(null);
    setDisplayImageUrls(null);
    setDisplayVideoUri(null);
    setDisplayVideoPrompt(null);
    setDisplayYoutubeVideoId(null);
    setDisplayVideoGenerationProgress(null);

    setCurrentDisplayItemId(`search-${query}`);
    setCurrentDisplayContentType('search');
    setCurrentDisplayQueryOrTopic(query);

    try {
      const result = await performGlobalSearch(query);
      setGlobalSearchResults(result);
      
      setDisplayContent(result.text);
      setDisplayGroundingUrls(result.groundingUrls || []);
    } catch (err: any) {
      console.error('Failed to perform global search:', err);
      setGlobalSearchError(err.message || 'Không thể tìm kiếm nội dung. Vui lòng thử lại.');
      setDisplayError(err.message || 'Không thể tìm kiếm nội dung. Vui lòng thử lại.');
    } finally {
      setIsGlobalSearching(false);
      setDisplayIsLoading(false);
    }
  }, []);


  // --- Prompt Engineering Guide Handling ---
  const handleSelectPromptEngineering = useCallback(async () => {
    setSelectedTopic(null);
    setGlobalSearchQuery(null);
    setGlobalSearchResults(null);

    setDisplayTitle('Prompt Engineering');
    setDisplayContent(null);
    setDisplayIsLoading(true);
    setDisplayError(null);
    setDisplayGroundingUrls(null);
    setDisplayImageUrls(null);
    setDisplayVideoUri(null);
    setDisplayVideoPrompt(null);
    setDisplayYoutubeVideoId(null);
    setDisplayVideoGenerationProgress(null);

    setCurrentDisplayItemId('prompt-engineering');
    setCurrentDisplayContentType('search');
    setCurrentDisplayQueryOrTopic('Prompt Engineering');

    try {
      const result = await generatePromptEngineeringContent();
      setDisplayContent(result.text);
    } catch (err: any) {
      console.error('Failed to load Prompt Engineering guide:', err);
      setDisplayError(err.message || 'Không thể tải nội dung Prompt Engineering.');
    } finally {
      setDisplayIsLoading(false);
    }
  }, []);


  // --- Save / Unsave Bookmark Toggle ---
  const handleSaveToggle = useCallback(() => {
    if (!currentDisplayItemId) return;
    const exists = savedItems.some(item => item.id === currentDisplayItemId);
    if (exists) {
      setSavedItems(prev => prev.filter(item => item.id !== currentDisplayItemId));
    } else {
      const newItem: SavedItem = {
        id: currentDisplayItemId,
        title: displayTitle || 'Không có tiêu đề',
        contentType: currentDisplayContentType || 'topic',
        queryOrTopic: currentDisplayQueryOrTopic || '',
        savedAt: Date.now(),
      };
      setSavedItems(prev => [...prev, newItem]);
    }
  }, [currentDisplayItemId, displayTitle, currentDisplayContentType, currentDisplayQueryOrTopic, savedItems]);


  // --- Saved Item Load Action ---
  const handleSelectSavedItem = useCallback((item: SavedItem) => {
    if (item.contentType === 'topic') {
      setSelectedTopic(item.queryOrTopic as LearningTopic);
    } else {
      if (item.queryOrTopic === 'Prompt Engineering') {
        handleSelectPromptEngineering();
      } else {
        handleGlobalSearchSubmit(item.queryOrTopic);
      }
    }
  }, [handleSelectPromptEngineering, handleGlobalSearchSubmit]);


  // --- Clear Current Topic or Search Selection ---
  const handleClearSelection = useCallback(() => {
    setSelectedTopic(null);
    setGlobalSearchQuery(null);
    setGlobalSearchResults(null);
    
    setDisplayTitle(null);
    setDisplayContent(null);
    setDisplayGroundingUrls(null);
    setDisplayImageUrls(null);
    setDisplayVideoUri(null);
    setDisplayVideoPrompt(null);
    setDisplayYoutubeVideoId(null);
    setDisplayVideoGenerationProgress(null);
    setDisplayIsLoading(false);
    setDisplayError(null);

    setCurrentDisplayItemId(null);
    setCurrentDisplayContentType(null);
    setCurrentDisplayQueryOrTopic(null);
  }, []);


  // --- Start Quiz Action ---
  const handleStartQuiz = useCallback(async () => {
    if (!selectedTopic) return;
    setIsQuizVisible(true);
    setIsQuizLoading(true);
    setQuizError(null);
    setQuizContent(null);

    try {
      const quiz = await generateQuizForTopic(selectedTopic);
      setQuizContent(quiz);
    } catch (err: any) {
      console.error('Failed to generate quiz for topic:', err);
      setQuizError(err.message || 'Không thể tạo bài kiểm tra. Vui lòng kiểm tra lại cấu hình phím API.');
    } finally {
      setIsQuizLoading(false);
    }
  }, [selectedTopic]);


  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
      {/* Navigation Sidebar */}
      <Sidebar
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        onClearTopic={handleClearSelection}
        savedItems={savedItems}
        onSelectSavedItem={handleSelectSavedItem}
        onSelectPromptEngineering={handleSelectPromptEngineering}
      />

      {/* Main Panel Content Container */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Sticky Search Header */}
        <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200/80 p-4 z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-slate-800 tracking-tight">📚 Học AI Tiếng Việt</span>
          </div>
          <div className="w-full sm:max-w-md">
            <GlobalSearchBar
              onSearchSubmit={handleGlobalSearchSubmit}
              isLoading={isGlobalSearching}
            />
          </div>
        </header>

        {/* Primary Interactive Learning Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto">
          <ContentDisplay
            title={displayTitle}
            content={displayContent}
            groundingUrls={displayGroundingUrls}
            imageUrls={displayImageUrls}
            videoUri={displayVideoUri}
            videoPrompt={displayVideoPrompt}
            youtubeVideoId={displayYoutubeVideoId}
            videoGenerationProgress={displayVideoGenerationProgress}
            isVideoGenerating={currentDisplayItemId === selectedTopic ? isVideoGenerating : false}
            videoGenerationError={currentDisplayItemId === selectedTopic ? videoGenerationError : null}
            isLoading={displayIsLoading}
            error={displayError}
            isSaved={savedItems.some(item => item.id === currentDisplayItemId)}
            onSaveToggle={handleSaveToggle}
            onStartQuiz={handleStartQuiz}
            contentType={currentDisplayContentType}
          />
        </main>
      </div>

      {/* Pop-up Quiz Modal */}
      {isQuizVisible && (
        <QuizComponent
          topic={selectedTopic || ''}
          questions={quizContent}
          error={quizError}
          onClose={() => setIsQuizVisible(false)}
          onRetry={handleStartQuiz}
        />
      )}

      {/* Sticky Interactive Copilot Chatbot */}
      <ChatbotFab onClick={() => setIsChatbotOpen(prev => !prev)} />
      {isChatbotOpen && <Chatbot onClose={() => setIsChatbotOpen(false)} />}
    </div>
  );
};

export default App;
