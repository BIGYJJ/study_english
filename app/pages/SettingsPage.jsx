// SettingsPage — full user settings panel
const { useState, useEffect, useCallback } = React;

function SettingsPage() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Modals
  const [passwordModal, setPasswordModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [nameEdit, setNameEdit] = useState(false);

  // Form state
  const [editName, setEditName] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");

  // Toasts
  const [toast, setToast] = useState(null);

  // Load all data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await window.api.getProfile();
      setProfile(data.profile);
      setSettings(data.settings || {});
      setEditName(data.profile.name || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function showToast(type, message) {
    setToast({ id: Date.now(), type, message });
  }

  async function handleSaveProfile(fields) {
    try {
      setSaving(true);
      const result = await window.api.updateProfile(fields);
      setProfile(result.profile);
      showToast("success", "设置已保存");
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePreferences(prefs) {
    try {
      setSaving(true);
      const result = await window.api.updatePreferences(prefs);
      setSettings(result.preferences);
      showToast("success", "偏好设置已保存");
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    setPwError("");
    if (newPw !== confirmPw) {
      setPwError("两次输入的新密码不一致");
      return;
    }
    try {
      setSaving(true);
      await window.api.changePassword(currentPw, newPw);
      setPasswordModal(false);
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
      showToast("success", "密码已修改");
    } catch (e) {
      setPwError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    try {
      await window.api.deleteAccount();
      setDeleteModal(false);
      showToast("success", "账户已标记为删除");
      setTimeout(() => logout(), 2000);
    } catch (e) {
      showToast("error", e.message);
    }
  }

  async function handleExportData() {
    try {
      const data = await window.api.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lumen-data-export.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("success", "数据已导出");
    } catch (e) {
      showToast("error", e.message);
    }
  }

  async function handleExportAnki() {
    try {
      const response = await fetch("/api/settings/export-anki", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("lumen_token")}`,
        },
      });
      if (!response.ok) throw new Error("导出失败");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lumen-anki-export.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("success", "Anki 牌组已导出");
    } catch (e) {
      showToast("error", e.message);
    }
  }

  // Loading state
  if (loading) {
    return (
      <AppShell active="settings" user={user} topbar={<TopBar title="设置" />}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: `32px var(--page-px) 60px` }}>
          <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 24px" }}>设置</h1>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height={120} variant="card" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  // Error state
  if (error) {
    return (
      <AppShell active="settings" user={user} topbar={<TopBar title="设置" />}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: `32px var(--page-px) 60px` }}>
          <ErrorState message={error} onRetry={loadData} />
        </div>
      </AppShell>
    );
  }

  const theme = settings.theme || "light";
  const voiceSpeed = parseFloat(settings.voice_speed) || 1.0;
  const voiceAccent = settings.voice_accent || "US";
  const aiProvider = settings.ai_provider || "claude";
  const fontSize = settings.font_size || "medium";

  return (
    <AppShell active="settings" user={user} topbar={<TopBar title="设置" />}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: `32px var(--page-px) 60px` }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 24px" }}>设置</h1>

        {/* Account */}
        <SectionCard title="账户">
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <Avatar name={profile?.name || "U"} size={52} bg="var(--coral-tint)" color="var(--coral)" />
            <div style={{ flex: 1 }}>
              {nameEdit ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    className="input"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    style={{ fontSize: 15, fontWeight: 500, width: 200 }}
                  />
                  <button
                    className="btn primary sm"
                    onClick={() => {
                      handleSaveProfile({ name: editName });
                      setNameEdit(false);
                    }}
                    disabled={saving}
                  >
                    保存
                  </button>
                  <button
                    className="btn ghost sm"
                    onClick={() => {
                      setNameEdit(false);
                      setEditName(profile?.name || "");
                    }}
                  >
                    取消
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 500 }}>
                      {profile?.name || "用户"}
                    </span>
                    <button
                      className="btn ghost xs"
                      onClick={() => setNameEdit(true)}
                      style={{ padding: "2px 6px", fontSize: 11 }}
                    >
                      <Icon name="pen" size={12} /> 编辑
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 2 }}>
                    {profile?.email || ""}
                  </div>
                </>
              )}
            </div>
          </div>
          <button
            className="btn outline sm"
            onClick={() => {
              setCurrentPw("");
              setNewPw("");
              setConfirmPw("");
              setPwError("");
              setPasswordModal(true);
            }}
          >
            <Icon name="settings" size={12} /> 修改密码
          </button>
        </SectionCard>

        {/* Learning Goals */}
        <SectionCard title="学习目标">
          <SettingRow label="目标等级">
            <select
              className="input"
              value={profile?.targetLevel || "B2"}
              onChange={(e) => handleSaveProfile({ targetLevel: e.target.value })}
              style={{ width: 100 }}
              aria-label="目标等级"
            >
              {["A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </SettingRow>
          <SettingRow label="每日学习目标">
            <div style={{ display: "flex", alignItems: "center", gap: 10, width: 220 }}>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                aria-label="每日学习目标（分钟）"
                value={profile?.dailyGoalMinutes || 30}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  setProfile({ ...profile, dailyGoalMinutes: v });
                }}
                onMouseUp={() => handleSaveProfile({ dailyGoalMinutes: profile?.dailyGoalMinutes })}
                onTouchEnd={() => handleSaveProfile({ dailyGoalMinutes: profile?.dailyGoalMinutes })}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: 13, fontWeight: 500, minWidth: 48, textAlign: "right" }}>
                {profile?.dailyGoalMinutes || 30} 分钟
              </span>
            </div>
          </SettingRow>
          <SettingRow label="每日新单词">
            <div style={{ display: "flex", alignItems: "center", gap: 10, width: 220 }}>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                aria-label="每日新单词数量"
                value={profile?.dailyNewWords || 20}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  setProfile({ ...profile, dailyNewWords: v });
                }}
                onMouseUp={() => handleSaveProfile({ dailyNewWords: profile?.dailyNewWords })}
                onTouchEnd={() => handleSaveProfile({ dailyNewWords: profile?.dailyNewWords })}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: 13, fontWeight: 500, minWidth: 48, textAlign: "right" }}>
                {profile?.dailyNewWords || 20} 词
              </span>
            </div>
          </SettingRow>
        </SectionCard>

        {/* Appearance */}
        <SectionCard title="外观">
          <SettingRow label="主题">
            <div style={{ display: "flex", gap: 4, background: "var(--paper-2)", borderRadius: 8, padding: 3 }}>
              {[
                { value: "light", label: "浅色", icon: "sun" },
                { value: "dark", label: "深色", icon: "moon" },
                { value: "system", label: "跟随系统", icon: "monitor" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  className={theme === opt.value ? "btn primary xs" : "btn ghost xs"}
                  onClick={() => {
                    const newTheme = opt.value;
                    setSettings({ ...settings, theme: newTheme });
                    handleSavePreferences({ theme: newTheme });
                    // Apply theme immediately via data-theme attribute
                    if (newTheme === "dark") {
                      document.documentElement.setAttribute("data-theme", "dark");
                    } else if (newTheme === "light") {
                      document.documentElement.setAttribute("data-theme", "light");
                    } else {
                      // "system" — remove attribute so CSS media query decides
                      document.documentElement.removeAttribute("data-theme");
                    }
                    localStorage.setItem("lumen_theme", newTheme);
                  }}
                  style={{ fontSize: 12, minWidth: 70 }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </SettingRow>
          <SettingRow label="字体大小">
            <div style={{ display: "flex", gap: 4, background: "var(--paper-2)", borderRadius: 8, padding: 3 }}>
              {[
                { value: "small", label: "小" },
                { value: "medium", label: "中" },
                { value: "large", label: "大" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  className={fontSize === opt.value ? "btn primary xs" : "btn ghost xs"}
                  onClick={() => {
                    setSettings({ ...settings, font_size: opt.value });
                    handleSavePreferences({ font_size: opt.value });
                    // Apply font size
                    const sizes = { small: "14px", medium: "16px", large: "18px" };
                    document.documentElement.style.fontSize = sizes[opt.value];
                    localStorage.setItem("lumen_font_size", opt.value);
                  }}
                  style={{ fontSize: 12, minWidth: 50 }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </SettingRow>
        </SectionCard>

        {/* Voice */}
        <SectionCard title="声音">
          <SettingRow label="默认语速">
            <div style={{ display: "flex", alignItems: "center", gap: 10, width: 220 }}>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                aria-label="默认语速"
                value={voiceSpeed}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setSettings({ ...settings, voice_speed: String(v) });
                }}
                onMouseUp={() => handleSavePreferences({ voice_speed: settings.voice_speed })}
                onTouchEnd={() => handleSavePreferences({ voice_speed: settings.voice_speed })}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: 13, fontWeight: 500, minWidth: 48, textAlign: "right" }}>
                {voiceSpeed.toFixed(1)}x
              </span>
            </div>
          </SettingRow>
          <SettingRow label="口音偏好">
            <select
              className="input"
              value={voiceAccent}
              onChange={(e) => handleSavePreferences({ voice_accent: e.target.value })}
              style={{ width: 100 }}
              aria-label="口音偏好"
            >
              <option value="US">美式 (US)</option>
              <option value="UK">英式 (UK)</option>
              <option value="AU">澳式 (AU)</option>
            </select>
          </SettingRow>
        </SectionCard>

        {/* AI Provider */}
        <SectionCard title="AI 提供商">
          <SettingRow label="当前提供商">
            <select
              className="input"
              value={aiProvider}
              onChange={(e) => handleSavePreferences({ ai_provider: e.target.value })}
              style={{ width: 160 }}
              aria-label="AI 提供商"
            >
              <option value="claude">Claude (Anthropic)</option>
              <option value="openai">OpenAI</option>
              <option value="deepseek">DeepSeek</option>
            </select>
          </SettingRow>
          <SettingRow label="API Key 状态">
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              fontSize: 13, color: "var(--sage)", fontWeight: 500,
            }}>
              <span style={{ color: "var(--sage)", display: "flex" }}>
                <Icon name="check" size={14} />
              </span>
              已配置
            </span>
            <span style={{ fontSize: 11, color: "var(--ink-4)", marginLeft: 8 }}>
              (API Key 不会在前端显示)
            </span>
          </SettingRow>
        </SectionCard>

        {/* Data */}
        <SectionCard title="数据">
          <SettingRow label="导出全部数据" description="下载包含所有学习数据的 JSON 文件">
            <button className="btn outline sm" onClick={handleExportData}>
              <Icon name="layers" size={12} /> 导出 JSON
            </button>
          </SettingRow>
          <SettingRow label="导出 Anki 牌组" description="将词库导出为 Anki 可导入的 CSV 文件">
            <button className="btn outline sm" onClick={handleExportAnki}>
              <Icon name="layers" size={12} /> 导出 CSV
            </button>
          </SettingRow>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <SettingRow label="删除账户" description="此操作不可撤销，所有数据将在30天后永久删除">
              <button
                className="btn sm"
                style={{
                  background: "var(--rose-soft)", color: "var(--rose)", border: "1px solid var(--rose)",
                }}
                onClick={() => setDeleteModal(true)}
              >
                <Icon name="cross" size={12} /> 删除账户
              </button>
            </SettingRow>
          </div>
        </SectionCard>

        {/* About */}
        <SectionCard title="关于">
          <SettingRow label="版本">
            <span style={{ fontSize: 13, color: "var(--ink-3)" }}>v1.0.0</span>
            <span style={{ fontSize: 11, color: "var(--ink-4)", marginLeft: 8, fontFamily: "var(--font-mono)" }}>
              (build {window.BUILD_SHA || 'dev'})
            </span>
          </SettingRow>
          <SettingRow label="隐私政策">
            <a href="#" style={{ fontSize: 13, color: "var(--sky)", textDecoration: "none" }}
              onClick={(e) => { e.preventDefault(); showToast("info", "隐私政策页面即将上线"); }}>
              查看隐私政策
            </a>
          </SettingRow>
          <SettingRow label="服务条款">
            <a href="#" style={{ fontSize: 13, color: "var(--sky)", textDecoration: "none" }}
              onClick={(e) => { e.preventDefault(); showToast("info", "服务条款页面即将上线"); }}>
              查看服务条款
            </a>
          </SettingRow>
        </SectionCard>

        {/* Bottom: Logout */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <button className="btn outline" onClick={logout}>
            <Icon name="cross" size={13} /> 退出登录
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Password Change Modal */}
      <Modal
        open={passwordModal}
        title="修改密码"
        onClose={() => setPasswordModal(false)}
        actions={
          <>
            <button className="btn ghost sm" onClick={() => setPasswordModal(false)}>取消</button>
            <button className="btn primary sm" onClick={handleChangePassword} disabled={saving}>
              {saving ? "保存中..." : "确认修改"}
            </button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={labelStyle}>当前密码</label>
            <input
              className="input"
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="输入当前密码"
              style={{ width: "100%" }}
            />
          </div>
          <div>
            <label style={labelStyle}>新密码</label>
            <input
              className="input"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="至少8位，包含字母和数字"
              style={{ width: "100%" }}
            />
          </div>
          <div>
            <label style={labelStyle}>确认新密码</label>
            <input
              className="input"
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="再次输入新密码"
              style={{ width: "100%" }}
            />
          </div>
          {pwError && (
            <div style={{ color: "var(--rose)", fontSize: 12, marginTop: 4 }}>{pwError}</div>
          )}
        </div>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <Modal
        open={deleteModal}
        title="删除账户"
        onClose={() => setDeleteModal(false)}
        actions={
          <>
            <button className="btn ghost sm" onClick={() => setDeleteModal(false)}>取消</button>
            <button
              className="btn sm"
              style={{ background: "var(--rose)", color: "#fff", border: "none" }}
              onClick={handleDeleteAccount}
            >
              确认删除
            </button>
          </>
        }
      >
        <div>
          <div style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "var(--rose-soft)", color: "var(--rose)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
          }}>
            <Icon name="zap" size={24} />
          </div>
          <p style={{ textAlign: "center", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)", margin: 0 }}>
            此操作不可撤销，所有数据将在30天后永久删除。
          </p>
          <p style={{ textAlign: "center", fontSize: 12, color: "var(--ink-4)", marginTop: 8 }}>
            如需恢复账户，请在30天内联系支持团队。
          </p>
        </div>
      </Modal>
    </AppShell>
  );
}

// Reusable section card
function SectionCard({ title, children }) {
  return (
    <Card style={{ marginBottom: 14 }}>
      <div
        style={{
          fontSize: 11,
          color: "var(--ink-4)",
          letterSpacing: 1.2,
          textTransform: "uppercase",
          fontWeight: 600,
          marginBottom: 14,
          paddingBottom: 10,
          borderBottom: "1px solid var(--border)",
        }}
      >
        {title}
      </div>
      {children}
    </Card>
  );
}

// Reusable setting row
function SettingRow({ label, description, children }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px solid var(--paper-2)",
      }}
    >
      <div style={{ flex: 1, marginRight: 16 }}>
        <div style={{ fontSize: 14, color: "var(--ink)", fontWeight: 450 }}>{label}</div>
        {description && (
          <div style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 2 }}>{description}</div>
        )}
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 500,
  color: "var(--ink-3)",
  marginBottom: 4,
};
