import { db } from "./db";

export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export async function getActiveConfig(): Promise<AIConfig | null> {
  const config = await db.aIConfig.findFirst({
    where: { isActive: true },
  });

  if (!config) {
    return null;
  }

  return {
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    model: config.model,
  };
}

export async function streamAIResponse(
  prompt: string,
  config: AIConfig
): Promise<ReadableStream> {
  const encoder = new TextEncoder();

  // Remove trailing /v1 if present to avoid duplication
  const baseUrl = config.baseUrl.endsWith("/v1")
    ? config.baseUrl.slice(0, -3)
    : config.baseUrl;

  return new ReadableStream({
    async start(controller) {
      try {
        const response = await fetch(`${baseUrl}/v1/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            stream: true,
          }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("No reader available");
        }

        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") {
                controller.close();
                return;
              }

              try {
                const json = JSON.parse(data);
                const content = json.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                // Skip invalid JSON
              }
            }
          }
        }

        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}

export async function categorizePrompt(
  prompt: string,
  config: AIConfig
): Promise<{
  category: string;
  taskType: string;
  complexity: string;
  technique: string;
}> {
  const categorizationPrompt = `Analise o seguinte prompt e categorize-o. Retorne APENAS um JSON válido com as seguintes chaves:
- category: a disciplina ou área de conhecimento (ex: "História", "Ciências", "Matemática", "Linguagens", "Geral")
- taskType: o tipo de tarefa solicitada (ex: "Resumo", "Análise", "Criação", "Explicação", "Tradução", "Geral")
- complexity: o nível de complexidade (ex: "Básico", "Intermediário", "Avançado")
- technique: a técnica de prompt utilizada (ex: "persona", "few-shot", "chain-of-thought", "zero-shot", "instrução-direta", "outro")

Prompt para analisar:
${prompt}`;

  // Remove trailing /v1 if present to avoid duplication
  const baseUrl = config.baseUrl.endsWith("/v1")
    ? config.baseUrl.slice(0, -3)
    : config.baseUrl;

  try {
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: "user",
            content: categorizationPrompt,
          },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in response");
    }

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const result = JSON.parse(jsonMatch[0]);

    return {
      category: result.category || "Geral",
      taskType: result.taskType || "Geral",
      complexity: result.complexity || "Intermediário",
      technique: result.technique || "outro",
    };
  } catch {
    // Return defaults if categorization fails
    return {
      category: "Geral",
      taskType: "Geral",
      complexity: "Intermediário",
      technique: "outro",
    };
  }
}
