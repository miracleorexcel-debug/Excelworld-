/* ExcelWorld extras: share button helper, floating menu bar, back to top.
   Loaded on best.html, more.html, new.html and archive.html. */
(function () {
    "use strict";

    var slug = function (s) {
        return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    };

    /* Give every poem its own link (page.html#poem-title) */
    document.querySelectorAll(".poem-island").forEach(function (a) {
        var t = a.querySelector(".poem-title");
        if (t && !a.id) a.id = slug(t.textContent);
    });

    /* Small message that pops up and fades */
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    var toastTimer;
    function say(msg) {
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
    }

    function copy(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            var ok = false;
            try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
            document.body.removeChild(ta);
            ok ? resolve() : reject();
        });
    }

    /* Called by the Share button under each poem (see comments.js) */
    window.exwShare = function (article) {
        var title = article.querySelector(".poem-title").textContent;
        var poem = article.querySelector(".poem-stanza").innerText.trim();
        var url = location.origin + location.pathname + "#" + article.id;
        var text = title + "\n\n" + poem + "\n\n— Excel, ExcelWorld";

        if (navigator.share) {
            navigator.share({ title: title, text: text, url: url }).catch(function () {});
            return;
        }
        copy(text + "\n" + url).then(
            function () { say("Poem copied. Paste it anywhere."); },
            function () { say("Could not copy. Please try again."); }
        );
    };

    /* Back to top button */
    var top = document.createElement("button");
    top.type = "button";
    top.className = "to-top";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M6 15l6-6 6 6"/></svg>';
    document.body.appendChild(top);

    var ticking = false;
    var lastY = window.scrollY;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            var y = window.scrollY;
            top.classList.toggle("show", y > 700);
            /* menu tucks away while you read down, comes back when you scroll up */
            if (y > lastY + 8 && y > 200) bar.classList.add("hide");
            else if (y < lastY - 8 || y < 120) bar.classList.remove("hide");
            lastY = y;
            ticking = false;
        });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    top.addEventListener("click", function () {
        var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    });
})();
                             
