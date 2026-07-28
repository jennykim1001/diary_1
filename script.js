const diaryInput = document.getElementById("diary-input");
const voiceBtn = document.getElementById("voice-btn");
const analyzeBtn = document.getElementById("analyze-btn");
const responseBox = document.getElementById("response-box");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "ko-KR";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript;
    diaryInput.value += (diaryInput.value ? " " : "") + transcript;
  });

  recognition.addEventListener("end", () => {
    isListening = false;
    voiceBtn.textContent = "🎙 음성으로 입력하기";
  });

  recognition.addEventListener("error", () => {
    isListening = false;
    voiceBtn.textContent = "🎙 음성으로 입력하기";
  });
}

voiceBtn.addEventListener("click", () => {
  if (!recognition) {
    alert("이 브라우저는 음성 인식 기능을 지원하지 않습니다.");
    return;
  }
  if (isListening) {
    recognition.stop();
    return;
  }
  isListening = true;
  voiceBtn.textContent = "🎙 음성 인식 중...";
  recognition.start();
});

analyzeBtn.addEventListener("click", async () => {
  const text = diaryInput.value.trim();
  if (!text) {
    responseBox.innerHTML = '<p class="placeholder">먼저 오늘의 이야기를 입력해주세요.</p>';
    return;
  }

  responseBox.innerHTML = '<p class="placeholder">AI가 답변을 준비하고 있어요...</p>';

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ diary: text }),
    });
    const data = await res.json();

    if (!res.ok) {
      responseBox.innerHTML = `<p class="placeholder">${data.error || "오류가 발생했습니다."}</p>`;
      return;
    }

    responseBox.innerHTML = `<p>${data.message.replace(/\n/g, "<br>")}</p>`;
  } catch (err) {
    responseBox.innerHTML = '<p class="placeholder">서버에 연결할 수 없습니다.</p>';
  }
});
