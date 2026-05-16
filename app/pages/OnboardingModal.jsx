// OnboardingModal — 3-step new-user onboarding flow
// Step 1: Set learning goal (CEFR level + daily minutes)
// Step 2: Choose topic interests
// Step 3: Add seed words (optional, can skip)

const { useState, useRef } = React;

const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const INTERESTS = [
  { key: "tech", label: "科技", icon: "bolt" },
  { key: "travel", label: "旅行", icon: "globe" },
  { key: "culture", label: "文化", icon: "bookOpen" },
  { key: "business", label: "商务", icon: "target" },
  { key: "daily", label: "日常", icon: "home" },
  { key: "academic", label: "学术", icon: "book" },
  { key: "literature", label: "文学", icon: "pen" },
  { key: "food", label: "美食", icon: "flame" },
];

function OnboardingModal({ open, onComplete }) {
  const [step, setStep] = useState(1);
  const [targetLevel, setTargetLevel] = useState("B2");
  const [dailyGoal, setDailyGoal] = useState(30);
  const [interests, setInterests] = useState([]);
  const [seedWords, setSeedWords] = useState([]);
  const [wordInput, setWordInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const { user } = useAuth();

  function toggleInterest(key) {
    setInterests((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function addWord() {
    const word = wordInput.trim();
    if (!word) return;
    if (seedWords.includes(word)) {
      setError("这个词已经添加过了");
      return;
    }
    if (seedWords.length >= 20) {
      setError("最多添加 20 个词");
      return;
    }
    setSeedWords([...seedWords, word]);
    setWordInput("");
    setError("");
    if (inputRef.current) inputRef.current.focus();
  }

  function removeWord(index) {
    setSeedWords((prev) => prev.filter((_, i) => i !== index));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addWord();
    }
  }

  function canProceed() {
    if (step === 1) return targetLevel && dailyGoal >= 5;
    if (step === 2) return true; // interests are optional
    if (step === 3) return true; // seed words are optional
    return true;
  }

  function handleNext() {
    if (step < 3) {
      setStep(step + 1);
      setError("");
    } else {
      handleComplete();
    }
  }

  async function handleComplete() {
    try {
      setSaving(true);
      setError("");

      // Save profile preferences
      await window.api.updateProfile({
        targetLevel,
        dailyGoalMinutes: dailyGoal,
      });

      // Save interests to settings
      if (interests.length > 0) {
        await window.api.updatePreferences({
          interests: interests.join(","),
        });
      }

      // Add seed words (skip if none)
      for (const word of seedWords) {
        try {
          await window.api.addWord(word, true);
        } catch (e) {
          // Silently skip failed words
          console.warn("Failed to add seed word:", word, e);
        }
      }

      // Mark onboarding as done
      localStorage.setItem("lumen_onboarding_done", "true");
      await window.api.updatePreferences({ onboarding_done: "true" });

      if (onComplete) onComplete();
    } catch (e) {
      setError(e.message || "保存设置失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,.4)", backdropFilter: "blur(6px)",
    }}>
      <div style={{
        background: "var(--surface)", borderRadius: 20, border: "1px solid var(--border)",
        boxShadow: "var(--shadow-xl)", width: 480, maxWidth: "92vw",
        maxHeight: "85vh", overflow: "auto",
      }}>
        {/* Header */}
        <div style={{
          padding: "24px 28px 18px", borderBottom: "1px solid var(--border-soft)",
          textAlign: "center",
        }}>
          <LumenMark size={28} />
          <h2 className="serif" style={{ fontSize: 20, fontWeight: 600, margin: "12px 0 4px" }}>
            欢迎来到 Lumen
          </h2>
          <p style={{ fontSize: 13, color: "var(--ink-3)", margin: 0 }}>
            让我们为你定制学习体验
          </p>
        </div>

        {/* Progress dots */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: 8, padding: "16px 0 8px",
        }}>
          <span style={{ fontSize: 12, color: "var(--ink-4)", fontWeight: 500, marginRight: 8 }}>
            步骤 {step}/3
          </span>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{
              width: 8, height: 8, borderRadius: "50%",
              background: s <= step ? "var(--coral)" : "var(--paper-3)",
              transition: "background .3s",
            }} />
          ))}
        </div>

        {/* Content */}
        <div style={{ padding: "16px 28px 8px" }}>
          {/* Step 1: Set Goal */}
          {step === 1 && (
            <div>
              <label style={{
                display: "block", fontSize: 13, fontWeight: 600,
                color: "var(--ink-2)", marginBottom: 8,
              }}>
                你的英语水平
              </label>
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
                gap: 6, marginBottom: 22,
              }}>
                {CEFR_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    className={targetLevel === lvl ? "btn primary sm" : "btn ghost sm"}
                    onClick={() => setTargetLevel(lvl)}
                    style={{ fontSize: 13, padding: "8px 4px" }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <label style={{
                display: "block", fontSize: 13, fontWeight: 600,
                color: "var(--ink-2)", marginBottom: 8,
              }}>
                每日学习目标
              </label>
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                marginBottom: 8,
              }}>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(parseInt(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span style={{
                  fontSize: 14, fontWeight: 600, minWidth: 60,
                  textAlign: "right", color: "var(--coral)",
                }}>
                  {dailyGoal} 分钟
                </span>
              </div>
              <p style={{ fontSize: 11, color: "var(--ink-4)", margin: "0 0 8px" }}>
                建议每天至少学习15分钟，养成良好的学习习惯
              </p>
            </div>
          )}

          {/* Step 2: Choose Interests */}
          {step === 2 && (
            <div>
              <label style={{
                display: "block", fontSize: 13, fontWeight: 600,
                color: "var(--ink-2)", marginBottom: 8,
              }}>
                你感兴趣的话题（可多选）
              </label>
              <div style={{
                display: "grid", gridTemplateColumns: "repeat(2, 1fr)",
                gap: 8, marginBottom: 16,
              }}>
                {INTERESTS.map((item) => {
                  const selected = interests.includes(item.key);
                  return (
                    <div
                      key={item.key}
                      onClick={() => toggleInterest(item.key)}
                      style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "12px 14px", borderRadius: 12,
                        border: selected
                          ? "2px solid var(--coral)"
                          : "1px solid var(--border)",
                        background: selected ? "var(--coral-tint)" : "var(--paper-2)",
                        cursor: "pointer",
                        transition: "all .15s",
                      }}
                    >
                      <Icon name={item.icon} size={16} style={{ color: selected ? "var(--coral)" : "var(--ink-4)" }} />
                      <span style={{
                        fontSize: 13, fontWeight: selected ? 600 : 400,
                        color: selected ? "#8C3F22" : "var(--ink-2)",
                      }}>
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 11, color: "var(--ink-4)", margin: 0 }}>
                我们会根据你的兴趣推荐阅读和听力内容
              </p>
            </div>
          )}

          {/* Step 3: Add Seed Words */}
          {step === 3 && (
            <div>
              <label style={{
                display: "block", fontSize: 13, fontWeight: 600,
                color: "var(--ink-2)", marginBottom: 8,
              }}>
                添加你的起始单词（可选）
              </label>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  ref={inputRef}
                  className="input"
                  value={wordInput}
                  onChange={(e) => { setWordInput(e.target.value); setError(""); }}
                  onKeyDown={handleKeyDown}
                  placeholder={'输入一个单词，例如 "persevere"'}
                  style={{ flex: 1 }}
                />
                <button
                  className="btn primary sm"
                  onClick={addWord}
                  disabled={!wordInput.trim() || seedWords.length >= 20}
                >
                  <Icon name="plus" size={14} /> 添加
                </button>
              </div>
              {error && (
                <div style={{ fontSize: 12, color: "var(--rose)", marginBottom: 8 }}>{error}</div>
              )}
              {seedWords.length > 0 && (
                <div style={{
                  display: "flex", flexWrap: "wrap", gap: 6,
                  marginBottom: 12, padding: "10px 12px",
                  background: "var(--paper-2)", borderRadius: 10,
                  border: "1px solid var(--border-soft)",
                }}>
                  {seedWords.map((word, i) => (
                    <div key={i} style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "3px 10px", borderRadius: 999,
                      background: "var(--surface)", border: "1px solid var(--border)",
                      fontSize: 12, color: "var(--ink)",
                    }}>
                      {word}
                      <span
                        onClick={() => removeWord(i)}
                        style={{
                          cursor: "pointer", color: "var(--ink-4)",
                          fontSize: 14, lineHeight: 1, marginLeft: 2,
                        }}
                      >
                        <Icon name="cross" size={10} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <p style={{ fontSize: 11, color: "var(--ink-4)", margin: 0 }}>
                添加 5-20 个你想学习的单词，AI 将自动为你生成释义和例句
                {seedWords.length < 5 && seedWords.length > 0 && (
                  <span style={{ color: "var(--amber)" }}> （建议至少添加5个）</span>
                )}
              </p>
            </div>
          )}

          {/* Error message */}
          {error && step === 3 && seedWords.length === 0 && (
            <div style={{
              fontSize: 12, color: "var(--rose)", textAlign: "center",
              padding: "4px 0",
            }}>
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 28px 20px", borderTop: "1px solid var(--border-soft)",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            {step > 1 && (
              <button
                className="btn ghost sm"
                onClick={() => { setStep(step - 1); setError(""); }}
              >
                <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 上一步
              </button>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {step === 3 && (
              <button
                className="btn ghost sm"
                onClick={handleComplete}
                disabled={saving}
              >
                跳过
              </button>
            )}
            <button
              className="btn primary sm"
              onClick={handleNext}
              disabled={!canProceed() || saving}
              style={{ minWidth: 80 }}
            >
              {saving ? "保存中..." : step === 3 ? "完成" : "下一步"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
