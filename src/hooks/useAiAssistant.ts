import { useRef, useState } from "react";
import { toast } from "sonner";
import { useLiveLocation } from "@/contexts/LiveLocationContext";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export const quickQuestions = [
  "How do I analyze deforestation?",
  "What regions have high flood risk?",
  "Explain NDVI analysis",
];

/**
 * Shared assistant chat state and SSE handling for the in-app AI panel.
 */
export function useAiAssistant() {
  const {
    location,
    isSharingLocation,
    startSharingLocation,
    stopSharingLocation,
  } = useLiveLocation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hello! I'm your GeoPulse AI Assistant. I can help you with environmental analysis, satellite imagery interpretation, and navigating the platform. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = async (overrideInput?: string) => {
    const text = (overrideInput ?? input).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage, { role: "assistant", content: "" }]);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = (
        import.meta.env.VITE_SUPABASE_ANON_KEY ||
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        ""
      ).trim();
      if (!supabaseUrl || !supabaseKey) {
        throw new Error("Supabase is not configured for the AI assistant.");
      }

      const response = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/functions/v1/ai-assistant`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({
            messages: [...messagesRef.current, userMessage].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            location,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`AI assistant stream returned status ${response.status}`);
      }
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: assistantContent };
                return updated;
              });
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      if (!assistantContent.trim()) {
        throw new Error("The AI assistant returned an empty response.");
      }
    } catch (error) {
      console.error("GeoPulse AI request failed:", error);
      const errorMessage = "I couldn't reach the GeoPulse AI service. Please try again later.";
      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        const lastMessage = updated[lastIndex];
        if (lastMessage?.role === "assistant") {
          updated[lastIndex] = {
            role: "assistant",
            content: assistantContent
              ? `${assistantContent}\n\n${errorMessage}`
              : errorMessage,
          };
          return updated;
        }
        return [...updated, { role: "assistant", content: errorMessage }];
      });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    isLoading,
    sendMessage,
    location,
    isSharingLocation,
    startSharingLocation: () => startSharingLocation((message) => toast.error(message)),
    stopSharingLocation,
  };
}
