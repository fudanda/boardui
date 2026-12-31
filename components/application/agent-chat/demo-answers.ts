/**
 * What the chat says when there is no model behind it.
 *
 * Demo mode exists so a fresh deploy can be tried before a key is added: the
 * screen, the streaming, the history all behave as they do with a model, and
 * only the words are canned. Each answer says so, quietly, so nobody mistakes
 * it for a model's.
 */

type DemoAnswer = { match: RegExp; reply: string };

const ANSWERS: DemoAnswer[] = [
  {
    match: /starter|what (is|does) this|about this app|fanoquench ui/i,
    reply:
      "This is the FanoQuench UI chat starter: a Next.js app with a streaming chat, a dashboard, an inbox and sign-in screens, all built from BoardUI's free components and installed as source you own. Right now I'm in demo mode, so this answer is canned. Add AI_API_KEY in your Vercel project settings, redeploy, and the same chat talks to a real model.",
  },
  {
    match: /product update|announcement|release notes|changelog/i,
    reply:
      "Here's a product update in three sentences. This release adds a dashboard with revenue and orders charts, an inbox, and sign-in and sign-up screens, all built from the same free components as the chat. Every page installs as source, so nothing is locked behind a package. It deploys to Vercel in a click and runs on your own model key. (Demo mode: canned answer. Add AI_API_KEY for a real one.)",
  },
  {
    match: /names?\b.*\b(app|product|scheduling|startup|company)|name ideas|suggest.*names/i,
    reply:
      "Five names for a scheduling app: Slotwise, Tidemark, Cadence, Dayline, and Meridian. Slotwise says what it does, Cadence and Meridian carry a rhythm, Tidemark and Dayline feel like calendars without saying so. (Demo mode: canned answer. With a key, I'd tailor these to your product.)",
  },
  {
    match: /key|api|openrouter|openai|anthropic|provider|model/i,
    reply:
      "To connect a real model, add one environment variable, AI_API_KEY, in your Vercel project (Settings, then Environment Variables) and redeploy. The provider is read from the key itself: OpenAI, Anthropic, Google, OpenRouter, Groq, xAI or Vercel AI Gateway all work. Set CHAT_MODEL if you want a specific model. Until then I'm in demo mode, answering from a short script.",
  },
  {
    match: /hello|hi\b|hey|good (morning|afternoon|evening)/i,
    reply:
      "Hello. I'm the starter's demo assistant, answering from a short script until a model key is added. Try asking what this starter does, or how to connect a key.",
  },
];

const FALLBACK =
  "I'm in demo mode, so I can only answer from a short script, and that question isn't in it. Add AI_API_KEY in your Vercel project settings and redeploy, and this same chat will answer properly. Meanwhile, try: what does this starter do, or how do I connect a key.";

export function pickDemoAnswer(prompt: string): string {
  if (/\p{Script=Han}/u.test(prompt)) {
    const demo = "（演示模式，以下为预设回复。）";
    if (/示例项目|项目用途|FanoQuench UI/i.test(prompt)) return demo + "这个项目展示了如何用 FanoQuench UI 搭建流式聊天、仪表盘、收件箱和登录页面。配置 AI_API_KEY 后即可连接真实模型。";
    if (/产品更新|更新日志|版本公告/.test(prompt)) return demo + "本次更新增加了营收和订单图表。收件箱与登录注册页面也已上线。所有页面均提供源码，方便按需修改。";
    if (/取名|起名|名字/.test(prompt)) return demo + "日程安排应用可以叫拾刻、日笺、时序、约见或有空。";
    if (/密钥|模型|API/i.test(prompt)) return demo + "在本地的 .env.local 或部署环境中配置 AI_API_KEY，然后重新启动应用。";
    if (/你好|您好|早上好/.test(prompt)) return demo + "你好！可以问我这个示例项目的用途，或如何连接模型。";
    return demo + "我暂时无法回答这个问题。你可以试试“介绍一下这个示例项目的用途”。";
  }
  return ANSWERS.find((answer) => answer.match.test(prompt))?.reply ?? FALLBACK;
}
