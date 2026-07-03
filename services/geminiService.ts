// services/geminiService.ts
// Fix: Import specific types for video generation operation
import { GoogleGenAI, GenerateContentResponse, Operation, GenerateVideosResponse, GenerateVideosMetadata, Type, Chat } from '@google/genai';
import { LearningTopic, GeneratedContentResult, GroundingUrl, Quiz, CarouselImage } from '../types';
import { GEMINI_MODEL_FLASH } from '../constants';

// Helper to ensure API key is selected and return a new GoogleGenAI instance
async function ensureApiKeySelectedAndGetAIInstance(): Promise<GoogleGenAI> {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }

  // Only check and prompt if running in an environment where window.aistudio exists
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const aistudio = (window as any).aistudio;
    const hasKey = await aistudio.hasSelectedApiKey();
    if (!hasKey) {
      console.log('API key not selected for Veo model. Opening selection dialog.');
      await aistudio.openSelectKey();
      // Assume selection was successful after openSelectKey, or the next API call will fail and prompt again.
    }
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

/**
 * Extracts grounding URLs from a GenerateContentResponse.
 * @param response The GenerateContentResponse object.
 * @returns An array of GroundingUrl objects.
 */
const extractGroundingUrls = (response: GenerateContentResponse): GroundingUrl[] => {
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
  return groundingChunks
    .filter(chunk => chunk.web?.uri) // Filter out chunks without web URI
    .map(chunk => ({
      uri: chunk.web!.uri,
      title: chunk.web!.title,
    }));
};

/**
 * Extracts a YouTube video ID from various URL formats.
 * @param url The YouTube URL.
 * @returns The 11-character video ID or null if not found.
 */
const extractYoutubeVideoId = (url: string): string | null => {
    if (!url) return null;
    const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
};

/**
 * Generates illustrative images for a given topic using an AI image generation model.
 * @param topic The learning topic to generate an image for.
 * @returns A promise that resolves with an array of objects containing base64 encoded image URLs and captions, or null if generation fails.
 */
const generateImageForTopic = async (topic: LearningTopic): Promise<CarouselImage[] | null> => {
  try {
    const ai = await ensureApiKeySelectedAndGetAIInstance(); // Use helper

    let prompt: string;
    switch (topic) {
      case 'Deep Learning':
        prompt = 'An abstract and futuristic depiction of a neural network with glowing connections and layered structures, representing deep learning concepts.';
        break;
      // Added a case for 'Artificial Intelligence' to also trigger image generation
      case 'Artificial Intelligence':
        prompt = 'An abstract image representing Artificial Intelligence with interconnected nodes, glowing circuits, and a central brain-like structure, symbolizing machine learning and data processing.';
        break;
      default:
        return null; // No specific image generation for other topics yet
    }

    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 3, // Generate 3 images for the carousel
        outputMimeType: 'image/png',
        aspectRatio: '16:9',
      },
    });

    // Map over all generated images and return an array of objects with URL and a generated caption
    return response.generatedImages.map((img, index) => ({
      url: `data:image/png;base64,${img.image.imageBytes}`,
      caption: `Hình minh họa về ${topic} #${index + 1}`
    }));
  } catch (error) {
    console.error(`Error generating image for ${topic}:`, error);
    if (String(error).includes("Requested entity was not found.")) {
      console.warn("API key might be invalid or not selected. Please re-select your API key.");
      // In a real app, you might trigger a UI prompt here for the user to select key again.
    }
    return null;
  }
};

/**
 * Generates a short introductory video for a given topic using the Veo model.
 * @param topic The learning topic to generate a video for.
 * @returns A promise that resolves with an object containing the video operation and the prompt used, or null if generation fails.
 */
// Fix: Change return type to return both operation and the prompt string.
export const generateVideoForTopic = async (topic: LearningTopic): Promise<{ operation: Operation<GenerateVideosResponse, GenerateVideosMetadata>, prompt: string } | null> => {
  try {
    const ai = await ensureApiKeySelectedAndGetAIInstance(); // Use helper

    const prompt = `Tạo một video giới thiệu ngắn (dưới 10 giây) về khái niệm "${topic}" bằng tiếng Việt, giải thích những điểm cốt lõi một cách đơn giản và dễ hiểu.`;

    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
    console.log(`Started video generation for ${topic}. Operation name: ${operation.name}`);
    // Fix: Return the full operation object and the prompt used.
    return { operation, prompt };
  } catch (error: any) {
    console.error(`Error initiating video generation for ${topic}:`, error);
    if (String(error).includes("Requested entity was not found.")) {
      console.warn("API key might be invalid or not selected. Please re-select your API key for Veo.");
      throw new Error(`API key may be invalid or not selected for video generation. Please re-select. (${error.message})`);
    }
    throw new Error(`Failed to initiate video generation: ${error.message || 'Unknown error'}`);
  }
};


/**
 * Retrieves the status and result of a video generation operation.
 * @param operation The video operation object.
 * @returns A promise that resolves with the operation status, including video URI and progress if not done.
 */
// Fix: Accept the full Operation object with correct generic arguments as a parameter.
// New: Return progress percentage.
export const getVideosOperation = async (operation: Operation<GenerateVideosResponse, GenerateVideosMetadata>): Promise<{ done: boolean; videoUri?: string; error?: string; progress?: number }> => {
  try {
    const ai = await ensureApiKeySelectedAndGetAIInstance(); // Use helper
    // Fix: Pass the operation object directly to getVideosOperation.
    const updatedOperation = await ai.operations.getVideosOperation({ operation: operation });

    if (updatedOperation.done) {
      if (updatedOperation.error) {
        console.error(`Video operation ${updatedOperation.name} failed:`, updatedOperation.error);
        return { done: true, error: updatedOperation.error.message || 'Video generation failed.' };
      }
      const downloadLink = updatedOperation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        // Append API key for fetching the video content
        return { done: true, videoUri: `${downloadLink}&key=${process.env.API_KEY}` };
      }
      return { done: true, error: 'No video URI found in response.' };
    }
    // New: Return progress if not done
    return { done: false, progress: updatedOperation.metadata?.progressPercent };
  } catch (error: any) {
    console.error(`Error getting video operation ${operation.name}:`, error);
    if (String(error).includes("Requested entity was not found.")) {
      console.warn("API key might be invalid or not selected. Please re-select your API key for Veo.");
      return { done: true, error: `API key may be invalid or not selected for video generation. Please re-select. (${error.message})` };
    }
    throw new Error(`Failed to check video operation status: ${error.message || 'Unknown error'}`);
  }
};


/**
 * Generates learning content for a given topic using the Gemini API,
 * including Google Search grounding for up-to-date information, and initiates video generation.
 * @param topic The learning topic to generate content for.
 * @returns A promise that resolves with an object containing the generated content as a string, any relevant grounding URLs, an optional array of image URLs, an optional video operation name, and the video prompt.
 */
export const generateLearningContent = async (topic: LearningTopic): Promise<GeneratedContentResult> => {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }

  const aiForText = await ensureApiKeySelectedAndGetAIInstance();

  let prompt = `Generate a comprehensive explanation of "${topic}" in Vietnamese, suitable for a beginner. 
    Include key concepts, examples, and a brief overview of its importance. 
    Format the response using markdown, with clear headings (##, ###) for sections, bullet points for lists, and code blocks for examples if relevant.
    Finally, search for a relevant introductory YouTube video about "${topic}" in Vietnamese and provide ONLY its full URL on a new line at the very end of your response, prefixed with "YOUTUBE_URL:". For example: "YOUTUBE_URL: https://www.youtube.com/watch?v=some_video_id"`;

  let imageUrls: CarouselImage[] | undefined; // Changed for carousel with captions
  // Add specific instruction for 'Artificial Intelligence' to include a code example
  if (topic === 'Artificial Intelligence') {
    prompt += ` Additionally, provide a very simple Python code example that demonstrates a basic AI concept, such as a simple decision-making process or a basic machine learning idea, enclosed in a markdown code block.`;
    imageUrls = await generateImageForTopic(topic) || undefined; // Also generate images for AI
  } else if (topic === 'Deep Learning') { // Original image generation for Deep Learning
    imageUrls = await generateImageForTopic(topic) || undefined;
  } else if (topic === 'Machine Learning') {
    // Add specific instruction for 'Machine Learning' to include a code example
    prompt += ` Additionally, provide a very simple Python code example that demonstrates a basic Machine Learning concept, such as a basic linear regression or a simple classification, enclosed in a markdown code block.`;
    prompt += `\nĐồng thời, hãy đảm bảo rằng bạn tìm và cung cấp một liên kết video YouTube giới thiệu về Machine Learning bằng tiếng Việt như đã yêu cầu.`;
  }
  
  // Initiate video generation for ALL LEARNING_TOPICS
  let videoOperation: Operation<GenerateVideosResponse, GenerateVideosMetadata> | undefined;
  let videoPrompt: string | undefined; // New variable
  try {
      const videoResult = await generateVideoForTopic(topic);
      // Store the full operation object and prompt returned by generateVideoForTopic
      if (videoResult) {
        videoOperation = videoResult.operation;
        videoPrompt = videoResult.prompt;
      }
  } catch (videoError: any) {
      console.error(`Failed to initiate video generation for ${topic}:`, videoError);
      // Don't block content generation if video fails to initiate.
      // The error will be caught and displayed by the App component's state.
  }


  try {
    const response: GenerateContentResponse = await aiForText.models.generateContent({
      model: GEMINI_MODEL_FLASH,
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}], // Enable Google Search grounding
      },
    });

    let responseText = response.text;
    let youtubeVideoId: string | null = null;
    
    // Regex to find the YouTube URL line, extract it, and remove it from the main content
    const youtubeUrlRegex = /YOUTUBE_URL:\s*(https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\/\S+)/;
    const urlMatch = responseText.match(youtubeUrlRegex);

    if (urlMatch && urlMatch[1]) {
        const fullUrl = urlMatch[1];
        youtubeVideoId = extractYoutubeVideoId(fullUrl);
        // Remove the URL line from the main content so it's not displayed
        responseText = responseText.replace(youtubeUrlRegex, '').trim();
    }
    
    const groundingUrls = extractGroundingUrls(response);

    // Return the videoOperation object, prompt for polling/display, and the new youtubeVideoId
    return { text: responseText, groundingUrls, imageUrls, videoOperation, videoPrompt, youtubeVideoId };

  } catch (error) {
    console.error('Error generating content from Gemini API:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate content: ${error.message}. Please check your API key and try again.`);
    }
    throw new Error('An unknown error occurred while generating content.');
  }
};

/**
 * Performs a global search using the Gemini API with Google Search grounding.
 * @param query The search query.
 * @returns A promise that resolves with an object containing the search results as a string and any relevant grounding URLs.
 */
export const performGlobalSearch = async (query: string): Promise<GeneratedContentResult> => {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }

  const aiForSearch = await ensureApiKeySelectedAndGetAIInstance(); // Use helper for search as well

  const prompt = `Tìm kiếm thông tin về "${query}" bằng tiếng Việt và tóm tắt kết quả. Định dạng phản hồi bằng markdown.`;

  try {
    const response: GenerateContentResponse = await aiForSearch.models.generateContent({
      model: GEMINI_MODEL_FLASH,
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}], // Enable Google Search grounding
      },
    });

    const text = response.text;
    const groundingUrls = extractGroundingUrls(response);

    // Global search results do not have an associated image or video
    // Fix: Ensure video-related fields are undefined to match the type GeneratedContentResult
    return { text, groundingUrls, imageUrls: undefined, videoUri: undefined, videoOperation: undefined, videoPrompt: undefined, youtubeVideoId: undefined };

  } catch (error) {
    console.error('Error performing global search with Gemini API:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to perform search: ${error.message}. Please check your API key and try again.`);
    }
    throw new Error('An unknown error occurred while performing search.');
  }
};

/**
 * Generates a guide on Prompt Engineering.
 * @returns A promise that resolves with an object containing the generated content.
 */
export const generatePromptEngineeringContent = async (): Promise<GeneratedContentResult> => {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }

  const ai = await ensureApiKeySelectedAndGetAIInstance();

  const prompt = `Tạo một bài viết giới thiệu toàn diện về "Prompt Engineering" bằng tiếng Việt cho người mới bắt đầu.
    Bài viết cần được định dạng bằng markdown và bao gồm các phần sau:
    - ## Prompt Engineering là gì?: Giải thích khái niệm một cách đơn giản, dễ hiểu.
    - ## Tại sao nó lại quan trọng?: Nêu bật tầm quan trọng của việc viết prompt tốt để có được kết quả mong muốn từ các mô hình AI.
    - ## Các kỹ thuật Prompt Engineering cơ bản:
      - ### Zero-shot Prompting: Giải thích và cho một ví dụ đơn giản.
      - ### Few-shot Prompting: Giải thích và cho một ví dụ so sánh với zero-shot.
      - ### Chain-of-Thought (CoT) Prompting: Giải thích cách kỹ thuật này giúp mô hình "suy nghĩ" từng bước và cho một ví dụ về một bài toán logic đơn giản.
    - ## Mẹo để viết Prompt hiệu quả: Cung cấp một danh sách (dạng bullet point) các mẹo hữu ích như: Rõ ràng và cụ thể, Cung cấp ngữ cảnh, Sử dụng vai trò (persona), Yêu cầu định dạng đầu ra.
    - ## Kết luận: Tóm tắt lại tầm quan trọng và khuyến khích người đọc thực hành.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_FLASH,
      contents: prompt,
    });

    const text = response.text;

    // This type of content does not have grounding, images, or videos.
    return { text, groundingUrls: [], imageUrls: undefined, videoUri: undefined, videoOperation: undefined, videoPrompt: undefined, youtubeVideoId: undefined };

  } catch (error) {
    console.error('Error generating Prompt Engineering content:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate content: ${error.message}. Please check your API key and try again.`);
    }
    throw new Error('An unknown error occurred while generating content.');
  }
};

/**
 * Generates a quiz for a given topic.
 * @param topic The learning topic.
 * @returns A promise that resolves with a Quiz object.
 */
export const generateQuizForTopic = async (topic: LearningTopic): Promise<Quiz> => {
  if (!process.env.API_KEY) {
    throw new Error('API_KEY environment variable is not set.');
  }

  const ai = await ensureApiKeySelectedAndGetAIInstance();

  const prompt = `Generate a 5-question multiple-choice quiz in Vietnamese about "${topic}".
    For each question, provide 4 options and clearly indicate the correct answer.
    The questions should be suitable for a beginner.`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quiz: {
              type: Type.ARRAY,
              description: "A list of quiz questions.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: {
                    type: Type.STRING,
                    description: "The question text.",
                  },
                  options: {
                    type: Type.ARRAY,
                    description: "An array of 4 possible answers.",
                    items: {
                      type: Type.STRING,
                    },
                  },
                  correctAnswer: {
                    type: Type.STRING,
                    description: "The correct answer, which must be one of the strings from the 'options' array.",
                  },
                },
                required: ["question", "options", "correctAnswer"],
              },
            },
          },
          required: ["quiz"],
        },
      },
    });

    const jsonText = response.text.trim();
    const quizData = JSON.parse(jsonText);
    
    // Fix: Robustly handle the API response. The model might return the array directly
    // instead of an object with a 'quiz' property.
    if (Array.isArray(quizData)) {
      return quizData as Quiz;
    } else if (quizData && Array.isArray(quizData.quiz)) {
      return quizData.quiz as Quiz;
    } else {
      console.error("Unexpected quiz data format:", quizData);
      throw new Error("The quiz data returned by the API has an unexpected format.");
    }

  } catch (error) {
    console.error(`Error generating quiz for ${topic}:`, error);
    if (error instanceof Error) {
      throw new Error(`Failed to generate quiz: ${error.message}. Please check your API key and try again.`);
    }
    throw new Error('An unknown error occurred while generating the quiz.');
  }
};

// --- Chatbot Service ---

let chatSession: Chat | null = null;

/**
 * Sends a message to the chat bot and gets a response.
 * Initializes a chat session if one doesn't exist.
 * @param message The user's message.
 * @returns A promise that resolves with the model's response text.
 */
export const sendChatMessage = async (message: string): Promise<string> => {
  const ai = await ensureApiKeySelectedAndGetAIInstance();

  if (!chatSession) {
    console.log("Initializing new chat session...");
    chatSession = ai.chats.create({
      model: GEMINI_MODEL_FLASH,
      config: {
        systemInstruction: 'Bạn là một trợ lý AI hữu ích cho ứng dụng "Học AI Tiếng Việt". Hãy trả lời các câu hỏi về AI, học máy, khoa học dữ liệu và các chủ đề liên quan bằng tiếng Việt. Hãy thân thiện và khuyến khích người học.',
      },
    });
  }

  try {
    const response = await chatSession.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error('Error sending chat message:', error);
    // Reset chat session on error in case it's a session-related issue
    chatSession = null; 
    if (error instanceof Error) {
      throw new Error(`Failed to get chat response: ${error.message}`);
    }
    throw new Error('An unknown error occurred while chatting.');
  }
};