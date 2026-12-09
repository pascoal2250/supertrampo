import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy GoogleGenAI client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ GEMINI_API_KEY is not defined in environment secrets. AI evaluation will run in simulator mode.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// In-Memory Database for State Sharing & Persistence during Session
let applicationState = {
  totalPlatformEarnings: 154.20,
  referralBalance: 24.50,
  professionals: [
    {
      id: "p1",
      name: "Roberta Silva",
      specialty: "Eletricista Residencial",
      bio: "Instalações elétricas residenciais, reparos em chuveiros, disjuntores e fiação com foco em total segurança. Mais de 10 anos de experiência.",
      location: "Zona Sul, São Paulo - SP",
      rating: 4.9,
      rankingPoints: 420,
      hourlyRate: 85,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80",
      status: "online" as const,
      badges: ["Lenda do Pix", "Resposta Rápida", "Empatia Nota 10"]
    },
    {
      id: "p2",
      name: "Carlos Ferreira",
      specialty: "Serralheiro & Soldador",
      bio: "Conserto de portões metálicos, grades, corrimãos e estruturas personalizadas sob medida. Orçamentos rápidos e transparentes.",
      location: "Pinheiros, São Paulo - SP",
      rating: 4.7,
      rankingPoints: 310,
      hourlyRate: 110,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
      status: "online" as const,
      badges: ["Transparência Total"]
    },
    {
      id: "p3",
      name: "Mariana Souza",
      specialty: "Pintora de Interiores & Decoradora",
      bio: "Pinturas lisas, texturizados, grafiato e aplicação perfeita de papel de parede. Seu lar renovado com sofisticação.",
      location: "Copacabana, Rio de Janeiro - RJ",
      rating: 5.0,
      rankingPoints: 510,
      hourlyRate: 95,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
      status: "online" as const,
      badges: ["Mestre do Acabamento", "Preferencial Clientes"]
    },
    {
      id: "p4",
      name: "Felipe Mendes",
      specialty: "Canos & Encanador Hidráulico",
      bio: "Caça-vazamentos profissionais, limpeza de caixas d'água, desentupimentos em geral e reparos estruturais hidráulicos.",
      location: "Barra da Tijuca, Rio de Janeiro - RJ",
      rating: 4.6,
      rankingPoints: 240,
      hourlyRate: 75,
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80",
      status: "offline" as const,
      badges: ["Super Rápido"]
    }
  ],
  jobs: [
    {
      id: "j1",
      clientId: "client123",
      clientName: "João Pedro G.",
      professionalId: "p1",
      professionalName: "Roberta Silva",
      totalPrice: 170.00,
      commission: 8.50, // 5%
      professionalCut: 161.50,
      description: "Reparo urgente de curto-circuito no painel do chuveiro principal.",
      status: "completed" as const,
      date: "2026-06-20",
      pixCode: "00020101021226870014br.gov.pix.0114trampocomissao5204000053039865406170.005802BR5915SuperTrampoCorp6009Sao Paulo62070503j1b6304eb12"
    },
    {
      id: "j2",
      clientId: "client123",
      clientName: "Clara Menezes",
      professionalId: "p3",
      professionalName: "Mariana Souza",
      totalPrice: 450.00,
      commission: 22.50,
      professionalCut: 427.50,
      description: "Pintura de parede de destaque geométrica com tinta fosca na sala.",
      status: "paid" as const,
      date: "2026-06-21",
      pixCode: "00020101021226870014br.gov.pix.0114trampocomissao5204000053039865406450.005802BR5915SuperTrampoCorp6009Sao Paulo62070503j2b6304eb12"
    }
  ] as any[],
  chats: [
    {
      id: "chat_p1",
      professionalId: "p1",
      clientId: "client123",
      clientName: "Ana Paula Silva",
      messages: [
        { id: "m1", sender: "client" as const, text: "Olá Roberta! Vi seu perfil excelente de eletricista. Preciso instalar 4 luminárias embutidas no meu gesso.", timestamp: "23:02" },
        { id: "m2", sender: "professional" as const, text: "Olá Ana! Tudo bem? Faço sim, fica um acabamento perfeito. Cobro R$ 85 a hora ou pacote fechado. Você já tem os spots de LED?", timestamp: "23:04" },
        { id: "m3", sender: "client" as const, text: "Sim, já comprei todos com suporte! Qual seria o preço estimado do pacote fechado?", timestamp: "23:05" },
        { id: "m4", sender: "professional" as const, text: "Para instalar os 4 spots perfeitamente com a fiação já passada, podemos fechar em R$ 170. Pelo sistema SuperTrampo, você faz o pix seguro e liberamos após eu terminar o serviço. Tudo em conformidade, ok?", timestamp: "23:07" }
      ]
    },
    {
      id: "chat_p3",
      professionalId: "p3",
      clientId: "client123",
      clientName: "Lucas Mendes",
      messages: [
        { id: "m1", sender: "client" as const, text: "Oi Mariana, você pinta quarto infantil de solteiro com listras?", timestamp: "18:20" },
        { id: "m2", sender: "professional" as const, text: "Olá Lucas! Com certeza! Faço decorações listradas personalizadas. Envio o preço exato pelas cores que você escolher.", timestamp: "18:22" }
      ]
    }
  ] as any[],
  referrals: [
    {
      id: "ref1",
      referredName: "Marcos Pinheiro",
      referredSpecialty: "Marceneiro de Alto Padrão",
      joinedDate: "2026-06-15",
      earningsGenerated: 1200.00,
      refBonus: 24.00 // 2%
    },
    {
      id: "ref2",
      referredName: "Julia Almeida",
      referredSpecialty: "Montadora de Móveis",
      joinedDate: "2026-06-19",
      earningsGenerated: 425.00,
      refBonus: 8.50
    }
  ]
};

// State Endpoints
app.get("/api/state", (req, res) => {
  res.json(applicationState);
});

app.post("/api/state/update", (req, res) => {
  try {
    const { totalPlatformEarnings, referralBalance, professionals, jobs, chats, referrals } = req.body;
    if (totalPlatformEarnings !== undefined) applicationState.totalPlatformEarnings = totalPlatformEarnings;
    if (referralBalance !== undefined) applicationState.referralBalance = referralBalance;
    if (professionals !== undefined) applicationState.professionals = professionals;
    if (jobs !== undefined) applicationState.jobs = jobs;
    if (chats !== undefined) applicationState.chats = chats;
    if (referrals !== undefined) applicationState.referrals = referrals;
    res.json({ success: true, state: applicationState });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Evaluate chat using Gemini - Core AI Feature
app.post("/api/evaluate-chat", async (req, res) => {
  try {
    const { messages, professionalName, specialty } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Mensagens inválidas fornecidas para análise." });
    }

    const conversationStr = messages
      .map((m: any) => `${m.sender === "client" ? "Cliente" : "Profissional (" + professionalName + ")"}: ${m.text}`)
      .join("\n");

    const ai = getGeminiClient();

    if (!ai) {
      // Simulation backup mode when API key is missing
      console.log("Using local simulator mode for chat evaluation");
      // Pick random parameters
      const simulationRatings = ["Excelente", "Bom", "Precisa Melhorar"];
      const r = simulationRatings[Math.floor(Math.random() * 2)]; // default to high qualities
      const points = r === "Excelente" ? 45 : r === "Bom" ? 25 : 10;
      const analysisList = [
        `Excelente atendimento presenciado no diálogo do(a) profissional ${professionalName}. Foi extremamente claro(a) sobre as taxas de segurança e as possibilidades de precificação justa do aplicativo de intermediação, transmitindo extrema consideração e confiabilidade ao tomador do serviço.`,
        `Atendimento muito bom por parte do profissional ${professionalName}. Houve respostas rápidas, mas existe espaço para detalhar melhor os insumos necessários antes de propor o PIX final.`
      ];
      const analysis = r === "Excelente" ? analysisList[0] : analysisList[1];
      const tips = r === "Excelente" 
        ? ["Continue mencionando a taxa reversa e a segurança do Pix integrado.", "Sempre defina o prazo estimado de início antes do pagamento."]
        : ["Seja mais específico sobre os horários de início e o tempo de conclusão esperado.", "Lembre-se de esclarecer as garantias oferecidas sobre seu trabalho elétrico/hidráulico."];
      const badge = r === "Excelente" ? "Embaixador do Pix Seguro" : undefined;

      return res.json({
        rating: r,
        points,
        analysis,
        tips,
        badge,
        simulated: true
      });
    }

    // Call real Gemini API
    const systemInstruction = 
      "Você é um especialista em atendimento e auditoria de qualidade da plataforma SuperTrampo. " +
      "Analise a conversação entre o Cliente e o Profissional " +
      "e avalie: empatia, velocidade de resposta (fictícia), clareza nos preços, menção adequada ao meio de pagamento seguro por PIX da plataforma " +
      "e cooperação sob os termos da comissão de 5%. " +
      "Retorne um resultado estritamente em formato JSON brasileiro estruturando o retorno conforme o seguinte esquema:\n" +
      "{\n" +
      "  \"rating\": \"Excelente\" | \"Bom\" | \"Melhorar\",\n" +
      "  \"points\": número de 10 a 50 de pontuação a conceder,\n" +
      "  \"analysis\": \"texto curto em português avaliando detalhadamente a postura (máximo 4 linhas)\",\n" +
      "  \"tips\": [\"dica 1 em português\", \"dica 2 em português\"],\n" +
      "  \"badge\": \"nome duma medalha em português se a avaliação for Excelente, senão null\"\n" +
      "}";

    const prompt = `Avalie a seguinte conversa do profissional ${professionalName}, que atua como ${specialty}:\n\n${conversationStr}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rating: { type: Type.STRING, description: "A avaliação qualitativa: Excelente, Bom ou Melhorar" },
            points: { type: Type.INTEGER, description: "Pontos de ranking concedidos ao profissional" },
            analysis: { type: Type.STRING, description: "Análise textual resumida e direta" },
            tips: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Dicas práticas para o profissional melhorar seu atendimento e fechamento de serviços"
            },
            badge: { type: Type.STRING, description: "Uma medalha comemorativa para atendimentos incríveis, ou null se não for excelente" }
          },
          required: ["rating", "points", "analysis", "tips"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Resposta de conteúdo gerado vazia do Gemini API.");
    }

    const result = JSON.parse(textOutput.trim());
    return res.json(result);

  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({ error: "Erro na IA de análise do chat: " + err.message });
  }
});

// Configure Vite or Static server
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 SuperTrampo Fullstack rodando em http://localhost:${PORT}`);
  });
}

setupServer();
