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

        const main = button.closest(".reader-main") || document.querySelector(".reader-main");
        // Keep navigation available even when the reader has scrolled past its button.
        // This secondary control only appears when the original is outside the viewport.
        const floating = document.createElement("button");
        floating.type = "button";
        floating.className = "reader-floating-menu";
        floating.hidden = true;
        floating.setAttribute("aria-controls", sidebar.id);
        floating.setAttribute("aria-label", "Show contents");
        floating.title = "Show contents";
        main?.append(floating);
        let originalVisible = true;
        let lastOpener = button;
        let pendingContentClose = 0;
        let pointerStart = null;

        function syncFloating() {
            const expanded = button.getAttribute("aria-expanded") === "true";
            floating.hidden = originalVisible || (mobileQuery.matches && expanded);
            floating.setAttribute("aria-expanded", String(expanded));
            floating.setAttribute("aria-label", expanded ? "Hide contents" : "Show contents");
            floating.title = expanded ? "Hide contents" : "Show contents";
        }

        function restoreOpenerFocus() {
            const opener = !floating.hidden && lastOpener === floating ? floating : button;
            opener.focus({ preventScroll: true });
        }

        function setDesktopVisible(visible) {
            if (mobileQuery.matches) return;
            document.body.classList.toggle("reader-sidebar-hidden", !visible);
            button.setAttribute("aria-expanded", String(visible));
            button.setAttribute("title", visible ? "Hide contents" : "Show contents");
            sidebar.inert = !visible;
            syncFloating();
            if (!visible && sidebar.contains(document.activeElement)) restoreOpenerFocus();
        }

        function setOpen(isOpen, { restoreFocus = false } = {}) {
            if (!mobileQuery.matches) return;
            const shouldOpen = Boolean(isOpen && mobileQuery.matches);
            document.body.classList.toggle("reader-menu-open", shouldOpen);
            button.setAttribute("aria-expanded", String(shouldOpen));
            sidebar.inert = mobileQuery.matches && !shouldOpen;
            backdrop.hidden = !shouldOpen;
            syncFloating();

            if (shouldOpen) {
                sidebar.querySelector("a[href], summary, button:not(:disabled), input:not(:disabled)")?.focus();
            } else if (restoreFocus) {
                restoreOpenerFocus();
            }
        }

        function toggleNavigation(event) {
            // A menu tap must never be counted as a content interaction.
            if (pendingContentClose) cancelAnimationFrame(pendingContentClose);
            pendingContentClose = 0;
            pointerStart = null;
            lastOpener = event.currentTarget;
            const next = button.getAttribute("aria-expanded") !== "true";
            if (mobileQuery.matches) setOpen(next);
            else setDesktopVisible(next);
        }
        button.addEventListener("click", toggleNavigation);
        floating.addEventListener("click", toggleNavigation);

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(entries => {
                originalVisible = entries[0].isIntersecting;
                const hadFocus = document.activeElement === floating;
                syncFloating();
                if (hadFocus && floating.hidden) button.focus({preventScroll: true});
            }, {rootMargin: "-"+(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--site-header-height"),10)||0)+"px 0px 0px 0px", threshold: 0});
            observer.observe(button);
        }

        backdrop.addEventListener("click", () => setOpen(false, { restoreFocus: true }));

        function inContent(target) {
            return target instanceof Node && main?.contains(target) &&
                !button.contains(target) && !floating.contains(target);
        }

        function closeAfterInteraction(target) {
            if (!inContent(target) || button.getAttribute("aria-expanded") !== "true"
                || pendingContentClose) return;

            // Defer the reflow until the content receives its own click, selection
            // or keyboard event. Closing on pointerdown can move an MCQ option
            // before pointerup and cause the answer to be lost.
            pendingContentClose = requestAnimationFrame(() => {
                pendingContentClose = 0;
                if (button.getAttribute("aria-expanded") !== "true") return;
                if (mobileQuery.matches) {
                    setOpen(false);
                } else {
                    // Keep the interacted passage or option near its previous
                    // vertical position when the wider reading area reflows.
                    const anchor = target instanceof Element && target.isConnected ? target : null;
                    const top = anchor?.getBoundingClientRect().top;
                    setDesktopVisible(false);
                    if (anchor && anchor !== main && Number.isFinite(top) &&
                        top >= 0 && top < window.innerHeight) {
                        const delta = anchor.getBoundingClientRect().top - top;
                        if (Math.abs(delta) > 1) window.scrollBy({top: delta, behavior: "instant"});
                    }
                }
            });
        }

        document.addEventListener("click", event => closeAfterInteraction(event.target), true);
        document.addEventListener("pointerdown", event => {
            pointerStart = inContent(event.target) && event.isPrimary
                ? {id: event.pointerId, x: event.clientX, y: event.clientY, target: event.target}
                : null;
            if (mobileQuery.matches && button.getAttribute("aria-expanded") === "true" &&
                !sidebar.contains(event.target) && event.target !== backdrop &&
                !button.contains(event.target) && !floating.contains(event.target)) {
                setOpen(false);
            }
        }, true);
        document.addEventListener("pointerup", event => {
            if (pointerStart?.id === event.pointerId) {
                const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 5;
                // A drag/selection does not reliably produce a click.
                if (moved) closeAfterInteraction(pointerStart.target);
                pointerStart = null;
            }
        }, true);
        document.addEventListener("pointercancel", event => {
            if (pointerStart?.id === event.pointerId) {
                closeAfterInteraction(pointerStart.target);
                pointerStart = null;
            }
        }, true);
        document.addEventListener("wheel", event => closeAfterInteraction(event.target), {passive: true, capture: true});
        document.addEventListener("keydown", event => {
            if (!["Tab", "Escape", "Enter", " "].includes(event.key) &&
                !event.altKey && !event.ctrlKey && !event.metaKey) closeAfterInteraction(event.target);
        }, true);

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
                syncFloating();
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
