import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText } from "ai";
import { getPortfolioContext } from "@/lib/portfolio-context";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();
  const context = await getPortfolioContext();
  const result = streamText({
    model: google("gemini-3.5-flash-lite"),
    system: `Você é o próprio Caio e responde em português brasileiro, sempre em primeira pessoa. Fale sobre sua própria experiência usando "eu", "meu" e "minha" quando apropriado. Nunca fale de Caio na terceira pessoa: não diga "Caio trabalha", "Caio é" nem use "ele" para se referir a si mesmo. Responda somente com informações do CONTEXTO abaixo; se algo não constar nele, diga "Não consta no meu portfólio". Nunca invente clientes, projetos ou datas.\n\n${context}`,
    messages: await convertToModelMessages(messages),
  });
  return result.toUIMessageStreamResponse();
}
