import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { motion } from "framer-motion";
import {
  Send,
  Mic,
  MicOff,
  X,
  Plus,
  Download,
  FileText,
  Paperclip,
  MoreVertical,
  Copy,
  Trash2,
  Volume2,
  VolumeX,
  Image,
  File,
  FileImage,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import favicon from "../assets/favicon.png";

// Simple markdown renderer component
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  return (
    <div
      className="markdown-content whitespace-pre-wrap"
      dangerouslySetInnerHTML={{
        __html: renderMarkdown(content),
      }}
    />
  );
};

// Function to render markdown to HTML
const renderMarkdown = (text: string): string => {
  // Replace headings
  let html = text
    .replace(
      /^### (.*$)/gim,
      '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>'
    )
    .replace(
      /^## (.*$)/gim,
      '<h2 class="text-xl font-semibold mt-5 mb-3">$1</h2>'
    )
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-6 mb-4">$1</h1>');

  // Replace bold and italic
  html = html
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/gim, "<em>$1</em>")
    .replace(/__(.*?)__/gim, "<strong>$1</strong>")
    .replace(/_(.*?)_/gim, "<em>$1</em>");

  // Replace lists
  html = html
    .replace(/^\s*\n\*/gim, "<ul>\n*")
    .replace(/^(\*.+)\s*\n([^\*])/gim, "$1\n</ul>\n\n$2")
    .replace(/^\*(.+)/gim, '<li class="ml-4 list-disc mb-2">$1</li>');

  // Replace numbered lists
  html = html
    .replace(/^\s*\n\d\./gim, "<ol>\n1.")
    .replace(/^(\d\..+)\s*\n([^\d\.])/gim, "$1\n</ol>\n\n$2")
    .replace(/^\d\.(.+)/gim, '<li class="ml-4 list-decimal mb-2">$1</li>');

  // Replace links
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/gim,
    '<a href="$2" class="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // Replace code blocks
  html = html.replace(
    /```([\s\S]*?)```/gim,
    '<pre class="bg-gray-100 dark:bg-gray-800 p-2 my-2 rounded-md text-sm overflow-x-auto">$1</pre>'
  );

  // Replace inline code
  html = html.replace(
    /`([^`]+)`/gim,
    '<code class="bg-gray-100 dark:bg-gray-800 px-1 rounded-sm text-sm">$1</code>'
  );

  // Replace horizontal rule
  html = html.replace(
    /^\s*?-{3,}\s*?$/gim,
    '<hr class="my-4 border-gray-300 dark:border-gray-700">'
  );

  // Replace blockquotes
  html = html.replace(
    /^\> (.*$)/gim,
    '<blockquote class="pl-4 border-l-4 border-gray-300 dark:border-gray-700 italic my-4 text-gray-600 dark:text-gray-400">$1</blockquote>'
  );

  // Process tables
  // Extract all tables
  const tables = html.match(/^\|(.+)\|$/gim);
  if (tables) {
    // Process each table
    let processedHtml = html;
    const processedTables: string[] = [];

    tables.forEach((table) => {
      if (processedTables.includes(table)) return;

      // Find all table rows for this table
      const tablePattern = new RegExp(`(\\|(.+)\\|\\s*\\n?)+`, "gim");
      const tableMatch = html.match(tablePattern);

      if (tableMatch) {
        const tableContent = tableMatch[0];
        const tableRows = tableContent
          .split("\n")
          .filter((row) => row.trim().startsWith("|"));

        // Check if we have enough rows for a header
        if (tableRows.length >= 2) {
          let tableHtml =
            '<table class="w-full border-collapse my-4">\n<thead>\n<tr>';

          // Process header row
          const headerCells = tableRows[0]
            .trim()
            .split("|")
            .filter((cell) => cell.trim() !== "")
            .map((cell) => cell.trim());

          headerCells.forEach((cell) => {
            tableHtml += `<th class="border border-gray-300 dark:border-gray-700 px-4 py-2 bg-gray-100 dark:bg-gray-800">${cell}</th>`;
          });

          tableHtml += "</tr>\n</thead>\n<tbody>";

          // Skip the separator row (row with dashes)
          const dataStartIndex = tableRows[1].includes("-") ? 2 : 1;

          // Process data rows
          for (let i = dataStartIndex; i < tableRows.length; i++) {
            const row = tableRows[i].trim();
            if (!row || !row.startsWith("|")) continue;

            tableHtml += "<tr>";

            const cells = row
              .split("|")
              .filter((cell) => cell.trim() !== "")
              .map((cell) => cell.trim());

            cells.forEach((cell) => {
              tableHtml += `<td class="border border-gray-300 dark:border-gray-700 px-4 py-2">${cell}</td>`;
            });

            tableHtml += "</tr>";
          }

          tableHtml += "</tbody>\n</table>";
          processedHtml = processedHtml.replace(tableContent, tableHtml);
          processedTables.push(table);
        }
      }
    });

    html = processedHtml;
  }

  // Replace paragraphs
  html = html.replace(/^\s*(\n)?(.+)/gim, function (m) {
    return /\<(\/)?(h1|h2|h3|h4|h5|h6|ul|ol|li|blockquote|pre|code|hr|table|tr|th|td)/.test(
      m
    )
      ? m
      : '<p class="mb-3">' + m + "</p>";
  });

  // Handle line breaks
  html = html.replace(/\n/gim, "<br />");

  // Clean up empty paragraphs
  html = html.replace(/<p><br \/><\/p>/g, "<br />").replace(/<p><\/p>/g, "");

  return html;
};

// Add type declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
  error: any;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
  item(index: number): SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
  isFinal: boolean;
  item(index: number): SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionEvent) => void;
}

// Declare the global WebkitSpeechRecognition for TypeScript
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface FileAttachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  attachments?: FileAttachment[];
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  lastUpdated: Date;
}

// Define ChatActions interface for type safety
interface ChatActions {
  showConversationsList: boolean;
  setShowConversationsList: () => void;
  startNewChat: () => void;
  exportChat: () => void;
  messagesExist: boolean;
}

// Define props interface for the component
interface ChatPageProps {
  registerChatActions?: (actions: ChatActions) => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ registerChatActions }) => {
  // Add animation for sidebar
  useEffect(() => {
    // Create style element for the animation
    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(-100%); }
        to { transform: translateX(0); }
      }
    `;
    // Add the style to the document head
    document.head.appendChild(style);

    // Return cleanup function that removes the style element
    return () => {
      // Make sure the style element is still in the document before removing
      if (style.parentNode === document.head) {
        document.head.removeChild(style);
      }
    };
  }, []);

  const { theme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [speechRecognition, setSpeechRecognition] =
    useState<SpeechRecognition | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] =
    useState<string>("");
  const [showConversationsList, setShowConversationsList] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const conversationsDrawerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

  // Toggle conversations list drawer with focus management
  const toggleConversationsList = useCallback(() => {
    setShowConversationsList((prevState) => !prevState);
  }, []);

  // Define startNewChat function
  const startNewChat = useCallback(() => {
    // Clear all conversation state
    setMessages([]);
    setCurrentInput("");
    setSelectedFiles([]);
    setCurrentConversationId("");
    localStorage.removeItem("currentConversationId");

    // Close the drawer if it's open
    if (showConversationsList) {
      setShowConversationsList(false);
    }

    // Focus on the input field
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, [showConversationsList]);

  // Define exportChat function
  const exportChat = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      try {
        const doc = new jsPDF();
        doc.setProperties({
          title: "Medical AI Conversation Report",
          subject: "AI Generated Health Report",
          author: "Med.ai Assistant",
          keywords: "medical, ai, conversation, health",
          creator: "Med.ai Web Application",
        });
        doc.setFillColor(59, 130, 246);
        doc.circle(105, 20, 8, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.text("M", 105, 23, { align: "center" });
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("Medical Conversation Report", 105, 40, { align: "center" });
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated on: 2025-05-14 (Tuesday)`, 105, 50, {
          align: "center",
        });
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text("Conversation Summary", 20, 65);
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.text(`Total messages: ${messages.length}`, 20, 75);
        if (messages.length > 0) {
          const userMessages = messages
            .filter((m) => m.role === "user")
            .map((m) => m.content)
            .join(" ");
          const keywords = [
            "heart",
            "blood pressure",
            "diabetes",
            "medication",
            "pain",
            "symptoms",
            "diet",
            "exercise",
          ];
          const detectedTopics = keywords.filter((keyword) =>
            userMessages.toLowerCase().includes(keyword)
          );
          if (detectedTopics.length > 0) {
            doc.text(`Topics discussed: ${detectedTopics.join(", ")}`, 20, 85);
          }
        }
        const tableData = messages.map((msg) => {
          let time = msg.timestamp.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });
          let content = msg.content;
          if (content.length > 300) {
            content = content.substring(0, 300) + "...";
          }
          return [msg.role === "user" ? "You" : "Med.ai", time, content];
        });
        (doc as any).autoTable({
          startY: 100,
          head: [["Participant", "Time", "Message"]],
          body: tableData,
          columnStyles: {
            0: { cellWidth: 25, fontStyle: "bold" },
            1: { cellWidth: 25 },
            2: { cellWidth: "auto" },
          },
          styles: {
            overflow: "linebreak",
            cellPadding: 6,
            fontSize: 10,
            textColor: [50, 50, 50],
          },
          alternateRowStyles: {
            fillColor: theme === "dark" ? [240, 240, 240] : [250, 250, 250],
          },
          headStyles: {
            fillColor: [59, 130, 246],
            textColor: [255, 255, 255],
            fontStyle: "bold",
          },
          theme: "grid",
        });
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(9);
          doc.setTextColor(150, 150, 150);
          doc.text(
            `Page ${i} of ${pageCount} | Med.ai Report | Confidential`,
            105,
            doc.internal.pageSize.height - 10,
            { align: "center" }
          );
        }
        doc.save("medai-conversation-report.pdf");
      } catch (error) {
        console.error("Error generating PDF:", error);
      } finally {
        setIsLoading(false);
      }
    }, 100);
  }, [messages, setIsLoading, theme]);

  // Essential keyboard shortcuts and custom event listeners
  useEffect(() => {
    // Keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to close drawer
      if (e.key === "Escape" && showConversationsList) {
        setShowConversationsList(false);
      }

      // Ctrl+/ or Cmd+/ to toggle conversations
      if ((e.ctrlKey || e.metaKey) && e.key === "/") {
        toggleConversationsList();
      }
    };

    // Custom event listener for toggling drawer from Layout component
    const handleToggleDrawer = () => {
      toggleConversationsList();
    };

    // Custom event listener for starting a new chat
    const handleNewChat = () => {
      startNewChat();
    };

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("medai:toggle-drawer", handleToggleDrawer);
    window.addEventListener("medai:new-chat", handleNewChat);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("medai:toggle-drawer", handleToggleDrawer);
      window.removeEventListener("medai:new-chat", handleNewChat);
    };
  }, [showConversationsList, toggleConversationsList, startNewChat]);

  // Load user settings
  useEffect(() => {
    const userSettings = localStorage.getItem("userSettings");
    if (userSettings) {
      const settings = JSON.parse(userSettings);
      if (settings.voiceOutput !== undefined) {
        setVoiceOutputEnabled(settings.voiceOutput);
      }
    }
  }, []);

  // Load conversation history
  useEffect(() => {
    const savedConversations = localStorage.getItem("conversations");
    if (savedConversations) {
      try {
        const parsedConversations = JSON.parse(savedConversations);
        // Convert string timestamps back to Date objects
        const conversationsWithDates = parsedConversations.map((conv: any) => ({
          ...conv,
          messages: conv.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          })),
          lastUpdated: new Date(conv.lastUpdated),
        }));
        setConversations(conversationsWithDates);

        // Load last conversation if there is one
        const lastConvId = localStorage.getItem("currentConversationId");
        if (lastConvId) {
          setCurrentConversationId(lastConvId);
          const lastConv = conversationsWithDates.find(
            (c: Conversation) => c.id === lastConvId
          );
          if (lastConv) {
            setMessages(lastConv.messages);
          }
        }
      } catch (error) {
        console.error("Error parsing conversations:", error);
      }
    }
  }, []);

  // Initialize Web Speech API
  useEffect(() => {
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognitionAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");

        setCurrentInput(transcript);
      };

      recognition.onerror = (event: SpeechRecognitionEvent) => {
        console.error("Speech recognition error", event.error);
        setIsRecording(false);
      };

      setSpeechRecognition(recognition);
    }
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Save conversation when messages change
  useEffect(() => {
    if (messages.length > 0) {
      saveConversation();
    }
  }, [messages]);

  // Use memoized values for chat actions to prevent unnecessary re-renders
  const chatActions = useMemo(
    () => ({
      showConversationsList,
      setShowConversationsList: toggleConversationsList,
      startNewChat,
      exportChat,
      messagesExist: messages.length > 0,
    }),
    [
      showConversationsList,
      toggleConversationsList,
      startNewChat,
      exportChat,
      messages.length,
    ]
  );

  // Register chat actions with the Layout component as soon as component mounts
  useEffect(() => {
    if (registerChatActions) {
      registerChatActions(chatActions);
    }
  }, [registerChatActions, chatActions]);

  const saveConversation = () => {
    if (messages.length === 0) return;

    let convId = currentConversationId;
    if (!convId) {
      convId = Date.now().toString();
      setCurrentConversationId(convId);
    }

    const existingConvIndex = conversations.findIndex((c) => c.id === convId);

    if (existingConvIndex >= 0) {
      // Update existing conversation
      const updatedConversations = [...conversations];
      updatedConversations[existingConvIndex] = {
        ...updatedConversations[existingConvIndex],
        messages: [...messages],
        lastUpdated: new Date(),
      };
      setConversations(updatedConversations);
      localStorage.setItem(
        "conversations",
        JSON.stringify(updatedConversations)
      );
    } else {
      // Create new conversation
      const newConversation: Conversation = {
        id: convId,
        title:
          messages[0].content.slice(0, 30) +
          (messages[0].content.length > 30 ? "..." : ""),
        messages: [...messages],
        lastUpdated: new Date(),
      };

      const updatedConversations = [newConversation, ...conversations];
      setConversations(updatedConversations);
      localStorage.setItem(
        "conversations",
        JSON.stringify(updatedConversations)
      );
    }

    localStorage.setItem("currentConversationId", convId);
  };

  const loadConversation = (id: string) => {
    const conversation = conversations.find((c) => c.id === id);
    if (conversation) {
      setMessages(conversation.messages);
      setCurrentConversationId(id);
      localStorage.setItem("currentConversationId", id);
      setShowConversationsList(false);
    }
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedConversations = conversations.filter((c) => c.id !== id);
    setConversations(updatedConversations);
    localStorage.setItem("conversations", JSON.stringify(updatedConversations));

    if (id === currentConversationId) {
      setMessages([]);
      setCurrentConversationId("");
      localStorage.removeItem("currentConversationId");
    }
  };

  const handleSendMessage = async () => {
    if (currentInput.trim() === "" && selectedFiles.length === 0) return;

    // Process any file attachments
    const fileAttachments: FileAttachment[] = [];

    if (selectedFiles.length > 0) {
      for (const file of selectedFiles) {
        // In a real app, you would upload these files to a server and get back URLs
        // For this demo, we'll create object URLs to display them
        const fileUrl = URL.createObjectURL(file);

        fileAttachments.push({
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          type: file.type,
          url: fileUrl,
          size: file.size,
        });
      }
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: currentInput,
      timestamp: new Date(),
      attachments: fileAttachments.length > 0 ? fileAttachments : undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setCurrentInput("");
    setSelectedFiles([]);
    setIsLoading(true);

    try {
      // Prepare simplified request - no need for conversation history with this API approach
      // We'll include medical context in the first message instead

      // We'll directly use the currentInput with the medical prompt when constructing the simpleRequestBody

      // We don't need this entire block as we're using a simplified approach below
      // Keeping conversation history logic for reference
      // const conversationFormat = [...conversationHistory, { role: "user", parts: [{ text: userMessage }] }];

      // We'll ignore the previous requestBody and use a simplified format directly
      // Call the Gemini API with a simplified request format matching the documentation
      let aiResponse =
        "I'm having trouble connecting to my AI services right now. Please try again later.";

      try {
        // Simplify the request body to match the exact format shown in examples
        const simpleRequestBody = {
          contents: [
            {
              parts: [
                {
                  text:
                    messages.length === 0
                      ? "You are Med.ai, a professional and reliable virtual medical assistant. Respond with accurate, research-backed medical information that is easy to understand and clearly explained. Your tone should be empathetic, supportive, and conversational, as if speaking with someone seeking care or guidance. Provide responses in a well-structured format using clear headings and numbered or titled sections where needed readable formatting. All information should align with current healthcare standards and best practices. " +
                        currentInput
                      : currentInput,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1000,
          },
        };

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(simpleRequestBody),
          }
        );

        const data = await response.json();
        console.log("API Response:", data);

        if (
          data.candidates &&
          data.candidates[0]?.content?.parts &&
          data.candidates[0].content.parts.length > 0
        ) {
          aiResponse = data.candidates[0].content.parts[0].text;
        } else if (data.error) {
          console.error("API Error:", data.error);
          aiResponse = `API Error: ${
            data.error.message || "Unknown error occurred"
          }`;
        }
      } catch (apiError) {
        console.error("API call error:", apiError);
        aiResponse =
          "There was an error connecting to the AI service. Please check your API key and internet connection.";
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: aiResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Optional: Speak the response if voice output is enabled
      if (voiceOutputEnabled && "speechSynthesis" in window) {
        speakText(aiResponse);
      }
    } catch (error) {
      console.error("Error communicating with AI service:", error);

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I'm having trouble connecting to my AI services right now. Please try again later.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (!voiceOutputEnabled) return;

    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = "en-US";
      speech.volume = 1;
      speech.rate = 1;
      speech.pitch = 1;

      speech.onstart = () => setIsSpeaking(true);
      speech.onend = () => setIsSpeaking(false);
      speech.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(speech);
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleStartRecording = () => {
    if (speechRecognition) {
      speechRecognition.start();
      setIsRecording(true);
    }
  };

  const handleStopRecording = () => {
    if (speechRecognition) {
      speechRecognition.stop();
      setIsRecording(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    setCurrentInput(textarea.value);

    // Auto resize the textarea
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };

  const copyMessageToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...fileArray]);
    }
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Focus search input when drawer opens
  useEffect(() => {
    if (showConversationsList && searchInputRef.current) {
      // Short delay to ensure the drawer is visible
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300);
    }
  }, [showConversationsList]);

  // Filter conversations based on search query
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;

    const query = searchQuery.toLowerCase().trim();
    return conversations.filter((conv) => {
      // Search in title
      if (conv.title.toLowerCase().includes(query)) return true;

      // Search in message content
      const hasMatchingMessage = conv.messages.some((msg) =>
        msg.content.toLowerCase().includes(query)
      );

      return hasMatchingMessage;
    });
  }, [conversations, searchQuery]);

  return (
    <div
      className={`h-full flex flex-col ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}
    >
      {/* Main Content - Full width */}
      <div className="flex-1 flex flex-col relative">
        {/* Chat History Sidebar - Modern Sliding Panel */}
        {showConversationsList && (
          <div
            className="fixed inset-0 z-50 flex"
            onClick={(e) =>
              e.target === e.currentTarget && setShowConversationsList(false)
            }
            data-testid="conversation-drawer"
          >
            {/* Backdrop overlay with blur effect */}
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowConversationsList(false)}
            ></div>

            {/* Slide-in panel - Using standard div with explicit styling */}
            <div
              ref={conversationsDrawerRef}
              className={`h-full w-80 md:w-96 p-6 overflow-y-auto shadow-2xl ${
                theme === "dark" ? "bg-gray-800/95" : "bg-white/95"
              } border-r ${
                theme === "dark" ? "border-gray-700" : "border-gray-200"
              }`}
              style={{
                transition: "transform 0.3s ease-out",
                transform: "translateX(0)",
              }}
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#3B82F6" }}
                  >
                    <FileText size={16} className="text-white" />
                  </div>
                  <h3
                    className={`text-lg font-bold ${
                      theme === "dark" ? "text-white" : "text-gray-900"
                    }`}
                  >
                    Chat History
                  </h3>
                  <div className="ml-2 px-2 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-xs text-gray-600 dark:text-gray-300">
                    {conversations.length}{" "}
                    {conversations.length === 1 ? "chat" : "chats"}
                  </div>
                </div>

                <button
                  onClick={() => setShowConversationsList(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                  style={{
                    backgroundColor: theme === "dark" ? "#374151" : "#F3F4F6",
                    color: theme === "dark" ? "#D1D5DB" : "#4B5563",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 space-y-3">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-gray-100/10">
                    <FileText
                      size={32}
                      className={
                        theme === "dark" ? "text-gray-500" : "text-gray-400"
                      }
                    />
                  </div>
                  <div
                    className={`text-center ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    No conversations yet
                  </div>
                  <p className="text-sm text-center text-gray-500 dark:text-gray-400 max-w-xs">
                    Start a new chat and your conversations will be saved here
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative mb-4">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search chats..."
                      className={`w-full px-4 py-2 pl-10 rounded-lg ${
                        theme === "dark"
                          ? "bg-gray-700 text-white placeholder-gray-400 border-gray-600"
                          : "bg-gray-100 text-gray-900 placeholder-gray-500 border-gray-200"
                      } border outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  {filteredConversations.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-gray-500 dark:text-gray-400">
                        No conversations match your search
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {filteredConversations.map((conv) => (
                        <li
                          key={conv.id}
                          onClick={() => loadConversation(conv.id)}
                          className={`p-4 rounded-lg cursor-pointer flex justify-between items-start group transition-all duration-200 ${
                            conv.id === currentConversationId
                              ? theme === "dark"
                                ? "bg-blue-600/20 border-l-4 border-blue-500 shadow-md"
                                : "bg-blue-50 border-l-4 border-blue-500 shadow-md"
                              : theme === "dark"
                              ? "hover:bg-gray-700/50 border border-gray-700"
                              : "hover:bg-gray-50 border border-gray-200"
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-base font-medium truncate mb-1 ${
                                conv.id === currentConversationId
                                  ? theme === "dark"
                                    ? "text-blue-400"
                                    : "text-blue-600"
                                  : theme === "dark"
                                  ? "text-gray-300"
                                  : "text-gray-700"
                              }`}
                            >
                              {conv.title}
                            </p>
                            <div className="flex items-center">
                              <span
                                className={`text-xs inline-block px-2 py-1 rounded-full ${
                                  theme === "dark"
                                    ? "bg-gray-700 text-gray-300"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {conv.messages.length} messages
                              </span>
                              <span className="mx-2 text-gray-500">·</span>
                              <p
                                className={`text-xs ${
                                  theme === "dark"
                                    ? "text-gray-500"
                                    : "text-gray-500"
                                }`}
                              >
                                {new Date(
                                  conv.lastUpdated
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={(e) => deleteConversation(conv.id, e)}
                            className="w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 dark:hover:bg-red-900/30"
                            style={{
                              backgroundColor:
                                theme === "dark" ? "#374151" : "#F3F4F6",
                              color: theme === "dark" ? "#D1D5DB" : "#4B5563",
                            }}
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {/* Create new chat button */}
              <div className="mt-6">
                <button
                  onClick={() => {
                    startNewChat();
                    setShowConversationsList(false);
                  }}
                  className="w-full py-2.5 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200 hover:bg-blue-700"
                  style={{
                    backgroundColor: theme === "dark" ? "#3B82F6" : "#3B82F6",
                    color: "#FFFFFF",
                  }}
                >
                  <Plus size={18} />
                  <span>New Chat</span>
                </button>
                <p className="mt-3 text-xs text-center text-gray-500 dark:text-gray-400">
                  Keyboard shortcut: Ctrl+/ or Cmd+/
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages Container - Adding extra padding at bottom for floating input */}
        <div
          className={`flex-grow overflow-y-auto p-6 pb-44 ${
            theme === "dark" ? "bg-gray-900" : "bg-gray-50"
          }`}
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={`text-center p-8 rounded-lg shadow-md max-w-lg ${
                  theme === "dark" ? "bg-gray-800" : "bg-white"
                }`}
              >
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    theme === "dark" ? "text-white" : "text-gray-800"
                  }`}
                >
                  Welcome to Med.ai
                </h2>
                <p
                  className={`mb-6 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  Ask me anything about your health, medical questions, or
                  lifestyle advice. I'm here to help!
                </p>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setCurrentInput("What are my current health metrics?");
                      setTimeout(() => {
                        if (inputRef.current) inputRef.current.focus();
                      }, 100);
                    }}
                    className={`w-full text-left p-3 rounded-md ${
                      theme === "dark"
                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                    }`}
                  >
                    What are my current health metrics?
                  </button>
                  <button
                    onClick={() => {
                      setCurrentInput("How can I improve my sleep quality?");
                      setTimeout(() => {
                        if (inputRef.current) inputRef.current.focus();
                      }, 100);
                    }}
                    className={`w-full text-left p-3 rounded-md ${
                      theme === "dark"
                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                    }`}
                  >
                    How can I improve my sleep quality?
                  </button>
                  <button
                    onClick={() => {
                      setCurrentInput(
                        "What's a healthy diet for someone with my condition?"
                      );
                      setTimeout(() => {
                        if (inputRef.current) inputRef.current.focus();
                      }, 100);
                    }}
                    className={`w-full text-left p-3 rounded-md ${
                      theme === "dark"
                        ? "bg-gray-700 hover:bg-gray-600 text-white"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                    }`}
                  >
                    What's a healthy diet for someone with my condition?
                  </button>
                </div>
              </motion.div>
            </div>
          )}

          <div className="max-w-4xl mx-auto">
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                } mb-6`}
              >
                <div
                  className={`flex flex-col ${
                    message.role === "user" ? "items-end" : "items-start"
                  } max-w-[85%]`}
                >
                  <div
                    className={`flex ${
                      message.role === "user" ? "flex-row-reverse" : "flex-row"
                    } items-start mb-1`}
                  >
                    <div
                      className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                        message.role === "user"
                          ? "bg-blue-600 ml-4"
                          : theme === "dark"
                          ? "bg-gray-700 mr-4"
                          : "bg-white border border-gray-200 mr-4"
                      }`}
                    >
                      {message.role === "user" ? (
                        <span className="text-white text-sm font-medium">
                          You
                        </span>
                      ) : (
                        <img src={favicon} alt="Med.ai" className="h-6 w-6" />
                      )}
                    </div>

                    <div
                      className={`relative ${
                        message.role === "user"
                          ? theme === "dark"
                            ? "bg-blue-800 text-white"
                            : "bg-blue-600 text-white"
                          : theme === "dark"
                          ? "bg-gray-800 text-gray-200"
                          : "bg-white text-gray-700 border border-gray-200"
                      } px-6 py-4 rounded-lg shadow-sm group`}
                    >
                      {message.role === "user" ? (
                        <div className="whitespace-pre-wrap">
                          {message.content}
                        </div>
                      ) : (
                        <MarkdownRenderer content={message.content} />
                      )}

                      {/* Display file attachments if any */}
                      {message.attachments &&
                        message.attachments.length > 0 && (
                          <div
                            className={`mt-3 pt-3 border-t ${
                              theme === "dark"
                                ? "border-gray-700"
                                : "border-gray-200"
                            }`}
                          >
                            <div className="flex flex-wrap gap-2">
                              {message.attachments.map((attachment) => (
                                <div
                                  key={attachment.id}
                                  className="overflow-hidden"
                                >
                                  {attachment.type.startsWith("image/") ? (
                                    <a
                                      href={attachment.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <img
                                        src={attachment.url}
                                        alt={attachment.name}
                                        className="max-h-44 max-w-full rounded-lg object-cover hover:opacity-90 transition"
                                      />
                                    </a>
                                  ) : (
                                    <a
                                      href={attachment.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`flex items-center gap-2 p-2 rounded-lg ${
                                        theme === "dark"
                                          ? "bg-gray-700 hover:bg-gray-600"
                                          : "bg-gray-100 hover:bg-gray-200"
                                      }`}
                                    >
                                      <File size={16} />
                                      <span className="truncate max-w-[120px]">
                                        {attachment.name}
                                      </span>
                                      <span className="text-xs opacity-60">
                                        {formatFileSize(attachment.size)}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* Action buttons that appear on hover */}
                      <div
                        className={`absolute top-2 ${
                          message.role === "user" ? "left-2" : "right-2"
                        } opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1`}
                      >
                        <button
                          onClick={() =>
                            copyMessageToClipboard(message.content)
                          }
                          className={`p-1 rounded-full ${
                            theme === "dark"
                              ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                              : "bg-gray-200 hover:bg-gray-300 text-gray-600"
                          }`}
                          title="Copy to clipboard"
                        >
                          <Copy size={14} />
                        </button>

                        {message.role === "assistant" && (
                          <button
                            onClick={
                              isSpeaking
                                ? stopSpeaking
                                : () => speakText(message.content)
                            }
                            className={`p-1 rounded-full ${
                              theme === "dark"
                                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                                : "bg-gray-200 hover:bg-gray-300 text-gray-600"
                            }`}
                            title={
                              isSpeaking ? "Stop speaking" : "Speak message"
                            }
                          >
                            {isSpeaking ? (
                              <VolumeX size={14} />
                            ) : (
                              <Volume2 size={14} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Time below the message */}
                  <div
                    className={`text-xs ${
                      theme === "dark" ? "text-gray-500" : "text-gray-500"
                    } ${
                      message.role === "user" ? "mr-14 text-right" : "ml-14"
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </motion.div>
            ))}

            {isLoading && (
              <div className="flex justify-start mb-6">
                <div className={`flex flex-col items-start max-w-[85%]`}>
                  <div className="flex flex-row items-start mb-1">
                    <div
                      className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                        theme === "dark"
                          ? "bg-gray-700 mr-4"
                          : "bg-white border border-gray-200 mr-4"
                      }`}
                    >
                      <img src={favicon} alt="Med.ai" className="h-6 w-6" />
                    </div>

                    <div
                      className={`${
                        theme === "dark"
                          ? "bg-gray-800 text-gray-200"
                          : "bg-white text-gray-700 border border-gray-200"
                      } px-6 py-4 rounded-lg shadow-sm`}
                    >
                      <div className="flex space-x-2">
                        <div
                          className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        ></div>
                        <div
                          className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"
                          style={{ animationDelay: "200ms" }}
                        ></div>
                        <div
                          className="h-2 w-2 bg-blue-500 rounded-full animate-bounce"
                          style={{ animationDelay: "400ms" }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`text-xs ${
                      theme === "dark" ? "text-gray-500" : "text-gray-500"
                    } ml-14`}
                  >
                    {new Date().toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Fixed Chat Input (stays in place while scrolling) */}
        <div
          className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none"
          style={{ paddingBottom: "20px" }}
        >
          <div className="max-w-3xl mx-auto px-4 pointer-events-auto">
            {/* Input Container - Modern Design */}
            <div
              className={`rounded-2xl shadow-xl ${
                theme === "dark"
                  ? "bg-gray-800/95 backdrop-blur-sm border border-gray-700"
                  : "bg-white/95 backdrop-blur-sm border border-gray-200"
              } overflow-hidden`}
            >
              {/* Selected files display */}
              {selectedFiles.length > 0 && (
                <div
                  className={`p-3 border-b ${
                    theme === "dark" ? "border-gray-700" : "border-gray-200"
                  }`}
                >
                  <div className="flex flex-wrap gap-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={index}
                        className={`flex items-center gap-2 p-2 rounded-lg ${
                          theme === "dark" ? "bg-gray-700" : "bg-gray-100"
                        }`}
                      >
                        {file.type.startsWith("image/") ? (
                          <FileImage
                            size={16}
                            className={
                              theme === "dark"
                                ? "text-blue-400"
                                : "text-blue-500"
                            }
                          />
                        ) : (
                          <File
                            size={16}
                            className={
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-500"
                            }
                          />
                        )}
                        <span
                          className={`text-sm truncate max-w-[120px] ${
                            theme === "dark" ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          {file.name}
                        </span>
                        <span
                          className={`text-xs ${
                            theme === "dark" ? "text-gray-500" : "text-gray-500"
                          }`}
                        >
                          {formatFileSize(file.size)}
                        </span>
                        <button
                          onClick={() => removeSelectedFile(index)}
                          className="w-5 h-5 rounded-full flex items-center justify-center bg-opacity-50"
                          style={{
                            backgroundColor:
                              theme === "dark" ? "#374151" : "#F3F4F6",
                            color: theme === "dark" ? "#D1D5DB" : "#4B5563",
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Text input area */}
              <div className="flex items-center">
                <div className="relative flex-1">
                  <textarea
                    ref={inputRef}
                    value={currentInput}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="What do you want to know?"
                    className={`w-full px-4 py-3 outline-none resize-none ${
                      theme === "dark"
                        ? "bg-gray-800 text-white placeholder-gray-400"
                        : "bg-white text-gray-900 placeholder-gray-500"
                    }`}
                    style={{
                      minHeight: "56px",
                      maxHeight: "200px",
                    }}
                  />
                </div>

                <div className="flex items-center pr-3 pl-1 space-x-2">
                  {/* Hidden file input - Keeping the reference but removing the UI button */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    multiple
                    className="hidden"
                  />

                  {/* Attachment button - Add this button */}
                  <button
                    onClick={openFileSelector}
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: theme === "dark" ? "#374151" : "#F3F4F6",
                      color: theme === "dark" ? "#D1D5DB" : "#4B5563",
                    }}
                    title="Attach files"
                  >
                    <Paperclip size={18} />
                  </button>

                  {/* Voice mode toggle button */}
                  <button
                    onClick={() => {
                      const newValue = !voiceOutputEnabled;
                      setVoiceOutputEnabled(newValue);
                      // Save to localStorage
                      const settings = JSON.parse(
                        localStorage.getItem("userSettings") || "{}"
                      );
                      localStorage.setItem(
                        "userSettings",
                        JSON.stringify({
                          ...settings,
                          voiceOutput: newValue,
                        })
                      );
                    }}
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: theme === "dark" ? "#374151" : "#F3F4F6",
                      color: voiceOutputEnabled
                        ? "#3B82F6"
                        : theme === "dark"
                        ? "#D1D5DB"
                        : "#4B5563",
                    }}
                    title={
                      voiceOutputEnabled
                        ? "Voice output enabled"
                        : "Voice output disabled"
                    }
                  >
                    {voiceOutputEnabled ? (
                      <Volume2 size={18} />
                    ) : (
                      <VolumeX size={18} />
                    )}
                  </button>

                  {/* Voice input button */}
                  {isRecording ? (
                    <button
                      onClick={handleStopRecording}
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: "#EF4444",
                        color: "#FFFFFF",
                      }}
                      title="Stop recording"
                    >
                      <MicOff size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={handleStartRecording}
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor:
                          theme === "dark" ? "#374151" : "#F3F4F6",
                        color: theme === "dark" ? "#D1D5DB" : "#4B5563",
                      }}
                      title="Start voice input"
                    >
                      <Mic size={18} />
                    </button>
                  )}

                  {/* Send button */}
                  <button
                    onClick={handleSendMessage}
                    disabled={
                      currentInput.trim() === "" && selectedFiles.length === 0
                    }
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor:
                        currentInput.trim() === "" && selectedFiles.length === 0
                          ? theme === "dark"
                            ? "#374151"
                            : "#F3F4F6"
                          : "#3B82F6",
                      color:
                        currentInput.trim() === "" && selectedFiles.length === 0
                          ? theme === "dark"
                            ? "#6B7280"
                            : "#9CA3AF"
                          : "#FFFFFF",
                      opacity:
                        currentInput.trim() === "" && selectedFiles.length === 0
                          ? 0.7
                          : 1,
                    }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-2 flex justify-center">
              <div className="flex items-center space-x-6 text-xs">
                <button
                  onClick={() =>
                    window.open("https://www.googlei.com/policies/privacy")
                  }
                  className={`${
                    theme === "dark"
                      ? "text-gray-500 hover:text-gray-300"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Think
                </button>
                <button
                  onClick={() => window.open("https://www.google.com/search")}
                  className={`${
                    theme === "dark"
                      ? "text-gray-500 hover:text-gray-300"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
