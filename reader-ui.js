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
        // The packaged marker is injected by build-site.py; ordinary browsers
        // (including narrow/touch screens) keep a persistent, nonmodal sidebar.
        const nativeApp = Boolean(window.SanskritiAppId || document.body.classList.contains("native-app"));
        const preferenceKey = "library.reader.sidebar";
        let webPreference = null;
        if (!nativeApp) {
            document.body.classList.add("reader-persistent-sidebar");
            try {
                const saved = sessionStorage.getItem(preferenceKey);
                if (saved === "open" || saved === "closed") webPreference = saved === "open";
            } catch (_) { /* The user's choice still works within this page. */ }
        }
        function remember(visible) {
            if (nativeApp) return;
            webPreference = visible;
            try { sessionStorage.setItem(preferenceKey, visible ? "open" : "closed"); } catch (_) {}
        }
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
            floating.hidden = originalVisible || (nativeApp && mobileQuery.matches && expanded);
            floating.setAttribute("aria-expanded", String(expanded));
            floating.setAttribute("aria-label", expanded ? "Hide contents" : "Show contents");
            floating.title = expanded ? "Hide contents" : "Show contents";
        }

        const headerHeight = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--site-header-height"),10) || 0;
        function visibleInViewport(control) {
            const rect = control.getBoundingClientRect();
            return !control.hidden && control.getClientRects().length > 0 &&
                getComputedStyle(control).visibility === "visible" &&
                rect.bottom > headerHeight() && rect.top < window.innerHeight &&
                rect.right > 0 && rect.left < window.innerWidth;
        }

        function restoreOpenerFocus() {
            const preferred = lastOpener === floating ? floating : button;
            const alternate = preferred === floating ? button : floating;
            const opener = [preferred,alternate].find(visibleInViewport);
            opener?.focus({ preventScroll: true });
        }

        function insideClosedDisclosure(element) {
            // Some browsers still report layout rectangles for descendants of
            // a closed <details>, but those descendants cannot receive focus.
            for(let closed=element.closest('details:not([open])');closed;closed=closed.parentElement?.closest('details:not([open])')){
                const summary=Array.from(closed.children).find(child=>child.tagName==='SUMMARY');
                if(!summary?.contains(element))return true;
            }
            return false;
        }

        function focusableItems() {
            return Array.from(sidebar.querySelectorAll(
                'a[href], summary, button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
            )).filter(element => !element.hidden && element.tabIndex >= 0 &&
                element.getClientRects().length > 0 && !element.closest("[inert],[hidden]") &&
                !insideClosedDisclosure(element) && getComputedStyle(element).visibility === "visible");
        }

        function setDesktopVisible(visible) {
            if (mobileQuery.matches) return;
            const focusWasInside = sidebar.contains(document.activeElement);
            document.body.classList.toggle("reader-sidebar-hidden", !visible);
            button.setAttribute("aria-expanded", String(visible));
            button.setAttribute("title", visible ? "Hide contents" : "Show contents");
            sidebar.inert = !visible;
            syncFloating();
            if (!visible && focusWasInside) restoreOpenerFocus();
        }

        function setOpen(isOpen, { restoreFocus = false, focusFirst = false } = {}) {
            if (!mobileQuery.matches) return;
            const shouldOpen = Boolean(isOpen && mobileQuery.matches);
            document.body.classList.toggle("reader-menu-open", shouldOpen);
            button.setAttribute("aria-expanded", String(shouldOpen));
            sidebar.inert = mobileQuery.matches && !shouldOpen;
            backdrop.hidden = !shouldOpen || !nativeApp;
            button.setAttribute("title", shouldOpen ? "Hide contents" : "Show contents");
            syncFloating();

            if (shouldOpen && focusFirst) {
                focusableItems()[0]?.focus({ preventScroll: true });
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
            remember(next);
            if (mobileQuery.matches) setOpen(next, { focusFirst: nativeApp && next, restoreFocus: !next });
            else setDesktopVisible(next);
        }
        button.addEventListener("click", toggleNavigation);
        floating.addEventListener("click", toggleNavigation);

        let observer;
        function observeButton() {
            observer?.disconnect();
            if (!("IntersectionObserver" in window)) return;
            // Header height changes at the mobile breakpoint, so the previous
            // observer's sticky-header exclusion would otherwise be stale.
            observer = new IntersectionObserver(entries => {
                originalVisible = entries[0].isIntersecting;
                const hadFocus = document.activeElement === floating;
                syncFloating();
                if (hadFocus && floating.hidden) restoreOpenerFocus();
            }, {rootMargin: "-"+headerHeight()+"px 0px 0px 0px", threshold: 0});
            observer.observe(button);
        }

        backdrop.addEventListener("click", () => setOpen(false, { restoreFocus: true }));
        if (nativeApp) {
            // A swipe or wheel over the mobile scrim is a reading-space
            // interaction too, even though it might not synthesize a click.
            backdrop.addEventListener("wheel", () => setOpen(false, { restoreFocus: true }), {passive:true});
            backdrop.addEventListener("touchmove", () => setOpen(false, { restoreFocus: true }), {passive:true});
            backdrop.addEventListener("pointercancel", () => setOpen(false, { restoreFocus: true }));
        }

        function inContent(target) {
            return target instanceof Node && main?.contains(target) &&
                !button.contains(target) && !floating.contains(target);
        }

        function closeAfterInteraction(target) {
            if (!nativeApp || !inContent(target) || button.getAttribute("aria-expanded") !== "true"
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
            if (nativeApp && mobileQuery.matches && button.getAttribute("aria-expanded") === "true" &&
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
            if (event.defaultPrevented || event.isComposing || button.getAttribute("aria-expanded") !== "true") return;
            if (event.key === "Escape") {
                const focusWasInside = sidebar.contains(document.activeElement);
                remember(false);
                if (mobileQuery.matches) setOpen(false, { restoreFocus: nativeApp || focusWasInside });
                else setDesktopVisible(false);
                event.preventDefault();
                return;
            }

            if (!nativeApp || !mobileQuery.matches || event.key !== "Tab") return;
            const focusable = focusableItems();
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (first && !sidebar.contains(document.activeElement)) {
                (event.shiftKey ? last : first).focus();
                event.preventDefault();
            } else if (event.shiftKey && document.activeElement === first) {
                last?.focus();
                event.preventDefault();
            } else if (!event.shiftKey && document.activeElement === last) {
                first?.focus();
                event.preventDefault();
            }
        });

        function updateLayout() {
            const focusWasInside = sidebar.contains(document.activeElement);
            document.body.classList.remove("reader-menu-open");
            backdrop.hidden = true;
            originalVisible = visibleInViewport(button);
            if (mobileQuery.matches) {
                const visible = !nativeApp && webPreference === true;
                setOpen(visible, {restoreFocus: !visible && focusWasInside});
            } else setDesktopVisible(nativeApp
                ? !document.body.classList.contains("reader-sidebar-hidden")
                : webPreference !== false);
            observeButton();
        }
        if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", updateLayout);
        else mobileQuery.addListener(updateLayout);
        updateLayout();

        return {
            // Reader controllers call close() after selecting passages. Only
            // installed apps should dismiss the drawer as a side effect.
            close: () => { if (nativeApp) setOpen(false, { restoreFocus: mobileQuery.matches }); },
            open: () => mobileQuery.matches ? setOpen(true, { focusFirst: nativeApp }) : setDesktopVisible(true)
        };
    }

    return { initSidebar, loadJson, renderStatus, setCurrent };
})();
