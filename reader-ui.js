window.SiteReaderUI = (() => {
    async function loadJson(url, validate) {
        const response = await fetch(url);
        if (!response.ok) {
            throw Object.assign(new Error(`Could not load ${url} (${response.status}).`), {status: response.status});
        }

        const data = await response.json();
        if (validate && !validate(data)) {
            throw new Error(`Invalid data in ${url}.`);
        }
        return data;
    }

    function renderStatus(container, message, { error = false } = {}) {
        const status = document.createElement("p");
        status.className = error ? "status error" : "status";
        status.textContent = message;
        container.replaceChildren(status);
        return status;
    }

    function setCurrent(container, selector, isCurrent) {
        container.querySelectorAll(selector).forEach((item) => {
            if (isCurrent(item)) item.setAttribute("aria-current", "page");
            else item.removeAttribute("aria-current");
        });
    }

    function initSidebar(sidebar, button) {
        if (!sidebar || !button) {
            throw new Error("Reader sidebar and menu button are required.");
        }

        const mobileQuery = window.matchMedia("(max-width: 760px)");
        const backdrop = document.createElement("button");
        backdrop.className = "reader-sidebar-backdrop";
        backdrop.type = "button";
        backdrop.setAttribute("aria-label", "Close chapter navigation");
        backdrop.hidden = true;
        sidebar.before(backdrop);

        function setDesktopVisible(visible) {
            if (mobileQuery.matches) return;
            document.body.classList.toggle("reader-sidebar-hidden", !visible);
            button.setAttribute("aria-expanded", String(visible));
            button.setAttribute("title", visible ? "Hide contents" : "Show contents");
            sidebar.inert = !visible;
            if (!visible && sidebar.contains(document.activeElement)) button.focus();
        }

        function setOpen(isOpen, { restoreFocus = false } = {}) {
            if (!mobileQuery.matches) return;
            const shouldOpen = Boolean(isOpen && mobileQuery.matches);
            document.body.classList.toggle("reader-menu-open", shouldOpen);
            button.setAttribute("aria-expanded", String(shouldOpen));
            sidebar.inert = mobileQuery.matches && !shouldOpen;
            backdrop.hidden = !shouldOpen;

            if (shouldOpen) {
                sidebar.querySelector("a[href], summary, button:not(:disabled), input:not(:disabled)")?.focus();
            } else if (restoreFocus) {
                button.focus();
            }
        }

        button.addEventListener("click", () => {
            const next = button.getAttribute("aria-expanded") !== "true";
            if (mobileQuery.matches) setOpen(next);
            else setDesktopVisible(next);
        });
        backdrop.addEventListener("click", () => setOpen(false, { restoreFocus: true }));

        document.addEventListener("pointerdown", (event) => {
            if (mobileQuery.matches && button.getAttribute("aria-expanded") === "true"
                && !sidebar.contains(event.target) && !button.contains(event.target)) {
                setOpen(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (!mobileQuery.matches || event.defaultPrevented || button.getAttribute("aria-expanded") !== "true") return;
            if (event.key === "Escape") {
                setOpen(false, { restoreFocus: true });
                event.preventDefault();
                return;
            }

            if (event.key !== "Tab") return;
            const focusable = Array.from(sidebar.querySelectorAll(
                'a[href], summary, button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
            )).filter((element) =>
                !element.hidden && element.getClientRects().length > 0 && !element.closest("[inert]"));
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                last?.focus();
                event.preventDefault();
            } else if (!event.shiftKey && document.activeElement === last) {
                first?.focus();
                event.preventDefault();
            }
        });

        function updateLayout() {
            document.body.classList.remove("reader-menu-open");
            backdrop.hidden = true;
            if (mobileQuery.matches) {
                button.removeAttribute("title");
                button.setAttribute("aria-expanded", "false");
                sidebar.inert = true;
            } else setDesktopVisible(!document.body.classList.contains("reader-sidebar-hidden"));
        }
        if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", updateLayout);
        else mobileQuery.addListener(updateLayout);
        updateLayout();

        return {
            close: () => setOpen(false, { restoreFocus: mobileQuery.matches }),
            open: () => mobileQuery.matches ? setOpen(true) : setDesktopVisible(true)
        };
    }

    return { initSidebar, loadJson, renderStatus, setCurrent };
})();
