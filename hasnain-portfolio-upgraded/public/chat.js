(() => {
  const launcher = document.getElementById("chat-launcher");
  const widget = document.getElementById("chat-widget");
  const close = document.getElementById("chat-close");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const log = document.getElementById("chat-log");
  const menuButton = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("nav-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("nav-open"); menuButton.setAttribute("aria-expanded", "false");
    }));
  }
  if (!launcher || !widget || !form || !input || !log) return;
  const history = [];
  function addMessage(message, role) {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${role}`;
    bubble.textContent = message;
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  }
  function setOpen(open) {
    widget.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }
  launcher.addEventListener("click", () => setOpen(widget.hidden));
  close?.addEventListener("click", () => setOpen(false));
  addMessage("Hi! I'm the portfolio assistant. Ask me about Hasnain's skills, projects or experience.", "assistant");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    const button = form.querySelector("button");
    if (!question || button.disabled) return;
    input.value = ""; button.disabled = true; input.disabled = true;
    addMessage(question, "user");
    history.push({ role: "user", content: question });
    const pending = addMessage("Thinking…", "assistant");
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      const reply = String(data.reply || "I couldn't find an answer.");
      pending.textContent = reply;
      history.push({ role: "assistant", content: reply });
    } catch {
      pending.textContent = "Sorry, I couldn't respond just now. Please try again or use the contact form.";
    } finally {
      button.disabled = false; input.disabled = false; input.focus();
    }
  });
})();