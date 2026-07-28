const { GoogleGenAI } = require("@google/genai");

// 콜드 스타트당 1회만 생성되고, 이후 같은 실행 환경(warm instance)에서는 재사용됩니다.
// GEMINI_API_KEY는 Vercel 프로젝트의 환경 변수로만 설정되며 프론트엔드로는 절대 전달되지 않습니다.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_PROMPT = `너는 심리 상담가야. 사용자가 작성한 일기 내용을 읽고, 사용자의 감정을 한 단어(예: 기쁨, 슬픔, 분노, 불안, 평온)로 요약해줘. 그리고 그 감정에 공감해주고, 따뜻한 응원의 메시지를 2~3문장으로 작성해줘. 답변 형식은 반드시 '감정: [요약된 감정]\n\n[응원 메시지]' 와 같이 줄바꿈을 포함해서 보내줘.`;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "허용되지 않은 메서드입니다." });
    return;
  }

  const diary = (req.body?.diary || "").trim();
  if (!diary) {
    res.status(400).json({ error: "일기 내용이 비어있습니다." });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `${SYSTEM_PROMPT}\n\n일기 내용:\n${diary}`,
    });

    res.status(200).json({ message: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI 분석 중 오류가 발생했습니다." });
  }
};
