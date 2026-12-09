let highlightedElements = [];

function setupHighlighter(cls, showsIndicator) {
    const sel = `.${cls}`;
    const activeClass = 'my-active';
    const elems = [...document.querySelectorAll(sel)];
    elems.forEach(elem => {
        const ns = Array.from(elem.classList).filter(x => x !== cls);
        if (ns.length > 0) {
            elem.addEventListener('click', _ev => {
                const elemIsActive = elem.classList.contains(activeClass);
                const selected = elems.filter(x => {
                    for (const n of ns) {
                        if (elemIsActive == false && x.classList.contains(n)) {
                            x.classList.add(activeClass);
                            return true;
                        } else {
                            x.classList.remove(activeClass);
                            return false;
                        }
                    }
                });
                if (showsIndicator) {
                    highlightedElements = selected;
                    updateHighlightIndicator(selected);
                }
            });
        }
    });
}

function updateHighlightIndicator(elements) {
    const indicator = document.querySelector('.highlight-indicator');
    const above = elements.some(el =>
        el.getBoundingClientRect().bottom < 0
    );

    const below = elements.some(el =>
        el.getBoundingClientRect().top > window.innerHeight
    );
    const inside = elements.some(el => {
        const rect = el.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < window.innerHeight;
    });

    indicator.classList.toggle("has-above", above);
    indicator.classList.toggle("has-below", below);
    indicator.classList.toggle("has-inside", inside);
}

setupHighlighter('韻', false);
setupHighlighter('漢音形', true);

let scheduled = false;

function scheduleUpdate() {
    if (scheduled) return;

    scheduled = true;
    requestAnimationFrame(() => {
        scheduled = false;
        updateHighlightIndicator(highlightedElements);
    });
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
