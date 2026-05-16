// Main App — router + auth provider + route definitions
function App() {
  const routes = [
    { path: "/login", component: LoginPage },
    { path: "/", component: DashboardPage, requireAuth: true },
    { path: "/vocab", component: VocabPage, requireAuth: true },
    { path: "/vocab/review", component: VocabReviewPage, requireAuth: true },
    { path: "/reading", component: ReadingPage, requireAuth: true },
    { path: "/reading/:id", component: ReadingPage, requireAuth: true },
    { path: "/listening", component: ListeningPage, requireAuth: true },
    { path: "/speaking", component: SpeakingPage, requireAuth: true },
    { path: "/writing", component: WritingPage, requireAuth: true },
    { path: "/mistakes", component: MistakesPage, requireAuth: true },
    { path: "/stats", component: StatsPage, requireAuth: true },
    { path: "/settings", component: SettingsPage, requireAuth: true },
  ];

  return (
    <ErrorBoundary>
      <AuthProvider>
        <ProtectedRouter routes={routes} />
      </AuthProvider>
    </ErrorBoundary>
  );
}

function ProtectedRouter({ routes }) {
  const { user, loading } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState(
    () => localStorage.getItem("lumen_onboarding_done") === "true"
  );
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  // Check server-side onboarding status on login
  useEffect(() => {
    if (!user || onboardingDone) {
      setCheckingOnboarding(false);
      return;
    }

    // Check if onboarding_done is stored in server settings
    window.api.getProfile()
      .then((data) => {
        const settings = data.settings || {};
        if (settings.onboarding_done === "true") {
          localStorage.setItem("lumen_onboarding_done", "true");
          setOnboardingDone(true);
        }
      })
      .catch(() => { /* proceed to onboarding if profile fetch fails */ })
      .finally(() => setCheckingOnboarding(false));
  }, [user]);

  if (loading || checkingOnboarding) {
    return (
      <div className="lumen" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
        <div style={{ textAlign: "center" }}>
          <LumenMark size={36} />
          <div style={{ marginTop: 12, color: "var(--ink-3)", fontSize: 13 }}>加载中...</div>
        </div>
      </div>
    );
  }

  const hash = window.location.hash || "#/";
  const path = hash.replace(/^#/, "") || "/";

  // Check if route requires auth
  const match = matchRouteObj(hash, routes);
  if (match && match.route.requireAuth && !user) {
    window.location.hash = "#/login";
    return null;
  }

  // Redirect to home if logged in and on login page
  if (path === "/login" && user) {
    window.location.hash = "#/";
    return null;
  }

  // Show onboarding modal for new users
  if (user && !onboardingDone) {
    return (
      <>
        <Router routes={routes} />
        <OnboardingModal
          open={true}
          onComplete={() => {
            setOnboardingDone(true);
            window.location.hash = "#/";
          }}
        />
      </>
    );
  }

  return <Router routes={routes} />;
}

// Helper: match route object (used by ProtectedRouter)
function matchRouteObj(hash, routes) {
  const path = hash.replace(/^#/, "") || "/";
  const parts = path.split("/").filter(Boolean);

  for (const route of routes) {
    const routeParts = route.path.replace(/^\//, "").split("/").filter(Boolean);
    if (routeParts.length === 0 && parts.length === 0) return { route, params: {} };

    if (routeParts.length !== parts.length && !route.path.includes(":")) continue;

    let match = true;
    const params = {};
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(":")) {
        params[routeParts[i].slice(1)] = parts[i];
      } else if (routeParts[i] !== parts[i]) {
        match = false;
        break;
      }
    }
    if (match) return { route, params };
  }
  return null;
}
