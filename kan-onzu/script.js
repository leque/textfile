/* -- メニューをトグルする -- */
const toggle = document.querySelector("#menu-toggle");
const panel = document.querySelector("#menu-panel");

function setMenuOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
        "aria-label",
        open ? "メニューを閉じる" : "メニューを開く"
    );
    panel.hidden = !open;
}

function scrollActiveIntoView() {
    const active = panel.querySelector("li.active");
    if (!active) return;

    const panelRect = panel.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();

    const visibleTop = panelRect.top + panel.clientTop;
    const visibleBottom = visibleTop + panel.clientHeight;

    if (activeRect.top < visibleTop) {
        panel.scrollTop -= visibleTop - activeRect.top;
    } else if (activeRect.bottom > visibleBottom) {
        panel.scrollTop += activeRect.bottom - visibleBottom;
    }
}

toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    setMenuOpen(open);

    if (open) {
        scrollActiveIntoView();
    }
});

// Escapeキーで閉じる
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        setMenuOpen(false);
    }
});

/*
// メニュー外をクリックしたら閉じる
document.addEventListener("click", (event) => {
    if (!event.target.closest("#site-nav")) {
        setMenuOpen(false);
    }
});

// メニュー内のリンクを押したら閉じる
panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
        setMenuOpen(false);
    }
});
*/

/* -- メニュー内で在表示しているセクションをハイライトする -- */
const menuLinks = document.querySelectorAll("#menu-panel a[href^='#']");

const sections = [...menuLinks]
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(section => section !== null);

function updateActiveMenu() {
    const marker = window.innerHeight * 0.25;

    let current = sections.find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= marker && marker < rect.bottom;
    });

    // 判定位置にセクションがない場合は、最も近いセクションを選ぶ
    if (!current) {
        current = sections.reduce((nearest, section) => {
            const distance = Math.abs(section.getBoundingClientRect().top - marker);
            const nearestDistance = Math.abs(
                nearest.getBoundingClientRect().top - marker
            );

            return distance < nearestDistance ? section : nearest;
        });
    }

    menuLinks.forEach(link => {
        const active = link.getAttribute("href") === `#${current.id}`;

        link.closest("li").classList.toggle("active", active);

        if (active) {
            link.setAttribute("aria-current", "location");
            scrollActiveIntoView();
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

const observer = new IntersectionObserver(updateActiveMenu, {
    rootMargin: "-20% 0px -70% 0px",
    threshold: 0
});

sections.forEach(section => observer.observe(section));

updateActiveMenu();
