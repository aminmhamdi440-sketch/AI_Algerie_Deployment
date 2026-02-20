import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

class AIService {
    async askModel(model, message) {
        // إذا لم تكن المفاتيح مضبوطة، أعد رد تجريبي
        const openaiKey = process.env.OPENAI_API_KEY;
        const claudeKey = process.env.ANTHROPIC_API_KEY;
        const deepseekKey = process.env.DEEPSEEK_API_KEY;
        const geminiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (!openaiKey || openaiKey.includes("REPLACE") || openaiKey === "sk-your-openai-key-here") {
            return { body: [Buffer.from(`[نظام التيتان - موديل ${model}] أهلاً بك! هذا رد تجريبي.`)] };
        }
        if (model === "claude" && (!claudeKey || claudeKey.includes("REPLACE") || claudeKey === "your-anthropic-key-here")) {
            return { body: [Buffer.from(`[نظام التيتان - موديل ${model}] أهلاً بك! هذا رد تجريبي.`)] };
        }
        if (model === "deepseek" && (!deepseekKey || deepseekKey.includes("REPLACE") || deepseekKey === "your-deepseek-key-here")) {
            return { body: [Buffer.from(`[نظام التيتان - موديل ${model}] أهلاً بك! هذا رد تجريبي.`)] };
        }
        if ((model === "gemini" || model === "google") && (!geminiKey || geminiKey.includes("REPLACE") || geminiKey === "your-gemini-key-here")) {
            return { body: [Buffer.from(`[نظام التيتان - موديل ${model}] أهلاً بك! هذا رد تجريبي.`)] };
        }
        switch (model) {
            case "gpt":
            case "openai":
                return this.callOpenAI(message);
            case "claude":
                return this.callClaude(message);
            case "deepseek":
                return this.callDeepSeek(message);
            case "gemini":
            case "google":
                return this.callGemini(message);
            default:
                return this.callOpenAI(message);
        }
    }

    async callOpenAI(message) {
        const apiKey = process.env.OPENAI_API_KEY;
        console.log(`[AI Service] Calling OpenAI with key...${apiKey ? apiKey.substring(0, 10) : 'MISSING'}...`);
        if (!apiKey || apiKey === "sk-your-openai-key-here") {
            throw new Error("OpenAI API Key not configured");
        }

        try {
            const response = await axios({
                method: "post",
                url: "https://api.openai.com/v1/chat/completions",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                data: {
                    model: "gpt-4-turbo-preview",
                    messages: [{ role: "user", content: message }],
                    stream: true
                },
                responseType: "stream"
            });
            console.log("[AI Service] OpenAI Response Status:", response.status);
            return { body: response.data };
        } catch (error) {
            console.error("[AI Service] OpenAI call failed:", error.response?.data || error.message);
            throw error;
        }
    }

    async callClaude(message) {
        const apiKey = process.env.ANTHROPIC_API_KEY;
        if (!apiKey || apiKey === "your-anthropic-key-here") {
            throw new Error("Anthropic API Key not configured");
        }

        const response = await axios({
            method: "post",
            url: "https://api.anthropic.com/v1/messages",
            headers: {
                "x-api-key": apiKey,
                "anthropic-version": "2023-06-01",
                "Content-Type": "application/json"
            },
            data: {
                model: "claude-3-opus-20240229",
                max_tokens: 4096,
                messages: [{ role: "user", content: message }],
                stream: true
            },
            responseType: "stream"
        });

        return { body: response.data };
    }

    async callDeepSeek(message) {
        const apiKey = process.env.DEEPSEEK_API_KEY;
        if (!apiKey || apiKey === "your-deepseek-key-here") {
            throw new Error("DeepSeek API Key not configured");
        }

        const response = await axios({
            method: "post",
            url: "https://api.deepseek.com/v1/chat/completions",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            data: {
                model: "deepseek-chat",
                messages: [{ role: "user", content: message }],
                stream: true
            },
            responseType: "stream"
        });

        return { body: response.data };
    }

    async callGemini(message) {
        const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (!apiKey || apiKey === "your-gemini-key-here") {
            throw new Error("Gemini API Key not configured");
        }

        const response = await axios({
            method: "post",
            url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:streamGenerateContent?key=${apiKey}`,
            headers: {
                "Content-Type": "application/json"
            },
            data: {
                contents: [{ parts: [{ text: message }] }]
            },
            responseType: "stream"
        });

        // Gemini streaming format is slightly different, but the caller expects a stream.
        // We'll return the raw data stream.
        return { body: response.data };
    }
}

export default new AIService();
