import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  Star,
  Youtube,
  Zap,
  Lock,
  ArrowLeft,
  Moon,
  ChevronRight,
  ChevronDown,
  Check,
  Copy,
  User,
  LogIn,
  LogOut,
  Settings,
  Save,
  Plus,
  Trash,
  X,
  Edit,
  Eye,
  EyeOff,
  AlertTriangle,
  Sliders,
  ShieldAlert,
  Award,
  Shield,
  Target,
  Cpu,
  Trophy,
  Terminal,
  Code2,
  Key,
  Users,
  Settings2,
  Bug,
  CheckCircle2,
  Camera,
  Upload,
} from "lucide-react";
// @ts-ignore
import nxLogo from "./assets/images/20260617.jpg";
// @ts-ignore
import coEditorLogo from "./assets/images/CoEditor_VID_206017.jpg";
// @ts-ignore
import nxRedLogo from "./assets/images/nx_red_logo_1782772858641.jpg";

export default function App() {
  const [view, setView] = useState<"home" | "unlock" | "script">("home");
  const [showIntro, setShowIntro] = useState(true);
  const [copyNotification, setCopyNotification] = useState<string | null>(null);
  const [scriptButtonText, setScriptButtonText] = useState("Copy Code");

  // Intro screen auto-dismissal
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);
  const [loadingTarget, setLoadingTarget] = useState<
    "script" | "unlock" | null
  >(null);

  // Custom UI & Auth States
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");
  const [premiumPaymentMethod, setPremiumPaymentMethod] = useState("robux");
  const [standardPaymentMethod, setStandardPaymentMethod] = useState("robux");
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [showDiscordWarningModal, setShowDiscordWarningModal] = useState(false);
  const [showUpdatesModal, setShowUpdatesModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);



  const PRESET_AVATARS = [
    { name: "Cyber Samurai", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Neon Shadow", url: "https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Dragon Soul", url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Void Ronin", url: "https://images.unsplash.com/photo-1618005198143-e5283b519a7f?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Crimson Hacker", url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Neon Assassin", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Code Breaker", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=150&h=150&q=80" },
    { name: "Retro Player", url: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=150&h=150&q=80" }
  ];

  const handleUpdateAvatar = (avatarUrl: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, avatar: avatarUrl };
    setCurrentUser(updatedUser);
    localStorage.setItem("nexus_current_user", JSON.stringify(updatedUser));
    showToast("¡Foto de perfil actualizada!", "success");
    setIsAvatarModalOpen(false);
  };

  const handleAvatarFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      showToast("La imagen debe ser menor a 3MB", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === "string") {
        handleUpdateAvatar(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Auth Inputs & Validation Messages
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");

  // Custom Notifications Toast
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Current Logged-in User Session (loaded from localStorage)
  const [currentUser, setCurrentUser] = useState<{ username: string; avatar?: string; discordId?: string } | null>(() => {
    const saved = localStorage.getItem("nexus_current_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Synchronize users and page config with the server on startup
  useEffect(() => {
    const syncWithServer = async () => {
      // 1. Fetch server config
      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const serverData = await res.json();
          if (serverData && Object.keys(serverData).length > 0) {
            const merged = { ...defaultConfig, ...serverData };
            setConfig(merged);
            localStorage.setItem("pageConfig", JSON.stringify(merged));
          }
        }
      } catch (e) {
        console.error("Error loading config from server:", e);
      }

      // 2. Fetch server users
      try {
        const res = await fetch("/api/users");
        if (res.ok) {
          const serverUsers = await res.json();
          localStorage.setItem("nexus_registered_users", JSON.stringify(serverUsers));

          // Clear stale sessions of regular users who are no longer registered on the server
          if (currentUser && !currentUser.discordId) {
            const usernameLower = currentUser.username.toLowerCase();
            if (!serverUsers[usernameLower]) {
              setCurrentUser(null);
              localStorage.removeItem("nexus_current_user");
              showToast("Tu sesión ha expirado o tu cuenta fue eliminada", "error");
            }
          }
        }
      } catch (e) {
        console.error("Error loading users from server:", e);
      }
    };

    syncWithServer();
  }, []);

  const handleDiscordLogin = async () => {
    try {
      setAuthError("");
      const response = await fetch("/api/auth/discord/url");
      if (!response.ok) {
        throw new Error("Failed to get Discord auth URL");
      }
      const { url } = await response.json();
      
      const authWindow = window.open(
        url,
        "discord_oauth_popup",
        "width=600,height=700"
      );

      if (!authWindow) {
        setAuthError("Por favor, permite las ventanas emergentes (popups) para iniciar sesión con Discord.");
      }
    } catch (error) {
      console.error("Discord login error:", error);
      setAuthError("Error al iniciar sesión con Discord.");
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      const isAllowedOrigin = 
        origin === window.location.origin ||
        origin.endsWith(".run.app") || 
        origin.endsWith(".onrender.com") || 
        origin.includes("nexustudios.site") ||
        origin.includes("localhost") || 
        origin.includes("127.0.0.1");

      if (!isAllowedOrigin) {
        return;
      }

      if (event.data?.type === "OAUTH_AUTH_SUCCESS") {
        const userData = event.data.user;
        const discordUsername = userData.global_name || userData.username;
        const avatarUrl = userData.avatar 
          ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png` 
          : `https://cdn.discordapp.com/embed/avatars/${(parseInt(userData.id) || 0) % 5}.png`;
        
        const userSession = { 
          username: discordUsername, 
          discordId: userData.id,
          avatar: avatarUrl
        };
        setCurrentUser(userSession);
        localStorage.setItem("nexus_current_user", JSON.stringify(userSession));
        
        setAuthSuccessMsg(`¡Conectado como ${discordUsername}!`);
        showToast(`Sesión iniciada con Discord`, "success");
        setTimeout(() => {
          setIsAuthModalOpen(false);
          setAuthSuccessMsg("");
        }, 1200);
      } else if (event.data?.type === "OAUTH_AUTH_ERROR") {
        setAuthError("Error de autenticación con Discord.");
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("nexus_current_user");
    showToast("Sesión cerrada correctamente", "success");
    setIsMenuOpen(false);
  };

  // Unlocking Action Status
  const [actionStatus, setActionStatus] = useState<{
    [key: number]: {
      status: "locked" | "waiting" | "completed";
      timeLeft: number;
    };
  }>({
    1: { status: "locked", timeLeft: 15 },
    2: { status: "locked", timeLeft: 15 },
    3: { status: "locked", timeLeft: 15 },
  });

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [generatedKey, setGeneratedKey] = useState("");
  const [keyCopied, setKeyCopied] = useState(false);
  const [timeLeft24h, setTimeLeft24h] = useState<number>(24 * 60 * 60);

  const format24h = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!showKeyModal) return;

    let expirationTimeStr = localStorage.getItem("key_expiration_time");
    let expirationTime = expirationTimeStr ? parseInt(expirationTimeStr, 10) : 0;
    
    if (!expirationTime || isNaN(expirationTime) || expirationTime <= Date.now()) {
      expirationTime = Date.now() + 24 * 60 * 60 * 1000;
      localStorage.setItem("key_expiration_time", expirationTime.toString());
    }

    const updateTimer = () => {
      const now = Date.now();
      const diffSecs = Math.max(0, Math.floor((expirationTime - now) / 1000));
      setTimeLeft24h(diffSecs);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [showKeyModal]);

  const startTransition = (target: "home" | "script" | "unlock") => {
    setLoadingTarget(target);
    setTimeout(() => {
      setView(target);
      setLoadingTarget(null);
    }, 1500);
  };

  useEffect(() => {
    if (copyNotification) {
      const timer = setTimeout(() => setCopyNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [copyNotification]);

  // Unified timer for any button in 'waiting' status
  useEffect(() => {
    const activeIds = Object.keys(actionStatus)
      .map(Number)
      .filter((id) => actionStatus[id].status === "waiting");
    if (activeIds.length === 0) return;

    const interval = setInterval(() => {
      setActionStatus((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const id of activeIds) {
          if (next[id].status === "waiting") {
            if (next[id].timeLeft <= 1) {
              next[id] = { status: "completed", timeLeft: 0 };
            } else {
              next[id] = { ...next[id], timeLeft: next[id].timeLeft - 1 };
            }
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [actionStatus]);

  const defaultConfig = {
    logoImage: "",
    unlockLogoImage: "",
    unlockBgImage: "",
    homeBgImage: "",
    homeTitle: "The Best Freemium Script",
    homeSubtitle: "Experience unmatched performance and robust features designed to elevate your gameplay. Get started today and dominate the leaderboards.",
    homeRating: "4.8",
    homeReviews: "Actualizado",
    homeUpdatedLabel: "",
    homeUpdatedValue: "",
    homeButtonTitle: "Get Key Premium Ultimate",
    homeButton2Title: "Get Nexus",
    unlockTitle: "Nexus v2",
    unlockSubtitle: "Complete the actions to unlock",
    btn1Text: "Watch Ads",
    btn1Link: "https://www.image2url.com/r2/default/videos/1781693303342-7f1ac5b7-778a-4ffe-8c0c-5e095556378c.mp4",
    btn2Text: "Join server",
    btn2Link: "https://discord.gg/UhwQDBtGM",
    btn3Text: "Visit the official website",
    btn3Link: "https://moonightscripts-248752078094.us-west2.run.app/",
    unlockButtonText: "Unlock link",
    // Content Customization variables for d4vidskys & thermomix:
    scriptText: 'loadstring(game:HttpGet("https://pastebin.com/raw/ACFqg28m"))()',
    premiumKeyLink: "https://www.roblox.com/es/game-pass/1098710619",
    whatsNewTitle: "What's New?",
    whatsNewPoints: [
      "New Pathfinding Engine v2.4.0 - Completely overhauled the movement logic for 40% faster resource gathering.",
      "Anti-Detection Patch v2.3.5 - Updated security protocols to bypass the latest game anti-cheat measures.",
      "Bug Fixes v2.3.4 - Resolved issues with UI not loading on certain low-end executors."
    ],
    introTitle: "",
    introPara1: "",
    introPara2: "",
    hubTitle: "",
    hubPara1: "",
    hubPara2: "",
    hubPara3: "",
    whyTitle: "",
    whyPara: "",
    whyBadgeText1: "",
    whyBadgeText2: "",
    whyPoints: []
  };

  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem("pageConfig");
    const base = { ...defaultConfig };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure legacy fields migrate smoothly
        if (!parsed.btn1Link || parsed.btn1Link === "https://loot-link.com/") {
          parsed.btn1Link = "https://www.image2url.com/r2/default/videos/1781693303342-7f1ac5b7-778a-4ffe-8c0c-5e095556378c.mp4";
        }
        if (parsed.homeUpdatedLabel === "Actualizado") {
          parsed.homeUpdatedLabel = "Desactualizado";
        }
        return { ...base, ...parsed };
      } catch (e) {
        return base;
      }
    }
    return base;
  });

  useEffect(() => {
    localStorage.setItem("pageConfig", JSON.stringify(config));
  }, [config]);

  const currentLogo = config.logoImage || nxRedLogo;
  const currentUnlockLogo = config.unlockLogoImage || nxRedLogo;

  if (view === "script") {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <style>{`
          @keyframes slideDownToast {
            0% {
              transform: translate(-50%, -100%);
              opacity: 0;
            }
            15% {
              transform: translate(-50%, 20px);
              opacity: 1;
            }
            100% {
              transform: translate(-50%, 0px);
              opacity: 1;
            }
          }
        `}</style>

        {copyNotification && (
          <div
            style={{
              animation:
                "slideDownToast 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
            }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-green-500 text-white px-6 py-4 rounded-2xl shadow-[0_20px_50px_rgba(16,185,129,0.3)] border border-emerald-400/40 font-medium max-w-md w-[calc(100%-2rem)] mx-auto"
          >
            <div className="bg-white/20 p-2 rounded-xl text-white flex-shrink-0 animate-pulse">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div className="text-sm md:text-base font-semibold leading-snug pr-1">
              {copyNotification}
            </div>
          </div>
        )}

        <h1 className="text-[24px] font-bold mb-6 text-[#FCA5A5] underline">
          Nexus Hub New Script (100% working)
        </h1>
        <div className="bg-[#E5D2D2] p-6 rounded-2xl w-full max-w-2xl text-black mb-6 border border-white/10 shadow-inner">
          <code className="text-[14px] break-all">{config.scriptText}</code>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(
              config.scriptText,
            );
            setCopyNotification(
              "You've copied the script, go to home and get your key in Get key!",
            );
            setScriptButtonText("Copied!");
            setTimeout(() => {
              setScriptButtonText("Get code");
            }, 3000);
          }}
          className={`${
            scriptButtonText === "Copied!"
              ? "bg-green-600 hover:bg-green-500 shadow-green-900/40"
              : "bg-red-600 hover:bg-red-500 shadow-red-900/40"
          } text-white px-8 py-3 rounded-full font-bold shadow-lg transition-all active:scale-95 duration-200 mb-4`}
        >
          {scriptButtonText}
        </button>
        <button
          onClick={() => setView("home")}
          className="text-gray-500 hover:text-white transition-colors font-medium mt-2 flex items-center gap-1"
        >
          ← Home
        </button>
      </div>
    );
  }

  if (view === "unlock") {
    const completedCount = Object.keys(actionStatus)
      .map(Number)
      .filter((id) => actionStatus[id].status === "completed").length;

    return (
      <div className="relative min-h-screen flex flex-col items-center py-12 px-4 justify-center font-sans text-white overflow-hidden bg-black">
        {/* Background - simulating the blurred game background */}
        <div
          className={`absolute inset-0 z-0 transition-all duration-1000 ${config.unlockBgImage ? "bg-cover bg-center bg-no-repeat blur-[6px] scale-110 opacity-50" : "bg-gradient-to-br from-red-900/40 via-gray-900/60 to-black/80 blur-[80px] scale-150 transform-gpu opacity-80"}`}
          style={
            config.unlockBgImage
              ? { backgroundImage: `url(${config.unlockBgImage})` }
              : {}
          }
        ></div>

        {/* Safe Back Button */}
        <button
          onClick={() => setView("home")}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Hamburger Menu Button */}
        <button
          onClick={() => setIsMenuOpen(true)}
          className="absolute top-6 right-6 z-20 flex items-center gap-2 p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Content Box */}
        <div className="relative z-10 flex flex-col items-center w-full max-w-[400px]">
          {/* Verified Badge */}
          <div className="flex items-center gap-2 px-6 py-2.5 bg-black/50 rounded-full border border-yellow-600/30 backdrop-blur-md mb-8 shadow-lg">
            <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.9)]"></div>
            <span className="text-sm font-semibold text-gray-200">
              This account is verified
            </span>
          </div>

          {/* Thumbnail Placeholder */}
          <div className="w-[300px] h-[160px] bg-black rounded-2xl mb-6 overflow-hidden shadow-2xl relative border border-white/10">
            <img
              src={currentUnlockLogo}
              alt="Unlock Logo"
              className="object-cover w-full h-full"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Title */}
          <h1 className="text-[32px] md:text-4xl font-bold mb-8 tracking-tight drop-shadow-xl text-white">
            {config.unlockTitle}
          </h1>

          {/* Action Card */}
          <div
            className="w-full bg-[#111111] rounded-[1.5rem] p-6 shadow-2xl border border-white/5"
          >
            <p className="text-center text-gray-400 text-[15px] mb-6 font-medium">
              {config.unlockSubtitle}
            </p>

            {/* Actions */}
            <div className="flex flex-col gap-3.5 mb-8">
              {/* Action 1 */}
              <button
                onClick={() => {
                  const url = config.btn1Link || "https://www.image2url.com/r2/default/videos/1781693303342-7f1ac5b7-778a-4ffe-8c0c-5e095556378c.mp4";
                  if (actionStatus[1].status === "locked") {
                    setActionStatus((prev) => ({
                      ...prev,
                      1: { ...prev[1], status: "waiting", timeLeft: 15 },
                    }));
                  }
                  window.open(url, "_blank");
                }}
                className={`flex items-center justify-between w-full px-5 py-4 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] border ${
                  actionStatus[1].status === "completed"
                    ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : actionStatus[1].status === "waiting"
                      ? "bg-amber-600/20 border-amber-500/40 text-amber-400 hover:bg-amber-600/30 animate-pulse"
                      : "bg-[#FF0000] border-transparent hover:bg-red-600 text-white"
                }`}
              >
                <div className="flex items-center gap-4">
                  <Zap
                    className={`w-6 h-6 stroke-none ${actionStatus[1].status === "completed" ? "fill-emerald-400" : "fill-white"}`}
                  />
                  <span>{config.btn1Text}</span>
                </div>
                <div
                  className={`text-xs px-2.5 py-1 rounded-md font-mono border uppercase ${
                    actionStatus[1].status === "completed"
                      ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400 font-extrabold"
                      : actionStatus[1].status === "waiting"
                        ? "bg-amber-950/60 border-amber-500/30 text-amber-400 font-extrabold animate-pulse"
                        : "bg-black/40 border-white/10 text-white"
                  }`}
                >
                  {actionStatus[1].status === "locked" && "15s"}
                  {actionStatus[1].status === "waiting" &&
                    `${actionStatus[1].timeLeft}s`}
                  {actionStatus[1].status === "completed" && "✓ Done"}
                </div>
              </button>

              {/* Action 2 */}
              <button
                onClick={() => {
                  const url = config.btn2Link || "https://discord.gg/UhwQDBtGM";
                  if (actionStatus[2].status === "locked") {
                    setActionStatus((prev) => ({
                      ...prev,
                      2: { ...prev[2], status: "waiting", timeLeft: 15 },
                    }));
                  }
                  window.open(url, "_blank");
                }}
                className={`flex items-center justify-between w-full px-5 py-4 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] border ${
                  actionStatus[2].status === "completed"
                    ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : actionStatus[2].status === "waiting"
                      ? "bg-amber-600/20 border-amber-500/40 text-amber-400 hover:bg-amber-600/30 animate-pulse"
                      : "bg-[#5865F2] border-transparent hover:bg-[#4752C4] text-white"
                }`}
              >
                <div className="flex items-center gap-4">
                  <svg
                    viewBox="0 0 24 24"
                    className={`w-6 h-6 ${actionStatus[2].status === "completed" ? "fill-emerald-400" : "fill-white"}`}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
                  </svg>
                  <span>{config.btn2Text}</span>
                </div>
                <div
                  className={`text-xs px-2.5 py-1 rounded-md font-mono border uppercase ${
                    actionStatus[2].status === "completed"
                      ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400 font-extrabold"
                      : actionStatus[2].status === "waiting"
                        ? "bg-amber-950/60 border-amber-500/30 text-amber-400 font-extrabold animate-pulse"
                        : "bg-black/40 border-white/10 text-white"
                  }`}
                >
                  {actionStatus[2].status === "locked" && "15s"}
                  {actionStatus[2].status === "waiting" &&
                    `${actionStatus[2].timeLeft}s`}
                  {actionStatus[2].status === "completed" && "✓ Done"}
                </div>
              </button>

              {/* Action 3 */}
              <button
                onClick={() => {
                  const url =
                    config.btn3Link ||
                    "https://moonightscripts-248752078094.us-west2.run.app/";
                  if (actionStatus[3].status === "locked") {
                    setActionStatus((prev) => ({
                      ...prev,
                      3: { ...prev[3], status: "waiting", timeLeft: 15 },
                    }));
                  }
                  window.open(url, "_blank");
                }}
                className={`flex items-center justify-between w-full px-5 py-4 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] border ${
                  actionStatus[3].status === "completed"
                    ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : actionStatus[3].status === "waiting"
                      ? "bg-amber-600/20 border-amber-500/40 text-amber-400 hover:bg-amber-600/30 animate-pulse"
                      : "bg-[#1e1e1e] border-white/10 hover:bg-[#2a2a2a] text-white"
                }`}
              >
                <div className="flex items-center gap-4">
                  <Moon
                    className={`w-6 h-6 ${actionStatus[3].status === "completed" ? "fill-emerald-400 stroke-none text-emerald-400" : "fill-white stroke-white"}`}
                  />
                  <span>{config.btn3Text}</span>
                </div>
                <div
                  className={`text-xs px-2.5 py-1 rounded-md font-mono border uppercase ${
                    actionStatus[3].status === "completed"
                      ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400 font-extrabold"
                      : actionStatus[3].status === "waiting"
                        ? "bg-amber-950/60 border-amber-500/30 text-amber-400 font-extrabold animate-pulse"
                        : "bg-black/40 border-white/10 text-white"
                  }`}
                >
                  {actionStatus[3].status === "locked" && "15s"}
                  {actionStatus[3].status === "waiting" &&
                    `${actionStatus[3].timeLeft}s`}
                  {actionStatus[3].status === "completed" && "✓ Done"}
                </div>
              </button>
            </div>

            {/* Progress */}
            <div className="flex justify-between items-center text-sm font-semibold mb-3 px-1">
              <span className="text-gray-400">Unlock progress</span>
              <span
                className={
                  completedCount === 3
                    ? "text-emerald-400 font-extrabold"
                    : "text-gray-400"
                }
              >
                {completedCount}/3
              </span>
            </div>
            <div className="w-full bg-[#1A1A1A] rounded-full h-4 mb-6 border border-black shadow-inner overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  completedCount === 3
                    ? "bg-gradient-to-r from-emerald-500 to-green-400 shadow-[0_0_15px_rgba(16,185,129,0.7)]"
                    : "bg-gradient-to-r from-red-600 to-amber-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                }`}
                style={{
                  width: `${(completedCount / 3) * 100}%`,
                }}
              ></div>
            </div>

            {/* Unlock Button */}
            {completedCount === 3 ? (
              <button
                onClick={() => {
                  const newKey =
                    "NEXUS-KEY-" +
                    Math.random().toString(36).substring(2, 10).toUpperCase();
                  setGeneratedKey(newKey);
                  localStorage.setItem("key_expiration_time", (Date.now() + 24 * 60 * 60 * 1000).toString());
                  setShowKeyModal(true);
                }}
                className="flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-4 rounded-xl font-extrabold border border-emerald-500 transition-all shadow-[0_0_25px_rgba(16,185,129,0.4)] active:scale-95 duration-200"
              >
                <Zap className="w-5 h-5 fill-white stroke-none animate-bounce" />
                {config.unlockButtonText}
              </button>
            ) : (
              <button className="flex items-center justify-center gap-2 w-full bg-white/5 text-white/40 px-5 py-4 rounded-xl font-bold cursor-not-allowed border border-white/10 transition-colors">
                <Lock className="w-5 h-5 mb-0.5" />
                {config.unlockButtonText} (Complete all actions)
              </button>
            )}
          </div>
        </div>

        {/* Key Unlocked Modal */}
        {showKeyModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="relative w-full max-w-md bg-[#111111] border border-emerald-500/30 rounded-3xl p-6 shadow-[0_0_50px_rgba(16,185,129,0.2)] text-center animate-scale-up">
              {/* Pulsing decoration */}
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-emerald-500/20 rounded-full blur-xl animate-pulse"></div>
              
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <Check className="w-8 h-8" strokeWidth={3} />
              </div>

              <h3 className="text-2xl font-extrabold text-white mb-2">Key Unlocked!</h3>
              <p className="text-sm text-gray-400 mb-6">
                You have successfully completed all steps. Copy your security key below:
              </p>

              {/* 24h Real-time Countdown Timer */}
              <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-4 mb-5 flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-full blur-lg"></div>
                <span className="text-[11px] font-bold tracking-widest text-red-400 uppercase mb-1 flex items-center gap-1.5 font-mono">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                  Key Expiration Code
                </span>
                <span className="text-2xl md:text-3xl font-black font-mono tracking-widest text-[#FF4444] drop-shadow-[0_0_8px_rgba(239,68,68,0.3)] animate-pulse">
                  {format24h(timeLeft24h)}
                </span>
                <span className="text-[10px] text-gray-500 mt-1">
                  Your key will expire in 24 hours. After that, you must generate a new key.
                </span>
              </div>

              {/* Key display container */}
              <div className="relative bg-black/60 border border-white/5 rounded-2xl p-4 mb-6 flex items-center justify-between group overflow-hidden">
                <span className="font-mono text-emerald-400 font-extrabold tracking-wider select-all break-all text-left pr-2 text-sm md:text-base">
                  {generatedKey}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedKey);
                    setKeyCopied(true);
                    setTimeout(() => setKeyCopied(false), 2000);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold text-xs uppercase transition-all shrink-0 ${
                    keyCopied
                      ? "bg-emerald-600 text-white"
                      : "bg-white/10 hover:bg-white/20 text-gray-300"
                  }`}
                >
                  {keyCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setShowKeyModal(false);
                    setView("home");
                  }}
                  className="w-full bg-[#1e1e1e] hover:bg-[#2a2a2a] border border-white/10 text-white font-bold py-3.5 rounded-xl transition-all active:scale-[0.98]"
                >
                  Back to Home
                </button>
                <button
                  onClick={() => setShowKeyModal(false)}
                  className="w-full text-xs text-gray-500 hover:text-gray-400 transition-colors py-1"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen bg-black text-white font-sans selection:bg-red-500/30"
      style={
        config.homeBgImage
          ? {
              backgroundImage: `url(${config.homeBgImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundAttachment: "fixed",
            }
          : {}
      }
    >
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="nexus-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black overflow-hidden select-none"
          >
            {/* Dark background particles or glows */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.12)_0%,rgba(0,0,0,1)_80%)]" />
            
            <div className="relative flex flex-col items-center justify-center max-w-full px-6">
              {/* Backglow element behind text */}
              <div className="absolute w-[300px] h-[300px] bg-red-600/10 blur-[120px] rounded-full animate-pulse pointer-events-none" />

              {/* NEXUS metallic text */}
              <motion.div
                variants={{
                  hidden: { opacity: 1 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
                  },
                }}
                initial="hidden"
                animate="visible"
                className="relative flex items-center justify-center font-black italic text-6xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter"
                style={{ transform: "skewX(-6deg)" }}
              >
                {/* 1. N with Luffy Hat */}
                <span className="relative inline-block">
                  <motion.span
                    variants={{
                      hidden: { opacity: 0, y: 30, scale: 0.9 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 10, stiffness: 150 } },
                    }}
                    className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-white via-neutral-200 to-neutral-500 drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]"
                  >
                    N
                  </motion.span>

                  {/* Luffy's Straw Hat falling exactly on top-left of the letter 'N' tilted left */}
                  <motion.div
                    className="absolute pointer-events-none"
                    style={{
                      top: "-42%",
                      left: "-45%",
                      width: "128%",
                      zIndex: 50,
                      transformOrigin: "bottom center",
                    }}
                    initial={{ y: -800, x: -50, rotate: -60, scale: 1.4, opacity: 0 }}
                    animate={{
                      y: 0,
                      x: 0,
                      rotate: -15, // Tilted left as in the image
                      scale: 1,
                      opacity: 1,
                    }}
                    transition={{
                      delay: 1.2, // Falls right after "NEXUS" letters started typing
                      type: "spring",
                      stiffness: 95,
                      damping: 11, // Bouncy/springy touchdown
                      mass: 1.1,
                    }}
                  >
                    <svg
                      viewBox="0 0 320 200"
                      className="w-full h-auto drop-shadow-[0_15px_25px_rgba(220,38,38,0.4)]"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Straw Brim background */}
                      <path
                        d="M 20 145 C 20 125, 60 75, 130 65 C 190 55, 270 50, 295 70 C 310 80, 280 110, 200 135 C 130 155, 40 160, 20 145 Z"
                        fill="#faf9f6"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinejoin="round"
                      />

                      {/* Crown/Dome background */}
                      <path
                        d="M 75 90 C 70 45, 110 20, 155 20 C 200 20, 235 45, 240 80 L 241 93"
                        fill="#faf9f6"
                      />

                      {/* Crown Texture Hatch Lines */}
                      <path d="M 120 23 C 115 45, 115 70, 118 80" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
                      <path d="M 160 21 C 160 45, 160 70, 160 80" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
                      <path d="M 195 28 C 198 45, 195 70, 190 80" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />

                      <path d="M 98 40 L 104 48" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 103 38 L 109 46" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 205 45 L 200 55" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 210 47 L 205 57" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 148 10 C 150 12, 155 12, 158 10" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />

                      {/* Red Ribbon/Band */}
                      <path
                        d="M 74 95 C 72 87, 85 82, 110 79 C 145 74, 195 74, 230 79 C 238 80, 241 84, 241 89 L 243 102 C 243 102, 210 94, 155 94 C 100 94, 73 102, 73 102 Z"
                        fill="#e11d48"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinejoin="round"
                      />

                      {/* Crown Outline */}
                      <path
                        d="M 75 90 C 70 45, 110 20, 155 20 C 200 20, 235 45, 240 80"
                        stroke="#000000"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Brim texture elements */}
                      <path d="M 35 125 C 65 110, 130 102, 160 102" stroke="#000000" strokeWidth="2.5" opacity="0.4" strokeLinecap="round" />
                      <path d="M 215 90 C 245 92, 270 98, 285 105" stroke="#000000" strokeWidth="2.5" opacity="0.4" strokeLinecap="round" />

                      <path d="M 45 135 L 48 143" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 55 132 L 58 140" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 65 130 L 68 138" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />

                      <path d="M 245 105 L 260 90" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 255 110 L 270 95" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 265 115 L 280 100" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                      <path d="M 275 120 L 290 105" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </motion.div>
                </span>

                {/* Remaining letters of E - X - U - S */}
                {["E", "X", "U", "S"].map((letter, idx) => (
                  <motion.span
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, y: 30, scale: 0.9 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 10, stiffness: 150 } },
                    }}
                    className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-white via-neutral-200 to-neutral-500 drop-shadow-[0_5px_15px_rgba(0,0,0,0.8)]"
                  >
                    {letter}
                  </motion.span>
                ))}
              </motion.div>

              {/* Studios Banner (Matching "HUB" box exactly) */}
              <motion.div
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ delay: 1.8, duration: 0.6, ease: "easeOut" }}
                className="relative mt-4 w-full max-w-[280px] sm:max-w-[340px] md:max-w-[420px]"
                style={{ transformOrigin: "top" }}
              >
                {/* Skewed decorative container */}
                <div
                  className="bg-black/80 border-t border-b border-white/20 px-6 py-2 shadow-lg"
                  style={{
                    transform: "skewX(-15deg)",
                    boxShadow: "0 0 20px rgba(239,68,68,0.1)",
                  }}
                >
                  <div className="flex justify-between items-center tracking-[0.4em] text-[10px] sm:text-xs md:text-sm font-black text-white text-center uppercase" style={{ transform: "skewX(15deg)" }}>
                    <span>S</span>
                    <span>T</span>
                    <span>U</span>
                    <span>D</span>
                    <span>I</span>
                    <span>O</span>
                    <span>S</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Skip Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              whileHover={{ opacity: 1, scale: 1.05 }}
              onClick={() => setShowIntro(false)}
              className="absolute bottom-8 right-8 bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-400 hover:text-white px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-1 z-50 shadow-lg"
            >
              Saltar <ChevronRight className="w-3.5 h-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {loadingTarget && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center animate-fade-in">
          <div className="relative flex flex-col items-center">
            {/* Pulsing glow ring */}
            <div className="absolute -inset-4 rounded-full bg-red-600/20 blur-xl animate-pulse"></div>

            {/* Spinning gradient outer ring */}
            <div className="relative w-28 h-28 rounded-full border-4 border-red-500/10 border-t-red-600 animate-spin flex items-center justify-center">
              {/* Inner glowing logo placeholder */}
              <div className="w-20 h-20 rounded-none overflow-hidden border border-red-500/20 shadow-[0_0_30px_rgba(220,38,38,0.3)] bg-black/90 p-1 flex items-center justify-center">
                <img
                  src={currentLogo}
                  alt="Logo"
                  className="object-cover w-full h-full rounded-none"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="mt-10 text-center">
              <h3 className="text-xl font-extrabold tracking-widest text-white uppercase animate-pulse flex items-center gap-2 justify-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
                {loadingTarget === "script"
                  ? "Bypassing Nexus Hub..."
                  : "Loading Key System..."}
              </h3>
              <p className="text-sm text-gray-400 mt-2 font-mono">
                Connecting to high-speed secure servers
              </p>
            </div>
          </div>
        </div>
      )}

      {config.homeBgImage && (
        <div className="absolute inset-0 bg-black/60 z-0"></div>
      )}
      <div className="relative z-10">
        {/* Navigation */}
        <nav className="flex items-center justify-between px-6 py-4 md:px-12 bg-black/40 backdrop-blur-md">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView("home")}>
            {/* Top Left Logo Placeholder */}
            <div className="relative flex items-center justify-center w-8 h-8 md:w-10 md:h-10 overflow-hidden rounded-md bg-gradient-to-br from-red-600 to-red-900 shadow-inner">
               <span className="font-black italic text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-sm text-lg md:text-xl tracking-tighter pr-1" style={{ transform: 'skewX(-5deg)' }}>NX</span>
            </div>
            <span className="text-white font-bold text-lg hidden sm:block">Nexus Studios</span>
          </div>
          <div className="flex items-center gap-4 text-xs md:text-sm text-gray-400 font-semibold">
            <span className="hover:text-white cursor-pointer transition-colors hidden sm:block">Features</span>
            <span className="hover:text-white cursor-pointer transition-colors hidden sm:block">Solutions</span>
            <span className="hover:text-white cursor-pointer transition-colors hidden sm:block">Pricing</span>
            <span className="hover:text-white cursor-pointer transition-colors hidden sm:block" onClick={() => setShowUpdatesModal(true)}>Updates</span>
            {currentUser && (
              <button
                onClick={() => setIsMenuOpen(true)}
                className="relative z-20 flex items-center justify-center shrink-0 cursor-pointer ml-1"
              >
                {currentUser.avatar ? (
                  <img 
                    src={currentUser.avatar} 
                    alt={currentUser.username} 
                    className="w-7 h-7 rounded-full border border-red-500/30 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-red-600/10 border border-red-500/30 flex items-center justify-center text-red-500">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </button>
            )}
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-2 text-white hover:text-red-500 transition-colors relative z-20 group cursor-pointer"
            >
              <Menu className="w-6 h-6 transition-transform group-hover:scale-110" strokeWidth={2.5} />
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex flex-col items-center justify-center px-4 py-12 md:py-24">
          {/* The Card */}
          <div className="w-full max-w-4xl px-6 py-12 flex flex-col items-center text-center">
            
            {/* Stats Bar (Pills) */}
            <div className="flex flex-row items-center justify-center w-full mb-8 gap-x-4">
              {/* Rating Stat */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 backdrop-blur-md">
                <Star className="w-4 h-4 text-red-500 fill-red-500" />
                <span className="text-sm font-bold text-white">
                  {config.homeRating}
                </span>
              </div>

              {/* Updated Stat */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 backdrop-blur-md">
                <CheckCircle2 className="w-4 h-4 text-red-500" />
                <span className="text-sm text-white font-bold">
                  {config.homeReviews}
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-5xl font-black text-white md:text-[80px] leading-[1.1] tracking-tight max-w-3xl mt-6">
              The Best<br />
              <span className="text-red-600 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                Freemium<br />
                Script
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-lg font-medium text-gray-400 md:text-xl max-w-2xl leading-relaxed">
              {config.homeSubtitle}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col items-center gap-4 mt-12 w-full max-w-sm">
              <button
                onClick={() => document.getElementById('pricing-tiers')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-10 py-4 text-lg font-bold tracking-wide text-white transition-all bg-red-600 rounded-2xl hover:bg-red-500 hover:scale-105 active:scale-95 border border-red-500 w-full text-center shadow-[0_0_20px_rgba(220,38,38,0.4)]"
              >
                {config.homeButton2Title || "Get Nexus"}
              </button>
              <button
                onClick={() => document.getElementById('pricing-tiers')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-10 py-4 text-lg font-bold tracking-wide text-white transition-all bg-red-600 rounded-2xl hover:bg-red-500 hover:scale-105 active:scale-95 border border-red-500 w-full text-center shadow-[0_0_20px_rgba(220,38,38,0.4)]"
              >
                {config.homeButtonTitle || "Get Key Premium Ultimate"}
              </button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="w-full max-w-5xl mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
            {/* Feature 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col items-center text-center p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-red-500/50 transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-white/5 flex items-center justify-center mb-8">
                <Zap className="w-7 h-7 text-red-500" />
              </div>
              <h3 className="text-4xl font-black text-white mb-2">99.9%</h3>
              <h4 className="text-xl font-bold text-white mb-4">Uptime Guarantee</h4>
              <p className="text-sm text-gray-400">Our robust infrastructure ensures the script runs flawlessly 24/7 without interruptions.</p>
            </motion.div>
            {/* Feature 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col items-center text-center p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-red-500/50 transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-red-500/30 flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                <Trophy className="w-7 h-7 text-red-500" />
              </div>
              <h3 className="text-4xl font-black text-white mb-2">100+</h3>
              <h4 className="text-xl font-bold text-white mb-4">Premium Features</h4>
              <p className="text-sm text-gray-400">Unlock exclusive capabilities designed to give you the ultimate advantage.</p>
            </motion.div>
            {/* Feature 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col items-center text-center p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md hover:border-red-500/50 transition-colors"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-red-500/30 flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                <Shield className="w-7 h-7 text-red-500" />
              </div>
              <h3 className="text-4xl font-black text-white mb-2">Zero</h3>
              <h4 className="text-xl font-bold text-white mb-4">Ban Risk</h4>
              <p className="text-sm text-gray-400">Advanced anti-detection systems keep your account completely secure.</p>
            </motion.div>
          </div>

          {/* Animated Features Details */}
          <div className="w-full max-w-5xl mt-24 flex flex-col gap-12 px-4">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row items-center gap-8 justify-between"
            >
              <div className="w-full md:w-1/2 text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-red-500/30 flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                  <Terminal className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-4xl font-black text-white mb-4">Lightning Fast Execution</h3>
                <p className="text-gray-400 leading-relaxed text-lg">Engineered for speed, Nexus processes complex actions in milliseconds. Stay ahead of the competition with our highly optimized codebase that never lags.</p>
              </div>
              <div className="w-full md:w-1/2 h-64 bg-black/50 border border-white/10 rounded-2xl relative overflow-hidden flex items-center justify-center">
                 <div className="w-full h-px bg-white/5 absolute top-1/2 -translate-y-1/2"></div>
                 <div className="absolute w-2 h-2 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] animate-ping"></div>
                 <div className="absolute w-32 h-10 rounded-full bg-red-600/20 backdrop-blur-md border border-red-500/50 flex items-center justify-center">
                    <div className="w-16 h-2 bg-red-500 rounded-full"></div>
                 </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row-reverse items-center gap-8 justify-between mt-12"
            >
              <div className="w-full md:w-1/2 text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-red-500/30 flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                  <Target className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-4xl font-black text-white mb-4">Precision Auto-Farming</h3>
                <p className="text-gray-400 leading-relaxed text-lg">Set it and forget it. Our intelligent pathfinding and targeted logic ensure you gather resources with unparalleled accuracy and efficiency.</p>
              </div>
              <div className="w-full md:w-1/2 h-64 bg-black/50 border border-white/10 rounded-2xl relative overflow-hidden flex items-center justify-center">
                 <div className="w-full h-px bg-white/5 absolute top-1/3 -translate-y-1/2"></div>
                 <div className="w-full h-px bg-white/5 absolute top-2/3 -translate-y-1/2"></div>
                 <div className="absolute w-2 h-2 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] top-1/3 left-1/4 animate-ping" style={{animationDelay: '0.5s'}}></div>
                 <div className="absolute w-32 h-10 rounded-full bg-red-600/20 backdrop-blur-md border border-red-500/50 flex items-center justify-center mt-12">
                    <div className="w-16 h-2 bg-red-500 rounded-full"></div>
                 </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row items-center gap-8 justify-between mt-12"
            >
              <div className="w-full md:w-1/2 text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-red-500/30 flex items-center justify-center mb-8 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
                  <Cpu className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-4xl font-black text-white mb-4">Seamless Integration</h3>
                <p className="text-gray-400 leading-relaxed text-lg">Designed to blend perfectly into your workflow. Nexus supports all major executors with automatic updates and cloud-synced configurations.</p>
              </div>
              <div className="w-full md:w-1/2 h-64 bg-black/50 border border-white/10 rounded-2xl relative overflow-hidden flex items-center justify-center">
                 <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-900/20 via-black to-black opacity-50"></div>
                 <div className="absolute w-32 h-10 rounded-full bg-red-600/20 backdrop-blur-md border border-red-500/50 flex items-center justify-center">
                    <div className="w-16 h-2 bg-red-500 rounded-full"></div>
                 </div>
                 <div className="absolute w-2 h-2 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] animate-pulse right-12 top-12"></div>
                 <div className="absolute w-2 h-2 rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] animate-pulse left-12 bottom-12"></div>
              </div>
            </motion.div>
          </div>

          {/* Engineered for Dominance */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-5xl mt-32 flex flex-col items-center px-4"
          >
            <h2 className="text-4xl font-bold text-white mb-4 text-center">
              Engineered for <span className="text-red-500">Dominance</span>
            </h2>
            <p className="text-gray-400 text-lg text-center max-w-2xl mb-12">
              A comprehensive suite of tools built specifically to maximize your efficiency and gameplay.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              <div className="bg-[#111] border border-white/5 p-8 rounded-[24px] flex flex-col items-start text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] flex items-center justify-center mb-6">
                  <Code2 className="w-7 h-7 text-red-500" />
                </div>
                <h4 className="text-white font-bold text-[28px] tracking-tight mb-3">Clean Architecture</h4>
                <p className="text-gray-400 text-lg leading-relaxed">Built from the ground up with modular, un-obfuscated segments for transparency.</p>
              </div>
              <div className="bg-[#111] border border-white/5 p-8 rounded-[24px] flex flex-col items-start text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] flex items-center justify-center mb-6">
                  <Key className="w-7 h-7 text-red-500" />
                </div>
                <h4 className="text-white font-bold text-[28px] tracking-tight mb-3">Key System</h4>
                <p className="text-gray-400 text-lg leading-relaxed">Robust authentication protecting premium features.</p>
              </div>
              <div className="bg-[#111] border border-white/5 p-8 rounded-[24px] flex flex-col items-start text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] flex items-center justify-center mb-6">
                  <Users className="w-7 h-7 text-red-500" />
                </div>
                <h4 className="text-white font-bold text-[28px] tracking-tight mb-3">Active Community</h4>
                <p className="text-gray-400 text-lg leading-relaxed">Join thousands of users sharing configurations.</p>
              </div>
              <div className="bg-[#111] border border-white/5 p-8 rounded-[24px] flex flex-col items-start text-left">
                <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] flex items-center justify-center mb-6">
                  <Settings2 className="w-7 h-7 text-red-500" />
                </div>
                <h4 className="text-white font-bold text-[28px] tracking-tight mb-3">Customizable UI</h4>
                <p className="text-gray-400 text-lg leading-relaxed">Tweak every setting through our sleek graphical interface.</p>
              </div>
            </div>
          </motion.div>

          {/* Pricing Tier */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-5xl mt-32 flex flex-col items-center px-4"
            id="pricing-tiers"
          >
             <h2 className="text-4xl font-bold text-white mb-4">Choose Your Tier</h2>
             <p className="text-gray-400 text-lg text-center mb-12">Start for free, or upgrade to Premium for a seamless, ad-free experience.</p>
             
             <div className="flex flex-col lg:flex-row gap-8 w-full justify-center">
                {/* Free Tier */}
                <div className="w-full lg:w-1/3 bg-black/40 border border-white/10 rounded-3xl p-8 flex flex-col">
                  <h3 className="text-2xl font-bold text-white mb-2 text-left">Nexus Free</h3>
                  <p className="text-gray-400 mb-6 text-left">The essentials to get you started.</p>
                  <div className="text-5xl font-bold text-white mb-8 text-left">$0</div>
                  
                  <div className="flex flex-col gap-4 mb-10 flex-grow">
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-gray-300">Basic Auto-Farm</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-gray-300">Standard UI Access</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-gray-300">Community Support</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-gray-300">Ad-supported Key System</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setShowScriptModal(true)}
                    className="w-full py-4 rounded-xl border border-white/20 text-white font-bold hover:bg-white/10 transition-colors mt-auto"
                  >
                    Get Nexus
                  </button>
                </div>
                
                {/* Standard Tier */}
                <div className="w-full lg:w-1/3 bg-red-950/10 border border-red-500/30 rounded-3xl p-8 flex flex-col relative overflow-hidden">
                  <h3 className="text-2xl font-bold text-white mb-2 text-left">Key Standard</h3>
                  <p className="text-gray-400 mb-6 text-left">A great balance of features and value.</p>
                  <div className="flex items-end gap-1 mb-8 text-left">
                     <span className="text-5xl font-bold text-white">
                       {standardPaymentMethod === 'paypal' ? '$1.25' : '50 R$'}
                     </span>
                     <span className="text-gray-400 mb-1 text-lg">/10 days</span>
                  </div>
                  
                  <div className="mb-8 flex flex-col gap-2 text-left">
                    <label className="text-gray-400 text-xs font-bold uppercase tracking-wider">Payment Method</label>
                    <div className="relative">
                      <select 
                        value={standardPaymentMethod}
                        onChange={(e) => setStandardPaymentMethod(e.target.value)}
                        className="w-full bg-black/60 border border-red-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 appearance-none cursor-pointer"
                      >
                        <option value="robux">Robux</option>
                        <option value="paypal">PayPal</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-red-500">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 mb-10 flex-grow">
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">No Key System / Ads</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Advanced Pathfinding</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Priority Support</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (standardPaymentMethod === 'paypal') {
                        window.open('https://www.paypal.com/ncp/payment/TKFHLWD4HAJD2', '_blank');
                      } else {
                        window.open('https://www.roblox.com/es/game-pass/1764116425/Key-10-days-Vip', '_blank');
                      }
                    }}
                    className="w-full py-4 rounded-xl border border-red-500/50 text-white font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2 mt-auto"
                  >
                    Get Key Standard
                    {standardPaymentMethod === 'paypal' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-1">
                        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zM6.924 14.1l-.813 5.15a.355.355 0 0 0 .348.411h3.332l.745-4.72c.046-.289.296-.505.589-.505h.576c3.487 0 6.014-1.284 6.764-4.834.122-.576.19-1.118.2-1.616-.27 2.05-1.996 3.612-4.903 3.612H9.288c-.687 0-1.27.502-1.378 1.182L6.924 14.1z" />
                      </svg>
                    )}
                  </button>
                </div>
                
                {/* Premium Tier */}
                <div className="w-full lg:w-1/3 bg-red-950/20 border border-red-500/50 rounded-3xl p-8 flex flex-col relative overflow-hidden">
                  <div className="absolute top-4 right-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Recommended
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2 text-left">Key Premium Ultimate</h3>
                  <p className="text-gray-400 mb-6 text-left">Unleash the full potential of the script.</p>
                  <div className="flex items-end gap-1 mb-8 text-left">
                     <span className="text-5xl font-bold text-white">
                       {premiumPaymentMethod === 'paypal' ? '$2.00' : '100 R$'}
                     </span>
                     <span className="text-gray-400 mb-1 text-lg">/month</span>
                  </div>
                  
                  <div className="mb-8 flex flex-col gap-2 text-left">
                    <label className="text-gray-400 text-xs font-bold uppercase tracking-wider">Payment Method</label>
                    <div className="relative">
                      <select 
                        value={premiumPaymentMethod}
                        onChange={(e) => setPremiumPaymentMethod(e.target.value)}
                        className="w-full bg-black/60 border border-red-500/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/70 appearance-none cursor-pointer"
                      >
                        <option value="robux">Robux</option>
                        <option value="paypal">PayPal</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-red-500">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 mb-10 flex-grow">
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">No Key System / Ads</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Advanced Pathfinding</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Priority Support</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Early Access Updates</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <Check className="w-5 h-5 text-red-500" />
                       <span className="text-white font-semibold">Cloud Config Sync</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => {
                      if (premiumPaymentMethod === 'paypal') {
                        window.open('https://www.paypal.com/ncp/payment/A3BYQSM66V43A', '_blank');
                      } else {
                        setShowPurchaseModal(true);
                      }
                    }}
                    className="w-full py-4 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 transition-colors shadow-[0_0_20px_rgba(239,68,68,0.3)] flex items-center justify-center gap-2"
                  >
                    Get Key Premium Ultimate
                    {premiumPaymentMethod === 'paypal' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-1">
                        <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zM6.924 14.1l-.813 5.15a.355.355 0 0 0 .348.411h3.332l.745-4.72c.046-.289.296-.505.589-.505h.576c3.487 0 6.014-1.284 6.764-4.834.122-.576.19-1.118.2-1.616-.27 2.05-1.996 3.612-4.903 3.612H9.288c-.687 0-1.27.502-1.378 1.182L6.924 14.1z" />
                      </svg>
                    )}
                  </button>
                </div>
             </div>
          </motion.div>

          {/* What's New? */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-5xl mt-32 px-4 mb-20"
          >
            <div className="flex items-center justify-between mb-8">
               <div className="text-left">
                  <h2 className="text-3xl font-bold text-white mb-2">{config.whatsNewTitle || "What's New?"}</h2>
                  <p className="text-gray-400">We're constantly updating Nexus to keep it the best script available.</p>
               </div>
               <div className="hidden md:flex bg-red-950/50 border border-red-500/30 px-4 py-2 rounded-lg text-red-400 font-semibold text-sm">
                 Current Version 2.4.0
               </div>
            </div>
            
            <div className="flex flex-col gap-4">
              {config.whatsNewPoints.map((point: string, index: number) => {
                const parts = point.split(" - ");
                const header = parts[0] || "";
                const desc = parts[1] || "";
                const titleMatch = header.match(/(.*?)\s+(v\d+\.\d+\.\d+)/);
                const title = titleMatch ? titleMatch[1] : header;
                const version = titleMatch ? titleMatch[2] : "";
                
                // Hardcode dates matching the image
                const date = index === 0 ? "June 25, 2026" : index === 1 ? "June 18, 2026" : index === 2 ? "June 10, 2026" : "";
                // Handle arbitrary points gracefully if they exceed 3
                const Icon = index === 0 ? Zap : index === 1 ? Shield : Bug;

                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-20px" }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    key={index} 
                    className="bg-black/40 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                  >
                     <div className="flex items-start md:items-center gap-4 text-left">
                       <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                         <Icon className="w-5 h-5 text-gray-400" />
                       </div>
                       <div>
                         <div className="flex items-center gap-2 mb-1">
                           <h4 className="text-white font-bold text-lg">{title}</h4>
                           {version && <span className="bg-white/10 text-gray-300 text-[10px] px-2 py-0.5 rounded font-mono">{version}</span>}
                         </div>
                         <p className="text-gray-400 text-sm">{desc}</p>
                       </div>
                     </div>
                     <div className="text-gray-500 text-xs font-semibold whitespace-nowrap self-start md:self-center">
                       {date}
                     </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </main>
        
        {/* Footer */}
        <footer className="w-full border-t border-white/10 bg-black/50 py-8 mt-12 flex flex-col md:flex-row items-center justify-between px-6 md:px-12 text-gray-500 text-sm">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
             <div className="relative flex items-center justify-center w-6 h-6 overflow-hidden rounded bg-gradient-to-br from-red-600 to-red-900 shadow-inner">
               <span className="font-black italic text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-sm text-xs tracking-tighter pr-0.5" style={{ transform: 'skewX(-5deg)' }}>NX</span>
             </div>
             <span className="font-semibold text-gray-400">Nexus Studios</span>
          </div>
          <div className="flex items-center gap-6">
             <button onClick={() => setShowDiscordWarningModal(true)} className="hover:text-white transition-colors cursor-pointer bg-transparent border-none text-inherit text-base">Discord</button>
             <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
             <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </footer>
      </div>

      {/* CSS Animations and Custom Micro-Transitions */}
      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes scaleUp {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
        .animate-scale-up {
          animation: scaleUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Floating Success/Error Alerts Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3.5 rounded-2xl shadow-xl border backdrop-blur-md animate-scale-up duration-300 ${
          toast.type === "success"
            ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-400 shadow-emerald-950/20"
            : "bg-red-950/90 border-red-500/30 text-red-400 shadow-red-950/20"
        }`}>
          {toast.type === "success" ? <Check className="w-5 h-5 shrink-0" strokeWidth={3} /> : <Lock className="w-5 h-5 shrink-0" />}
          <span className="font-bold text-sm tracking-wide">{toast.message}</span>
        </div>
      )}

      {/* Sidebar Menu Drawer Backdrop Overlay */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs z-40 animate-fade-in cursor-pointer"
        ></div>
      )}

      {/* Side Drawer Panel (Hamburger menu drawer) */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-[#0c0c0c]/95 border-l border-white/10 z-50 shadow-2xl p-6 flex flex-col justify-between backdrop-blur-xl transform transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <span className="text-xl font-black tracking-widest text-[#FF4444] font-mono">
              NEXUS MENU
            </span>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Session Profile Card */}
          <div className="mt-8">
            {currentUser ? (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-xl"></div>
                
                <div className="flex items-center gap-3.5">
                  <div className="relative group shrink-0">
                    {currentUser.avatar ? (
                      <img 
                        src={currentUser.avatar} 
                        alt={currentUser.username} 
                        className="w-12 h-12 rounded-full border border-red-500/30 object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-red-600/10 border border-red-500/30 flex items-center justify-center text-red-500">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                    <button 
                      onClick={() => setIsAvatarModalOpen(true)}
                      className="absolute -bottom-1 -right-1 bg-red-600 hover:bg-red-500 text-white rounded-full p-1.5 border border-black/80 transition-transform hover:scale-110 cursor-pointer shadow-lg flex items-center justify-center"
                      title="Cambiar foto de perfil"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-gray-500 font-black block uppercase tracking-wider">
                      Logged In User
                    </span>
                    <span className="text-lg font-black text-white truncate block">
                      {currentUser.username}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold tracking-wide uppercase max-w-max">
                    👤 Official Member
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 bg-white/5 border border-white/5 rounded-2xl p-5">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gray-400 mx-auto mb-4">
                  <User className="w-6 h-6" />
                </div>
                <h4 className="text-white font-bold text-base mb-1">Acceso Nexus Hub</h4>
                <p className="text-xs text-gray-400 mb-6">
                  Inicia sesión con Discord para continuar
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={() => {
                      setIsAuthModalOpen(true);
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(88,101,242,0.3)] active:scale-95 cursor-pointer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 127.14 96.36">
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.3,46,96.19,53,91.08,65.69,84.69,65.69Z"/>
                    </svg>
                    Discord
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-white/10 pt-6">
          {currentUser && (
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-red-950/20 hover:text-red-400 border border-white/10 hover:border-red-500/20 text-gray-300 font-bold py-3 rounded-xl transition-all mb-6 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          )}
          <div className="text-center font-mono text-[10px] text-gray-500">
            <span className="block font-bold">NEXUS HUB v2.5.0</span>
            <span className="block mt-1">© 2026 All rights reserved.</span>
          </div>
        </div>
      </div>

      {/* Script Modal */}
      <AnimatePresence>
        {showScriptModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-2xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.8)] relative"
            >
              <button
                onClick={() => setShowScriptModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center justify-between mb-6 mt-1">
                <h2 className="text-xl font-bold text-white">Nexus Hub</h2>
                <button
                  onClick={() => {
                    if (isEditingScript) {
                      setIsEditingScript(false);
                    } else {
                      const pwd = window.prompt("Introduce la clave para editar el script:");
                      if (pwd === "aslandavid_2010") {
                        setIsEditingScript(true);
                      } else if (pwd !== null) {
                        alert("Clave incorrecta.");
                      }
                    }
                  }}
                  className="text-xs text-gray-400 hover:text-white transition-colors underline"
                >
                  {isEditingScript ? "Guardar" : "Editar"}
                </button>
              </div>
              <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 mb-6">
                {isEditingScript ? (
                  <textarea
                    value={config.scriptText}
                    onChange={(e) => {
                      const newText = e.target.value;
                      const newConfig = { ...config, scriptText: newText };
                      setConfig(newConfig);
                      localStorage.setItem("pageConfig", JSON.stringify(newConfig));
                      fetch("/api/config", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(newConfig)
                      }).catch(console.error);
                    }}
                    className="w-full h-32 bg-transparent text-[13px] text-gray-300 font-mono leading-relaxed outline-none resize-none"
                  />
                ) : (
                  <code className="text-[13px] text-gray-300 font-mono break-all leading-relaxed block whitespace-pre-wrap">
                    {config.scriptText}
                  </code>
                )}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(config.scriptText);
                  setScriptButtonText("¡Copiado!");
                  setTimeout(() => {
                    setScriptButtonText("Copiar código");
                  }, 3000);
                }}
                className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)] cursor-pointer active:scale-95"
              >
                <Copy className="w-5 h-5" />
                {scriptButtonText === "Copy Code" || scriptButtonText === "Get code" ? "Copiar código" : scriptButtonText}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Purchase Modal */}
      <AnimatePresence>
        {showPurchaseModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-2xl p-6 shadow-[0_0_40px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full border border-red-500/30 bg-red-950/20 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                </div>
                <h2 className="text-lg font-bold text-white">Important Notice</h2>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-8">
                Remember to take a screenshot when making the purchase and send the image to the Discord server!
              </p>
              <div className="flex items-center justify-end gap-3 w-full">
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="px-6 py-2.5 rounded-xl border border-white/10 text-white font-medium hover:bg-white/5 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowPurchaseModal(false);
                    window.open(config.premiumKeyLink || "https://www.roblox.com/es/game-pass/1098710619", "_blank");
                  }}
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)] text-sm"
                >
                  Proceed to Purchase
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Picture (Avatar) Modal */}
      <AnimatePresence>
        {isAvatarModalOpen && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-[#111111] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden"
            >
              {/* Background glowing effects */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-600/5 rounded-full blur-2xl"></div>

              {/* Close Button */}
              <button
                onClick={() => setIsAvatarModalOpen(false)}
                className="absolute top-5 right-5 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative">
                <h3 className="text-xl font-black text-white flex items-center gap-2 mb-1 uppercase tracking-wide">
                  <Camera className="w-5 h-5 text-red-500 animate-pulse" />
                  Personalizar Avatar
                </h3>
                <p className="text-xs text-gray-400 mb-6">
                  Elige un avatar gamer predeterminado, sube tu propio archivo, o ingresa un enlace.
                </p>

                {/* Grid of Preset Avatars */}
                <div className="mb-6">
                  <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider mb-3">
                    Avatares Recomendados
                  </span>
                  <div className="grid grid-cols-4 gap-3">
                    {PRESET_AVATARS.map((avatar, idx) => {
                      const isSelected = currentUser?.avatar === avatar.url;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleUpdateAvatar(avatar.url)}
                          className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer group hover:scale-105 ${
                            isSelected 
                              ? "border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] scale-102" 
                              : "border-white/5 hover:border-white/20"
                          }`}
                          title={avatar.name}
                        >
                          <img
                            src={avatar.url}
                            alt={avatar.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-1">
                            <span className="text-[9px] text-white font-black uppercase text-center truncate px-1">
                              {avatar.name}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Upload & Link Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/5 pt-6">
                  {/* File Upload Option */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider mb-1">
                        Subir Archivo
                      </span>
                      <p className="text-xs text-gray-400 leading-relaxed mb-4">
                        Selecciona una imagen en formato JPG, PNG o WebP (máx. 3MB).
                      </p>
                    </div>
                    
                    <input 
                      type="file"
                      ref={fileInputRef}
                      onChange={handleAvatarFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(220,38,38,0.2)] active:scale-95 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      SUBIR DESDE DISPOSITIVO
                    </button>
                  </div>

                  {/* Image Link Input */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider mb-1">
                        Enlace de Imagen (URL)
                      </span>
                      <p className="text-xs text-gray-400 leading-relaxed mb-3">
                        Pega un enlace directo de internet para tu foto.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://ejemplo.com/foto.jpg"
                        value={customAvatarUrl}
                        onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50"
                      />
                      <button
                        onClick={() => {
                          if (!customAvatarUrl.trim()) return;
                          if (!customAvatarUrl.startsWith("http://") && !customAvatarUrl.startsWith("https://")) {
                            showToast("El enlace debe comenzar con http:// o https://", "error");
                            return;
                          }
                          handleUpdateAvatar(customAvatarUrl.trim());
                          setCustomAvatarUrl("");
                        }}
                        className="bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/20 text-white font-bold text-xs px-3.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Active Info */}
                {currentUser?.avatar?.startsWith("data:") && (
                  <div className="mt-5 text-center">
                    <button
                      onClick={() => {
                        handleUpdateAvatar("");
                      }}
                      className="text-gray-500 hover:text-red-400 text-xs font-bold underline transition-colors"
                    >
                      Restablecer al avatar por defecto
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Auth Modal (Login overlay form) */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-md bg-[#111111] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl animate-scale-up">
            <button
              onClick={() => {
                setIsAuthModalOpen(false);
                setAuthError("");
                setAuthSuccessMsg("");
              }}
              className="absolute top-5 right-5 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <h3 className="text-2xl font-black text-white">
                Acceso Nexus Hub
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Inicia sesión con Discord para continuar
              </p>
            </div>

            {/* Validations Messages */}
            {authError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3.5 mb-5 flex items-center gap-2 text-red-400 text-xs font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccessMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 mb-5 flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>{authSuccessMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleDiscordLogin}
              className="flex items-center justify-center gap-3 w-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_15px_rgba(88,101,242,0.3)] active:scale-95 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 127.14 96.36">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.3,46,96.19,53,91.08,65.69,84.69,65.69Z"/>
              </svg>
              Discord
            </button>
          </div>
        </div>
      )}

      {/* Discord Warning Modal */}
      <AnimatePresence>
        {showDiscordWarningModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowDiscordWarningModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3 mb-4 mt-1">
                <div className="w-10 h-10 shrink-0 rounded-full border border-red-500/30 bg-red-950/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-white">Warning</h2>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                Are you sure you want to continue? This will take you to the official Discord server
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 w-full">
                <button
                  onClick={() => setShowDiscordWarningModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-white/10 text-white font-medium hover:bg-white/5 transition-colors text-sm text-center"
                >
                  Do not continue
                </button>
                <button
                  onClick={() => {
                    setShowDiscordWarningModal(false);
                    window.open("https://discord.gg/V63C4Zk38", "_blank");
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-xl transition-colors shadow-[0_0_15px_rgba(88,101,242,0.3)] text-sm text-center"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Updates Modal */}
      <AnimatePresence>
        {showUpdatesModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-2xl p-6 shadow-2xl relative flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-full bg-[#5865F2]/20 flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="#5865F2" viewBox="0 0 127.14 96.36">
                  <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.3,46,96.19,53,91.08,65.69,84.69,65.69Z"/>
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Updates</h2>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                All the latest updates on the official Discord server<br/><br/>
                Do you want to go to the Discord server?
              </p>
              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={() => {
                    setShowUpdatesModal(false);
                    window.open("https://discord.gg/V63C4Zk38", "_blank");
                  }}
                  className="w-full px-6 py-3 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold rounded-xl transition-colors shadow-[0_0_15px_rgba(88,101,242,0.3)] text-sm"
                >
                  Yes, take me there
                </button>
                <button
                  onClick={() => setShowUpdatesModal(false)}
                  className="w-full px-6 py-3 rounded-xl border border-white/10 text-white font-medium hover:bg-white/5 transition-colors text-sm"
                >
                  No, thanks!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

function ConfigControls() {
  return null;
}
