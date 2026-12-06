(() => {
    const form = document.querySelector("#chat-form");
    const messagesElement = document.querySelector("#chat-messages");
    const messageInput = document.querySelector("#chat-message");
    const displayNameInput = document.querySelector("#chat-display-name");
    const characterCount = document.querySelector("#chat-character-count");
    const status = document.querySelector("#chat-status");
    const clearButton = document.querySelector("#chat-clear");
    const roomButtons = document.querySelectorAll(".chat-room-button");

    if (
        !(form instanceof HTMLFormElement) ||
        !(messagesElement instanceof HTMLElement) ||
        !(messageInput instanceof HTMLTextAreaElement) ||
        !(displayNameInput instanceof HTMLInputElement) ||
        !(characterCount instanceof HTMLElement) ||
        !(status instanceof HTMLElement) ||
        !(clearButton instanceof HTMLButtonElement)
    ) {
        return;
    }

    const roomNames = {
        general: "Open chat",
        study: "Study stress",
        "self-care": "Self-care"
    };
    let activeRoom = "general";

    function storageKey(room) {
        return `mindcare-chat-${room}`;
    }

    function isValidMessage(message) {
        return message !== null &&
            typeof message === "object" &&
            typeof message.name === "string" &&
            typeof message.text === "string" &&
            typeof message.createdAt === "number" &&
            Number.isFinite(message.createdAt);
    }

    function readMessages(room) {
        try {
            const storedMessages = sessionStorage.getItem(storageKey(room));
            if (storedMessages === null) {
                return [];
            }

            const messages = JSON.parse(storedMessages);
            if (!Array.isArray(messages) || !messages.every(isValidMessage)) {
                throw new Error("Saved chat data has an unexpected format.");
            }

            return messages;
        } catch (error) {
            status.textContent = "Could not load this chat from the current browser session.";
            console.error("MindCare chat load failed:", error);
            return [];
        }
    }

    function renderMessages() {
        const messages = readMessages(activeRoom);
        messagesElement.replaceChildren();

        if (messages.length === 0) {
            const emptyState = document.createElement("p");
            emptyState.className = "chat-empty-state";
            emptyState.textContent = `This ${roomNames[activeRoom].toLowerCase()} is ready when you are. Messages you send will appear here.`;
            messagesElement.append(emptyState);
            return;
        }

        for (const message of messages) {
            const messageElement = document.createElement("article");
            messageElement.className = "message sent";

            const author = document.createElement("small");
            author.textContent = `${message.name} · ${new Intl.DateTimeFormat(undefined, {
                hour: "numeric",
                minute: "2-digit"
            }).format(new Date(message.createdAt))}`;

            const content = document.createElement("p");
            content.textContent = message.text;

            messageElement.append(author, content);
            messagesElement.append(messageElement);
        }

        messagesElement.scrollTop = messagesElement.scrollHeight;
    }

    function updateCharacterCount() {
        characterCount.textContent = `${messageInput.value.length} / ${messageInput.maxLength}`;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const text = messageInput.value.trim();
        if (!text) {
            status.textContent = "Write a message before sending.";
            messageInput.focus();
            return;
        }

        const name = displayNameInput.value.trim().slice(0, 24) || "Guest";
        displayNameInput.value = name;
        const nextMessages = [
            ...readMessages(activeRoom),
            { name, text, createdAt: Date.now() }
        ];

        try {
            sessionStorage.setItem(storageKey(activeRoom), JSON.stringify(nextMessages));
        } catch (error) {
            status.textContent = "Your message could not be saved in this browser session.";
            console.error("MindCare chat save failed:", error);
            return;
        }

        messageInput.value = "";
        updateCharacterCount();
        status.textContent = "Message added to this local demo.";
        renderMessages();
        messageInput.focus();
    });

    messageInput.addEventListener("input", updateCharacterCount);

    roomButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeRoom = button.dataset.room;
            roomButtons.forEach((roomButton) => {
                const isActive = roomButton === button;
                roomButton.classList.toggle("is-active", isActive);
                roomButton.setAttribute("aria-pressed", String(isActive));
            });
            status.textContent = "";
            renderMessages();
        });
    });

    clearButton.addEventListener("click", () => {
        try {
            sessionStorage.removeItem(storageKey(activeRoom));
        } catch (error) {
            status.textContent = "This chat could not be cleared from the browser session.";
            console.error("MindCare chat clear failed:", error);
            return;
        }

        status.textContent = `${roomNames[activeRoom]} cleared.`;
        renderMessages();
    });

    updateCharacterCount();
    renderMessages();
})();
