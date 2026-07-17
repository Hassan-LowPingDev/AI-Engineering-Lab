/* =====================================================================
   AI ENGINEERING LAB — main script
   Sections:
     1. Smooth-scroll navigation
     2. Hero console typewriter
     3. Spec sheet copy buttons
     4. Systems tab switching + stage tracker helper
     5. Application Generator simulation
     6. Deep Research simulation
     7. Code Generator simulation
     8. AI Job Assistant — real backend integration
   ===================================================================== */

(() => {
  "use strict";

  /* =========================================================
     1. Smooth-scroll navigation
     ========================================================= */

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-scroll]");
    if (!trigger) return;
    const target = document.getElementById(trigger.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* =========================================================
     2. Hero console typewriter
     ========================================================= */

  function typewriter(el, lines, { typeSpeed = 32, holdMs = 1400, deleteSpeed = 14 } = {}) {
    let lineIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const current = lines[lineIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, holdMs);
          return;
        }
        setTimeout(tick, typeSpeed);
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          lineIndex = (lineIndex + 1) % lines.length;
          setTimeout(tick, 300);
          return;
        }
        setTimeout(tick, deleteSpeed);
      }
    }
    tick();
  }

  const heroTyped = document.getElementById("heroTyped");
  if (heroTyped) {
    typewriter(heroTyped, [
      "initializing agent graph...",
      "loading tools: search, retriever, generator...",
      "state: planning -> acting -> reviewing",
      "ready. describe what you want built.",
    ]);
  }

  /* =========================================================
     3. Spec sheet copy buttons
     ========================================================= */

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        const icon = btn.querySelector("i");
        btn.classList.add("is-copied");
        if (icon) icon.className = "bi bi-check2";
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (icon) icon.className = "bi bi-clipboard";
        }, 1600);
      } catch {
        /* clipboard unavailable — fail silently */
      }
    });
  });

  /* =========================================================
     4. Systems tab switching + stage tracker helper
     ========================================================= */

  const sysTabs = Array.from(document.querySelectorAll(".sys-tab"));
  const sysPanels = {
    "app-gen": document.getElementById("panel-app-gen"),
    "job-assistant": document.getElementById("panel-job-assistant"),
    "deep-research": document.getElementById("panel-deep-research"),
    "code-gen": document.getElementById("panel-code-gen"),
  };

  function activateSystem(name) {
    sysTabs.forEach((tab) => {
      const isActive = tab.dataset.system === name;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
    Object.entries(sysPanels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle("is-active", key === name);
    });
  }

  sysTabs.forEach((tab) => {
    tab.addEventListener("click", () => activateSystem(tab.dataset.system));
  });

  function setTabState(system, state) {
    const el = document.querySelector(`.sys-tab__state[data-state-for="${system}"]`);
    if (!el) return;
    el.textContent = state;
    el.classList.toggle("is-running", state === "running");
    el.classList.toggle("is-done", state === "done");
  }

  // Advances a tracker's nodes one at a time. `onEachNode` fires when a node
  // becomes active, useful for revealing partial output as the stage runs.
  function runTracker(trackerSelector, stepMs, onEachNode) {
    return new Promise((resolve) => {
      const tracker = document.querySelector(trackerSelector);
      if (!tracker) { resolve(); return; }
      const nodes = Array.from(tracker.querySelectorAll(".tracker__node"));
      nodes.forEach((n) => n.classList.remove("is-active", "is-done"));

      let i = 0;
      function step() {
        if (i > 0) nodes[i - 1].classList.remove("is-active");
        if (i > 0) nodes[i - 1].classList.add("is-done");
        if (i >= nodes.length) { resolve(); return; }
        nodes[i].classList.add("is-active");
        if (onEachNode) onEachNode(i, nodes[i]);
        i++;
        setTimeout(step, stepMs);
      }
      step();
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function wireCopyCodeButtons(container) {
    container.querySelectorAll(".code-block__copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.closest(".code-block").querySelector("code").textContent;
        try {
          await navigator.clipboard.writeText(code);
          const original = btn.innerHTML;
          btn.innerHTML = '<i class="bi bi-check2"></i> Copied';
          setTimeout(() => { btn.innerHTML = original; }, 1500);
        } catch { /* ignore */ }
      });
    });
  }

  /* =========================================================
     5. Application Generator simulation
     ========================================================= */

  const agRunBtn = document.getElementById("agRunBtn");
  const agIdea = document.getElementById("agIdea");
  const agOutput = document.getElementById("agOutput");

  function planFromIdea(idea) {
    const isStreamlit = /streamlit|dashboard|chart|visuali/i.test(idea);
    const framework = isStreamlit ? "streamlit" : "python";
    const tasks = [
      { unit_name: "data_model", task: `Define the data structures needed to represent: ${idea}` },
      { unit_name: "core_logic", task: "Implement the core business logic and state handling." },
      { unit_name: "ui_layer", task: framework === "streamlit"
          ? "Build the Streamlit layout: inputs, charts and page sections."
          : "Build the CLI / interactive entry point for the program." },
      { unit_name: "persistence", task: "Add lightweight local persistence for user data between runs." },
    ];
    return { framework, tasks };
  }

  function codeForPlan(idea, framework, tasks) {
    const title = idea.trim().replace(/\.$/, "");
    if (framework === "streamlit") {
      return `"""
${title}
Generated by the Application Generator agent.
Units: ${tasks.map((t) => t.unit_name).join(", ")}
"""
import streamlit as st
from datetime import date
import json
import os

DATA_FILE = "app_data.json"


def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE) as f:
            return json.load(f)
    return {}


def save_data(data):
    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)


def main():
    st.set_page_config(page_title="${title}", layout="centered")
    st.title("${title}")

    data = load_data()
    today = str(date.today())

    st.subheader("Log today's entry")
    value = st.number_input("Amount", min_value=0, step=1)
    if st.button("Save entry"):
        data[today] = data.get(today, 0) + value
        save_data(data)
        st.success(f"Saved entry for {today}.")

    st.subheader("This week")
    if data:
        st.bar_chart(data)
    else:
        st.info("No entries yet — add one above.")


if __name__ == "__main__":
    main()
`;
    }
    return `"""
${title}
Generated by the Application Generator agent.
Units: ${tasks.map((t) => t.unit_name).join(", ")}
"""


class AppState:
    def __init__(self):
        self.entries = []

    def add_entry(self, value):
        self.entries.append(value)

    def summary(self):
        if not self.entries:
            return "No entries yet."
        return f"{len(self.entries)} entries, total = {sum(self.entries)}"


def run():
    state = AppState()
    print("${title}")
    print("Type a number to log an entry, or press Enter to see the summary.")
    while True:
        try:
            raw = input("> ")
        except EOFError:
            break
        if not raw:
            print(state.summary())
            continue
        try:
            state.add_entry(float(raw))
        except ValueError:
            print("Please enter a number.")


if __name__ == "__main__":
    run()
`;
  }

  async function runApplicationGenerator() {
    const idea = agIdea.value.trim();
    if (!idea) return;
    agRunBtn.disabled = true;
    setTabState("app-gen", "running");

    const { framework, tasks } = planFromIdea(idea);

    agOutput.innerHTML = `
      <div class="out-block">
        <p class="out-block__label">Application structure</p>
        <p class="report-text">Framework: <strong>${framework}</strong> — single-file application composed of ${tasks.length} planned units, compiled in execution order.</p>
      </div>
      <div class="out-block">
        <p class="out-block__label">Planned tasks</p>
        <div class="task-list" id="agTasks"></div>
      </div>
    `;
    const taskList = document.getElementById("agTasks");

    await runTracker('[data-tracker="app-gen"]', 620, (i) => {
      if (i >= 1 && i - 1 < tasks.length) {
        const t = tasks[i - 1];
        const item = document.createElement("div");
        item.className = "task-item";
        item.innerHTML = `<span class="task-item__name">${escapeHtml(t.unit_name)}</span><span class="task-item__desc">${escapeHtml(t.task)}</span>`;
        taskList.appendChild(item);
      }
    });

    const code = codeForPlan(idea, framework, tasks);
    agOutput.insertAdjacentHTML("beforeend", `
      <div class="out-block">
        <div class="review-strip"><i class="bi bi-check-circle"></i> Reviewer approved — syntax valid, matches original request.</div>
      </div>
      <div class="out-block">
        <p class="out-block__label">Compiled application</p>
        <div class="code-block">
          <div class="code-block__bar">
            <span class="code-block__lang">${framework === "streamlit" ? "python · streamlit" : "python"}</span>
            <button type="button" class="code-block__copy"><i class="bi bi-clipboard"></i> Copy</button>
          </div>
          <pre><code>${escapeHtml(code)}</code></pre>
        </div>
      </div>
    `);
    wireCopyCodeButtons(agOutput);

    setTabState("app-gen", "done");
    agRunBtn.disabled = false;
  }

  if (agRunBtn) agRunBtn.addEventListener("click", runApplicationGenerator);

  /* =========================================================
     6. Deep Research simulation
     ========================================================= */

  const drRunBtn = document.getElementById("drRunBtn");
  const drQuery = document.getElementById("drQuery");
  const drOutput = document.getElementById("drOutput");

  const SIM_DOMAINS = ["arxiv.org", "techcrunch.com", "infoq.com", "acm.org", "stackoverflow.blog"];

  function queriesFromQuestion(q) {
    const base = q.trim().replace(/\?$/, "");
    return [
      base,
      `${base} case studies 2026`,
      `${base} risks and limitations`,
      `${base} adoption statistics`,
    ];
  }

  async function runDeepResearch() {
    const question = drQuery.value.trim();
    if (!question) return;
    drRunBtn.disabled = true;
    setTabState("deep-research", "running");

    const queries = queriesFromQuestion(question);
    drOutput.innerHTML = `
      <div class="out-block">
        <p class="out-block__label">Classification</p>
        <p class="report-text">Classified as <strong>research</strong> — routed to the planner instead of a direct answer.</p>
      </div>
      <div class="out-block">
        <p class="out-block__label">Search queries</p>
        <div class="task-list" id="drQueries"></div>
      </div>
    `;
    const queryList = document.getElementById("drQueries");

    await runTracker('[data-tracker="deep-research"]', 600, (i) => {
      if (i === 2) {
        queries.forEach((q, idx) => {
          const item = document.createElement("div");
          item.className = "task-item";
          item.innerHTML = `<span class="task-item__name">q${idx + 1}</span><span class="task-item__desc">${escapeHtml(q)}</span>`;
          queryList.appendChild(item);
        });
      }
      if (i === 3) {
        const sourceHtml = queries.map((q, idx) => `
          <div class="source-item">
            <span class="source-item__index">[${idx + 1}]</span>
            <span class="source-item__title">${escapeHtml(q)} — findings summary</span>
            <span class="source-item__domain">${SIM_DOMAINS[idx % SIM_DOMAINS.length]}</span>
          </div>
        `).join("");
        drOutput.insertAdjacentHTML("beforeend", `
          <div class="out-block">
            <p class="out-block__label">Sources (simulated)</p>
            <div class="source-list">${sourceHtml}</div>
          </div>
        `);
      }
    });

    drOutput.insertAdjacentHTML("beforeend", `
      <div class="out-block">
        <p class="out-block__label">Synthesized report</p>
        <p class="report-text">
          Across the sources gathered, <strong>${escapeHtml(question.replace(/\?$/, ""))}</strong> shows a consistent pattern:
          early adopters report faster iteration but flag the need for stronger review and testing loops before
          production use. The strongest signal is that agentic systems perform best when paired with structured
          output and a self-review step, rather than a single unchecked generation pass.
        </p>
        <p class="panel-note" style="margin-top:10px;">Simulated for demonstration — the live agent in <code>DEEP_RESEARCH.py</code> runs real Tavily searches and an LLM synthesis step.</p>
      </div>
    `);

    setTabState("deep-research", "done");
    drRunBtn.disabled = false;
  }

  if (drRunBtn) drRunBtn.addEventListener("click", runDeepResearch);

  /* =========================================================
     7. Code Generator simulation
     ========================================================= */

  const cgRunBtn = document.getElementById("cgRunBtn");
  const cgQuery = document.getElementById("cgQuery");
  const cgOutput = document.getElementById("cgOutput");

  function codeForRequest(request) {
    const lower = request.toLowerCase();
    if (lower.includes("fastapi")) {
      return {
        lang: "python · fastapi",
        code: `from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel

app = FastAPI()


class LoginRequest(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


FAKE_USER_DB = {"demo": "demo-password"}


def authenticate(username: str, password: str) -> bool:
    return FAKE_USER_DB.get(username) == password


@app.post("/auth/login", response_model=Token)
def login(payload: LoginRequest):
    if not authenticate(payload.username, payload.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return Token(access_token=f"token-for-{payload.username}")
`,
      };
    }
    if (lower.includes("flask")) {
      return {
        lang: "python · flask",
        code: `from flask import Flask, request, jsonify

app = Flask(__name__)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/items", methods=["POST"])
def create_item():
    payload = request.get_json(force=True) or {}
    name = payload.get("name")
    if not name:
        return jsonify({"error": "name is required"}), 400
    return jsonify({"id": 1, "name": name}), 201


if __name__ == "__main__":
    app.run(debug=True)
`,
      };
    }
    return {
      lang: "python",
      code: `"""
Generated for: ${request.trim()}
"""


def main():
    print("Requirement analysed. Implement the logic for:")
    print("  ${request.trim().replace(/"/g, "'")}")


if __name__ == "__main__":
    main()
`,
    };
  }

  async function runCodeGenerator() {
    const request = cgQuery.value.trim();
    if (!request) return;
    cgRunBtn.disabled = true;
    setTabState("code-gen", "running");

    cgOutput.innerHTML = `
      <div class="out-block">
        <p class="out-block__label">Requirement analysis</p>
        <p class="report-text">Task: <strong>${escapeHtml(request)}</strong>. Generating a single runnable file.</p>
      </div>
    `;

    const { lang, code } = codeForRequest(request);

    await runTracker('[data-tracker="code-gen"]', 650);

    cgOutput.insertAdjacentHTML("beforeend", `
      <div class="out-block">
        <div class="review-strip"><i class="bi bi-check-circle"></i> Compiled without errors — reviewer approved on first pass.</div>
      </div>
      <div class="out-block">
        <p class="out-block__label">Generated code</p>
        <div class="code-block">
          <div class="code-block__bar">
            <span class="code-block__lang">${lang}</span>
            <button type="button" class="code-block__copy"><i class="bi bi-clipboard"></i> Copy</button>
          </div>
          <pre><code>${escapeHtml(code)}</code></pre>
        </div>
      </div>
    `);
    wireCopyCodeButtons(cgOutput);

    setTabState("code-gen", "done");
    cgRunBtn.disabled = false;
  }

  if (cgRunBtn) cgRunBtn.addEventListener("click", runCodeGenerator);

  /* =========================================================
     8. AI Job Assistant — real backend integration
     Endpoints match urls.py exactly.
     ========================================================= */

  const ENDPOINTS = {
    upload: "/ai-job-assistant/upload",
    jobs: "/ai-job-assistant/get-jobs",
    resume: "/ai-job-assistant/optimize-resume",
    chat: "/ai-job-assistant/chat",
  };

  let profileData = null;
  let jobsData = null;
  let resumeBlobUrl = null;
  let selectedFile = null;
  const chatMessages = [];

  const jaScreens = {
    upload: document.getElementById("screen-upload"),
    profile: document.getElementById("screen-profile"),
    jobs: document.getElementById("screen-jobs"),
    resume: document.getElementById("screen-resume"),
    chat: document.getElementById("screen-chat"),
  };
  const jaNavLinks = Array.from(document.querySelectorAll(".ja-link"));
  const jaTrackerMap = { upload: 0, profile: 1, jobs: 2, resume: 3, chat: 4 };

  const profileEmpty = document.getElementById("profileEmpty");
  const profileContent = document.getElementById("profileContent");
  const jobsEmptyNoProfile = document.getElementById("jobsEmptyNoProfile");
  const jobsEmptyNoJobs = document.getElementById("jobsEmptyNoJobs");
  const jobsContent = document.getElementById("jobsContent");
  const resumeEmptyNoProfile = document.getElementById("resumeEmptyNoProfile");
  const resumeEmptyNoResume = document.getElementById("resumeEmptyNoResume");
  const resumeContent = document.getElementById("resumeContent");
  const chatEmptyNoProfile = document.getElementById("chatEmptyNoProfile");
  const chatContent = document.getElementById("chatContent");

  const loadingOverlay = document.getElementById("loadingOverlay");
  const loadingText = document.getElementById("loadingText");
  const toastStack = document.getElementById("toastStack");

  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fileInput");
  const browseBtn = document.getElementById("browseBtn");
  const fileNameEl = document.getElementById("fileName");
  const chatInput = document.getElementById("chatInput");
  const analyzeBtn = document.getElementById("analyzeBtn");

  const findJobsBtn = document.getElementById("findJobsBtn");
  const findJobsCta = document.getElementById("findJobsCta");
  const optimizeResumeBtn = document.getElementById("optimizeResumeBtn");
  const optimizeResumeBtnJobs = document.getElementById("optimizeResumeBtnJobs");
  const optimizeResumeCta = document.getElementById("optimizeResumeCta");
  const downloadAgainBtn = document.getElementById("downloadAgainBtn");
  const resumePreviewWrap = document.getElementById("resumePreviewWrap");
  const resumePreviewFrame = document.getElementById("resumePreviewFrame");

  const primaryJobsEl = document.getElementById("primaryJobs");
  const secondaryJobsEl = document.getElementById("secondaryJobs");
  const secondaryJobsWrap = document.getElementById("secondaryJobsWrap");

  const chatLog = document.getElementById("chatLog");
  const chatEmpty = document.getElementById("chatEmpty");
  const chatForm = document.getElementById("chatForm");
  const chatMessageInput = document.getElementById("chatMessageInput");
  const chatSendBtn = document.getElementById("chatSendBtn");

  const jaActionButtons = [
    analyzeBtn, browseBtn, findJobsBtn, findJobsCta,
    optimizeResumeBtn, optimizeResumeBtnJobs, optimizeResumeCta, downloadAgainBtn,
  ];

  // Only wire this whole module up if the AI Job Assistant markup is present.
  if (jaScreens.upload) {

    function setJaTracker(screenName) {
      const tracker = document.querySelector('[data-tracker="job-assistant"]');
      if (!tracker) return;
      const targetIndex = jaTrackerMap[screenName];
      tracker.querySelectorAll(".tracker__node").forEach((node) => {
        const idx = Number(node.dataset.node);
        node.classList.toggle("is-done", idx < targetIndex);
        node.classList.toggle("is-active", idx === targetIndex);
      });
    }

    function setActiveJaScreen(name) {
      Object.entries(jaScreens).forEach(([key, el]) => {
        const isActive = key === name;
        el.hidden = !isActive;
        el.classList.toggle("ja-screen--active", isActive);
      });
      jaNavLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === name));
      setJaTracker(name);
      setTabState("job-assistant", profileData ? "done" : "idle");
    }

    function showJaUpload() { setActiveJaScreen("upload"); }
    function showJaProfile() {
      setActiveJaScreen("profile");
      profileEmpty.hidden = !!profileData;
      profileContent.hidden = !profileData;
    }
    function showJaJobs() {
      setActiveJaScreen("jobs");
      jobsEmptyNoProfile.hidden = !!profileData;
      jobsEmptyNoJobs.hidden = !profileData || !!jobsData;
      jobsContent.hidden = !jobsData;
    }
    function showJaResume() {
      setActiveJaScreen("resume");
      resumeEmptyNoProfile.hidden = !!profileData;
      resumeEmptyNoResume.hidden = !profileData || !!resumeBlobUrl;
      resumeContent.hidden = !resumeBlobUrl;
    }
    function showJaChat() {
      setActiveJaScreen("chat");
      chatEmptyNoProfile.hidden = !!profileData;
      chatContent.hidden = !profileData;
      if (profileData) chatMessageInput.focus();
    }

    const JA_ROUTES = { upload: showJaUpload, profile: showJaProfile, jobs: showJaJobs, resume: showJaResume, chat: showJaChat };

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-nav]");
      if (trigger && !trigger.disabled && JA_ROUTES[trigger.dataset.nav]) JA_ROUTES[trigger.dataset.nav]();
    });

    function showJaLoader(text) {
      loadingText.textContent = text;
      loadingOverlay.hidden = false;
      jaActionButtons.forEach((btn) => btn && (btn.disabled = true));
    }
    function hideJaLoader() {
      loadingOverlay.hidden = true;
      jaActionButtons.forEach((btn) => btn && (btn.disabled = false));
    }
    function showToast(message, type = "default") {
      const toast = document.createElement("div");
      toast.className = `toast${type !== "default" ? ` toast--${type}` : ""}`;
      toast.textContent = message;
      toastStack.appendChild(toast);
      setTimeout(() => {
        toast.classList.add("is-leaving");
        toast.addEventListener("animationend", () => toast.remove(), { once: true });
      }, 3600);
    }

    function getCookie(name) {
      const match = document.cookie.match(new RegExp(`(^|;\\s*)${name}=([^;]*)`));
      return match ? decodeURIComponent(match[2]) : null;
    }

    async function fetchWithTimeout(url, options = {}, timeoutMs = 240000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetch(url, { ...options, signal: controller.signal });
      } catch (err) {
        if (err.name === "AbortError") {
          throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s.`);
        }
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }

    function renderTags(container, items, variant) {
      container.innerHTML = "";
      container.className = `tag-row${variant ? ` ${variant}` : ""}`;
      if (!items || items.length === 0) {
        container.innerHTML = `<span class="empty-note">Not specified</span>`;
        return;
      }
      items.forEach((item) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = item;
        container.appendChild(tag);
      });
    }

    function hostnameFromUrl(url) {
      try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
    }

    function renderMarkdown(text) {
      try {
        const raw = window.marked.parse(text || "", { breaks: true });
        return window.DOMPurify.sanitize(raw);
      } catch {
        return escapeHtml(text).replace(/\n/g, "<br>");
      }
    }

    /* ---------- dropzone ---------- */

    browseBtn.addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
    });
    fileInput.addEventListener("change", () => { if (fileInput.files[0]) setSelectedFile(fileInput.files[0]); });
    ["dragenter", "dragover"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add("is-dragover"); });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove("is-dragover"); });
    });
    dropzone.addEventListener("drop", (e) => { const file = e.dataTransfer.files[0]; if (file) setSelectedFile(file); });

    function setSelectedFile(file) {
      const ext = file.name.split(".").pop().toLowerCase();
      if (!["pdf", "docx", "txt"].includes(ext)) {
        showToast("Please choose a PDF, DOCX or TXT file.", "error");
        return;
      }
      selectedFile = file;
      fileNameEl.hidden = false;
      fileNameEl.querySelector("span").textContent = file.name;
    }

    /* ---------- 1. Upload + analyze profile ---------- */

    async function uploadProfile() {
      const chatText = chatInput.value.trim();
      if (!selectedFile && !chatText) {
        showToast("Upload a file or describe yourself first.", "error");
        return;
      }
      const formData = new FormData();
      if (selectedFile) formData.append("document", selectedFile);
      if (chatText) formData.append("user_intro", chatText);

      showJaLoader("Analyzing your profile…");
      try {
        const response = await fetchWithTimeout(ENDPOINTS.upload, {
          method: "POST",
          headers: { "X-CSRFToken": getCookie("csrftoken") || "" },
          body: formData,
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || `Upload failed with status ${response.status}`);
        }
        profileData = await response.json();
        jobsData = null;
        resumeBlobUrl = null;
        renderProfile(profileData);
        hideJaLoader();
        showJaProfile();
        showToast("Profile analyzed successfully.", "success");
      } catch (err) {
        console.error(err);
        hideJaLoader();
        showToast(err.message || "Unable to analyze profile.", "error");
      }
    }

    /* ---------- 2. Render profile screen ---------- */

    function renderProfile(data) {
      document.getElementById("pName").textContent = data.name || "Unnamed candidate";
      document.getElementById("pRole").textContent = data.primary_role || "Role not specified";
      document.getElementById("pEducation").textContent = data.education || "Not specified";

      const exp = data.experience;
      document.getElementById("pExperience").textContent =
        exp && exp > 0 ? `${exp} yr${exp === 1 ? "" : "s"} exp.` : "New to the field";

      document.getElementById("pSummary").textContent = data.summary || "No summary available yet.";

      renderTags(document.getElementById("pSecondaryRoles"), data.secondary_roles, "tag-row--outline");
      renderTags(document.getElementById("pSkills"), data.skills);
      renderTags(document.getElementById("pLocations"), data.preferred_locations, "tag-row--outline");
      renderTags(document.getElementById("pWorkType"), data.work_type, "tag-row--outline");
      renderTags(document.getElementById("pKeywords"), data.keywords, "tag-row--mono");

      const projectsEl = document.getElementById("pProjects");
      projectsEl.innerHTML = "";
      if (data.projects && data.projects.length) {
        data.projects.forEach((proj) => {
          const item = document.createElement("div");
          item.className = "project-item";
          if (typeof proj === "string") {
            item.innerHTML = `<p>${escapeHtml(proj)}</p>`;
          } else {
            item.innerHTML = `<h4>${escapeHtml(proj.title)}</h4><p>${escapeHtml(proj.description)}</p>`;
          }
          projectsEl.appendChild(item);
        });
      } else {
        projectsEl.innerHTML = `<span class="empty-note">No projects listed</span>`;
      }

      const achievementsEl = document.getElementById("pAchievements");
      achievementsEl.innerHTML = "";
      if (data.achievements && data.achievements.length) {
        data.achievements.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          achievementsEl.appendChild(li);
        });
      } else {
        achievementsEl.innerHTML = `<span class="empty-note">No achievements listed</span>`;
      }
    }

    /* ---------- 3. Find matching jobs ---------- */

    async function findJobs() {
      if (!profileData) return;
      showJaLoader("Searching matching jobs…");
      try {
        const response = await fetchWithTimeout(ENDPOINTS.jobs, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-CSRFToken": getCookie("csrftoken") || "" },
          body: JSON.stringify({ profile_structured_data: profileData }),
        });
        if (!response.ok) throw new Error(`Jobs search failed with status ${response.status}`);
        jobsData = await response.json();
        renderJobs(jobsData);
        hideJaLoader();
        showJaJobs();
        showToast("Jobs found.", "success");
      } catch (err) {
        console.error(err);
        hideJaLoader();
        showToast(err.message || "Unable to fetch jobs.", "error");
      }
    }

    function jobCardsFrom(searchResult) {
      if (!searchResult) return [];
      const results = Array.isArray(searchResult) ? searchResult : searchResult.results;
      return results || [];
    }

    function buildJobCard(job) {
      const card = document.createElement("article");
      card.className = "ja-card job-card";
      const source = hostnameFromUrl(job.url);
      card.innerHTML = `
        <h3 class="job-card__title">${escapeHtml(job.title || "Job opening")}</h3>
        ${job.company ? `<p class="job-card__meta">${escapeHtml(job.company)}</p>` : ""}
        ${job.location ? `<p class="job-card__meta">${escapeHtml(job.location)}</p>` : ""}
        <p class="job-card__summary">${escapeHtml((job.content || "").slice(0, 160))}${(job.content || "").length > 160 ? "…" : ""}</p>
        ${source ? `<p class="job-card__source">${escapeHtml(source)}</p>` : ""}
        <a class="btn btn--ghost job-card__link" href="${encodeURI(job.url || "#")}" target="_blank" rel="noopener noreferrer">Apply</a>
      `;
      return card;
    }

    function renderJobs(data) {
      primaryJobsEl.innerHTML = "";
      secondaryJobsEl.innerHTML = "";

      const primary = jobCardsFrom(data.primary_jobs);
      if (primary.length) {
        primary.forEach((job) => primaryJobsEl.appendChild(buildJobCard(job)));
      } else {
        primaryJobsEl.innerHTML = `<span class="empty-note">No matching jobs found.</span>`;
      }

      const secondaryGroups = data.secondary_jobs || [];
      const flatSecondary = secondaryGroups.flatMap((group) => jobCardsFrom(group));
      if (flatSecondary.length) {
        flatSecondary.forEach((job) => secondaryJobsEl.appendChild(buildJobCard(job)));
        secondaryJobsWrap.hidden = false;
      } else {
        secondaryJobsWrap.hidden = true;
      }
    }

    /* ---------- 4. Optimize resume -> download PDF ---------- */

    async function optimizeResume() {
      if (!profileData) return;
      showJaLoader("Generating your resume…");
      try {
        const response = await fetchWithTimeout(ENDPOINTS.resume, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-CSRFToken": getCookie("csrftoken") || "" },
          body: JSON.stringify({ profile_structured_data: profileData }),
        });
        if (!response.ok) throw new Error(`Resume generation failed with status ${response.status}`);
        const blob = await response.blob();
        if (resumeBlobUrl) URL.revokeObjectURL(resumeBlobUrl);
        resumeBlobUrl = URL.createObjectURL(blob);
        triggerDownload(resumeBlobUrl, `${(profileData.name || "resume").replace(/\s+/g, "_")}.pdf`);
        resumePreviewFrame.src = resumeBlobUrl;
        resumePreviewWrap.hidden = false;
        hideJaLoader();
        showJaResume();
        showToast("Resume generated successfully.", "success");
      } catch (err) {
        console.error(err);
        hideJaLoader();
        showToast(err.message || "Unable to generate resume.", "error");
      }
    }

    function triggerDownload(url, filename) {
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    function downloadAgain() {
      if (!resumeBlobUrl) return;
      triggerDownload(resumeBlobUrl, `${(profileData?.name || "resume").replace(/\s+/g, "_")}.pdf`);
    }

    /* ---------- 5. Chat ---------- */

    function autoResizeTextarea(el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
    }
    chatMessageInput.addEventListener("input", () => autoResizeTextarea(chatMessageInput));
    chatMessageInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); chatForm.requestSubmit(); }
    });

    function appendChatBubble(role, content) {
      chatEmpty.hidden = true;
      const bubble = document.createElement("div");
      bubble.className = `chat-bubble chat-bubble--${role}`;
      if (role === "assistant") bubble.innerHTML = renderMarkdown(content);
      else bubble.textContent = content;
      chatLog.appendChild(bubble);
      chatLog.scrollTop = chatLog.scrollHeight;
      return bubble;
    }

    function appendTypingBubble() {
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble chat-bubble--assistant chat-bubble--typing";
      bubble.innerHTML = "<span></span><span></span><span></span>";
      chatLog.appendChild(bubble);
      chatLog.scrollTop = chatLog.scrollHeight;
      return bubble;
    }

    async function sendChatMessage(e) {
      e.preventDefault();
      const text = chatMessageInput.value.trim();
      if (!text) return;
      if (!profileData) { showToast("Please upload your resume first.", "error"); return; }

      chatMessages.push({ role: "user", content: text });
      appendChatBubble("user", text);
      chatMessageInput.value = "";
      autoResizeTextarea(chatMessageInput);
      chatSendBtn.disabled = true;

      const typingBubble = appendTypingBubble();
      try {
        const response = await fetchWithTimeout(ENDPOINTS.chat, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-CSRFToken": getCookie("csrftoken") || "" },
          body: JSON.stringify({ user_chat: text }),
        });
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(body.error || `Chat failed with status ${response.status}`);
        typingBubble.remove();
        chatMessages.push({ role: "assistant", content: body.response });
        appendChatBubble("assistant", body.response);
      } catch (err) {
        console.error(err);
        typingBubble.remove();
        showToast(err.message || "Chat is unavailable right now.", "error");
      } finally {
        chatSendBtn.disabled = false;
      }
    }
    chatForm.addEventListener("submit", sendChatMessage);

    /* ---------- wire up events ---------- */

    analyzeBtn.addEventListener("click", uploadProfile);
    findJobsBtn.addEventListener("click", findJobs);
    findJobsCta.addEventListener("click", findJobs);
    optimizeResumeBtn.addEventListener("click", optimizeResume);
    optimizeResumeBtnJobs.addEventListener("click", optimizeResume);
    optimizeResumeCta.addEventListener("click", optimizeResume);
    downloadAgainBtn.addEventListener("click", downloadAgain);
  }

})();