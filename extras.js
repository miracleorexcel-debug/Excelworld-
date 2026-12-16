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

    /* Floating menu bar */
    var pages = [
        ["best.html", "Best", "Best Poems"],
        ["more.html", "More", "More Poems"],
        ["new.html", "New", "New Poems"],
        ["archive.html", "Archive", "Archive"]
    ];
    var here = location.pathname.split("/").pop() || "index.html";
    var bar = document.createElement("nav");
    bar.className = "float-nav";
    bar.setAttribute("aria-label", "Poem pages");
    pages.forEach(function (p) {
        var a = document.createElement("a");
        a.href = p[0];
        a.textContent = p[1];
        a.setAttribute("aria-label", p[2]);
        if (p[0] === here) {
            a.className = "current";
            a.setAttribute("aria-current", "page");
        }
        bar.appendChild(a);
    });
    document.body.appendChild(bar);

    /* Back to top button */
    var top = document.createElement("button");
    top.type = "button";
    top.className = "to-top";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M6 15l6-6 6 6"/></svg>';
    document.body.appendChild(top);

    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            top.classList.toggle("show", window.scrollY > 700);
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
