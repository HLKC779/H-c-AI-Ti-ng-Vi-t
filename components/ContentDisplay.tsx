// components/ContentDisplay.tsx
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Volume2, VolumeX, Pause, Play, Bookmark, Brain, Globe, Video, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GroundingUrl, CarouselImage, ContentType } from '../types';
import ImageCarousel from './ImageCarousel';

interface ContentDisplayProps {
  title: string | null;
  content: string | null;
  groundingUrls: GroundingUrl[] | null;
  imageUrls: CarouselImage[] | null;
  videoUri: string | null;
  videoPrompt: string | null;
  youtubeVideoId: string | null;
  videoGenerationProgress: number | null;
  isVideoGenerating: boolean;
  videoGenerationError: string | null;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onSaveToggle: () => void;
  onStartQuiz?: () => void;
  contentType: ContentType | null;
}

const cleanMarkdownForSpeech = (markdown: string): string => {
  if (!markdown) return '';
  return markdown
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove headers (#)
    .replace(/#+\s+(.*)/g, '$1')
    // Remove bold/italic (**, *, __, _)
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove images ![alt](url) -> ''
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    // Remove lists markers
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    // Remove blockquotes
    .replace(/^\s*>\s+/gm, '')
    // Remove extra whitespace
    .replace(/\n+/g, ' ')
    .trim();
};

const ContentDisplay: React.FC<ContentDisplayProps> = ({
  title,
  content,
  groundingUrls,
  imageUrls,
  videoUri,
  videoPrompt,
  youtubeVideoId,
  videoGenerationProgress,
  isVideoGenerating,
  videoGenerationError,
  isLoading,
  error,
  isSaved,
  onSaveToggle,
  onStartQuiz,
  contentType,
}) => {
  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Stop speech when content or title changes, or when component unmounts
  useEffect(() => {
    stopSpeech();
    return () => {
      stopSpeech();
    };
  }, [title, content]);

  const startSpeech = () => {
    if (!content) return;
    try {
      window.speechSynthesis.cancel(); // Stop any current speech

      const cleanText = cleanMarkdownForSpeech(content);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'vi-VN';

      // Find Vietnamese voice if available
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find(voice => 
        voice.lang.toLowerCase().includes('vi') || 
        voice.name.toLowerCase().includes('vietnam')
      );
      if (viVoice) {
        utterance.voice = viVoice;
      }

      utterance.onend = () => {
        setSpeechState('idle');
      };

      utterance.onerror = (e) => {
        console.error('Speech synthesis error:', e);
        setSpeechState('idle');
      };

      utteranceRef.current = utterance;
      setSpeechState('playing');
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Failed to initialize Speech Synthesis:', err);
      setSpeechState('idle');
    }
  };

  const pauseSpeech = () => {
    if (speechState === 'playing') {
      window.speechSynthesis.pause();
      setSpeechState('paused');
    }
  };

  const resumeSpeech = () => {
    if (speechState === 'paused') {
      window.speechSynthesis.resume();
      setSpeechState('playing');
    }
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setSpeechState('idle');
    utteranceRef.current = null;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-xl min-h-[400px]">
        <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-6 text-slate-600 font-medium text-lg animate-pulse">Đang chuẩn bị nội dung và tạo video...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-700 shadow-sm max-w-2xl mx-auto my-8">
        <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
        <h3 className="text-xl font-bold mb-2">Đã xảy ra lỗi</h3>
        <p className="text-slate-600 mb-6">{error}</p>
      </div>
    );
  }

  if (!title || !content) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl shadow-sm border border-slate-100 min-h-[400px]">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
          <Sparkles className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">Bắt đầu học ngay</h3>
        <p className="text-slate-500 max-w-md">
          Chọn một chủ đề học tập từ thanh bên hoặc tìm kiếm bất kỳ khái niệm AI nào để bắt đầu hành trình khám phá thế giới Trí tuệ Nhân tạo bằng tiếng Việt.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 lg:p-10 border border-slate-100">
      {/* Title Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-6 mb-8 gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest text-teal-600 uppercase">
            {contentType === 'topic' ? '📚 Chủ đề học tập' : '🔍 Kết quả tìm kiếm'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 leading-tight tracking-tight font-sans">
            {title}
          </h1>
        </div>

        {/* Header Actions Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Read Aloud Controller */}
          <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
            {speechState === 'idle' ? (
              <button
                onClick={startSpeech}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-teal-700 hover:bg-teal-50 transition-all border border-slate-200 shadow-xs"
                title="Đọc nội dung bằng tiếng Việt"
              >
                <Volume2 className="w-4 h-4 text-teal-600" />
                <span>Đọc thành tiếng</span>
              </button>
            ) : (
              <div className="flex items-center gap-1">
                {/* Wave indicator */}
                <div className="flex items-center gap-0.5 px-2">
                  <span className={`w-1 h-3 bg-teal-500 rounded-full ${speechState === 'playing' ? 'animate-[pulse_1s_infinite]' : ''}`} />
                  <span className={`w-1 h-4 bg-teal-500 rounded-full ${speechState === 'playing' ? 'animate-[pulse_1.2s_infinite_0.2s]' : ''}`} />
                  <span className={`w-1 h-2 bg-teal-500 rounded-full ${speechState === 'playing' ? 'animate-[pulse_0.8s_infinite_0.4s]' : ''}`} />
                </div>
                
                {speechState === 'playing' ? (
                  <button
                    onClick={pauseSpeech}
                    className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 transition-colors"
                    title="Tạm dừng đọc"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={resumeSpeech}
                    className="p-1.5 rounded-md hover:bg-slate-200 text-slate-700 transition-colors"
                    title="Tiếp tục đọc"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={stopSpeech}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
                  title="Dừng đọc"
                >
                  <VolumeX className="w-4 h-4 text-red-600" />
                  <span>Dừng</span>
                </button>
              </div>
            )}
          </div>

          {/* Bookmark Button */}
          <button
            onClick={onSaveToggle}
            className={`flex items-center justify-center p-2.5 rounded-lg border transition-all ${
              isSaved
                ? 'bg-teal-50 border-teal-200 text-teal-600'
                : 'bg-white border-slate-200 text-slate-500 hover:text-teal-600 hover:bg-slate-50'
            }`}
            title={isSaved ? 'Hủy lưu bài viết' : 'Lưu bài viết'}
            aria-label="Lưu bài viết"
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-teal-600' : ''}`} />
          </button>

          {/* Quiz Button */}
          {contentType === 'topic' && onStartQuiz && (
            <button
              onClick={onStartQuiz}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <Brain className="w-4 h-4" />
              <span>Làm bài kiểm tra</span>
            </button>
          )}
        </div>
      </header>

      {/* Media section (Images Carousel) */}
      {imageUrls && imageUrls.length > 0 && (
        <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <h3 className="text-sm font-bold text-slate-500 mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" /> Hình ảnh minh họa tạo bởi AI
          </h3>
          <ImageCarousel images={imageUrls} altText={title} />
        </div>
      )}

      {/* Interactive Video Segment */}
      {(youtubeVideoId || isVideoGenerating || videoUri || videoGenerationError) && (
        <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* YouTube Video Section */}
          {youtubeVideoId && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-500 mb-3 flex items-center gap-2">
                  <Video className="w-4 h-4 text-red-500" /> Video giới thiệu YouTube
                </h3>
                <div className="relative w-full rounded-lg overflow-hidden shadow-md bg-black" style={{ paddingTop: '56.25%' }}>
                  <iframe
                    className="absolute top-0 left-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">Video tham khảo tìm thấy từ YouTube về {title}.</p>
            </div>
          )}

          {/* Generated Veo Video Section */}
          {(isVideoGenerating || videoUri || videoGenerationError) && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-500 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-500 animate-pulse" /> Video minh họa AI (Veo)
                </h3>
                
                {/* Generation Progress state */}
                {isVideoGenerating && (
                  <div className="relative w-full rounded-lg bg-slate-200 flex flex-col items-center justify-center p-6 border border-dashed border-slate-300 shadow-inner" style={{ minHeight: '180px' }}>
                    <div className="w-10 h-10 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-sm font-semibold text-slate-700 text-center mb-2">Đang tạo video bằng Veo...</p>
                    {videoGenerationProgress !== null ? (
                      <div className="w-full max-w-[200px] bg-slate-300 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-teal-500 h-full transition-all duration-500" 
                          style={{ width: `${videoGenerationProgress}%` }}
                        ></div>
                        <p className="text-xs text-slate-500 text-center mt-1">{videoGenerationProgress}%</p>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 text-center italic">Đang kiểm tra tiến trình...</p>
                    )}
                  </div>
                )}

                {/* Video Generation Error state */}
                {videoGenerationError && !isVideoGenerating && !videoUri && (
                  <div className="relative w-full rounded-lg bg-red-50 border border-red-200 flex flex-col items-center justify-center p-6 text-center" style={{ minHeight: '180px' }}>
                    <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
                    <p className="text-sm font-semibold text-red-800 mb-1">Không thể tạo video</p>
                    <p className="text-xs text-slate-600 line-clamp-3">{videoGenerationError}</p>
                  </div>
                )}

                {/* Video Completed Player */}
                {videoUri && !isVideoGenerating && (
                  <div className="relative w-full rounded-lg overflow-hidden shadow-md bg-black" style={{ paddingTop: '56.25%' }}>
                    <video
                      className="absolute top-0 left-0 w-full h-full"
                      controls
                      src={videoUri}
                      loop
                    ></video>
                  </div>
                )}
              </div>
              {videoPrompt && (
                <p className="text-xs text-slate-500 mt-2 line-clamp-2 italic" title={videoPrompt}>
                  Prompt: "{videoPrompt}"
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Content Body */}
      <article className="prose prose-slate max-w-none text-slate-800 mt-4 leading-relaxed">
        <div className="markdown-content">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </article>

      {/* Smart Search Grounding sources */}
      {groundingUrls && groundingUrls.length > 0 && (
        <section className="mt-12 pt-8 border-t border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-teal-600" />
            <span>Nguồn tham khảo (Tìm kiếm thông minh)</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {groundingUrls.map((url, idx) => (
              <a
                key={idx}
                href={url.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/10 transition-all duration-200"
              >
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg group-hover:bg-teal-100 group-hover:text-teal-700 transition-colors flex-shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <p className="font-semibold text-sm text-slate-800 truncate" title={url.title || url.uri}>
                    {url.title || 'Nguồn tin cậy'}
                  </p>
                  <p className="text-xs text-teal-600 truncate">{url.uri}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ContentDisplay;
