/* Mobile support for every page: menu button, swipeable tables and diagrams. */
(function () {
    function setup() {
        var header = document.querySelector('header');
        var btn = document.getElementById('menu-btn');
        var menu = document.getElementById('mobile-menu');

        // Some pages only have the desktop menu: build the mobile one from its links
        if (header && !btn && !menu) {
            var nav = header.querySelector('nav');
            var bar = header.firstElementChild;
            if (nav && bar) {
                btn = document.createElement('button');
                btn.id = 'menu-btn';
                btn.style.display = 'none'; // style.css shows it on small screens
                btn.className = 'text-white text-xl';
                btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
                bar.appendChild(btn);
                menu = document.createElement('div');
                menu.id = 'mobile-menu';
                menu.className = 'hidden border-b border-neutral-900 px-6 py-4';
                nav.querySelectorAll('a').forEach(function (a) {
                    var link = document.createElement('a');
                    link.href = a.getAttribute('href');
                    link.textContent = a.textContent.trim();
                    link.className = /blog\.html|masterttexs\.html/.test(link.href)
                        ? 'text-[#00e673] font-semibold' : 'text-neutral-300';
                    menu.appendChild(link);
                });
                header.appendChild(menu);
            }
        }

        if (btn && menu) {
            var setOpen = function (open) {
                menu.classList.toggle('hidden', !open);
                btn.setAttribute('aria-expanded', String(open));
                btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            };
            btn.type = 'button';
            btn.setAttribute('aria-controls', 'mobile-menu');
            setOpen(false);
            // Capture phase: this runs instead of any older handler on the page,
            // so the menu can't be opened and closed by the same tap
            document.addEventListener('click', function (e) {
                if (btn.contains(e.target)) {
                    e.stopPropagation();
                    setOpen(menu.classList.contains('hidden'));
                } else if (!menu.contains(e.target) || e.target.closest('a')) {
                    setOpen(false);
                }
            }, true);
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && !menu.classList.contains('hidden')) { setOpen(false); btn.focus(); }
            });
        }

        var year = document.getElementById('year');
        if (year && !year.textContent.trim()) year.textContent = new Date().getFullYear();

        // Wide diagrams and tables
        document.querySelectorAll('main svg[viewBox]').forEach(function (svg) {
            if (svg.viewBox.baseVal.width < 600 || !svg.parentElement) return;
            svg.classList.add('m-wide');
            swipeable(svg.parentElement, 'diagram');
        });
        document.querySelectorAll('main img[class~="max-w-4xl"]').forEach(function (img) {
            var ready = function () {
                if (img.naturalWidth < 600) return;
                img.classList.add('m-wide');
                swipeable(img.parentElement, 'diagram');
            };
            if (img.complete) ready(); else img.addEventListener('load', ready);
        });
        document.querySelectorAll('main pre').forEach(textDiagrams);
        document.querySelectorAll('main table').forEach(function (table) {
            var row = table.rows[0];
            if (!row) return;
            table.style.setProperty('--m-table', row.cells.length * 150 + 'px');
            var box = table.parentElement;
            if (!box.classList.contains('overflow-x-auto')) {
                box = document.createElement('div');
                box.className = 'm-wrap';
                table.parentElement.insertBefore(box, table);
                box.appendChild(table);
            }
            box.classList.add('m-scroll');
            if (row.cells.length > 2) { box.classList.remove('m-scroll'); swipeable(box, 'table'); }
        });
    }

    // Diagrams drawn with text characters fall apart when lines wrap, so each one
    // goes in its own span. On desktop the span changes nothing.
    function textDiagrams(pre) {
        var walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
        var nodes = [];
        while (walker.nextNode()) {
            if (/[\u2500-\u257F]/.test(walker.currentNode.data) &&
                !walker.currentNode.parentElement.closest('style, script')) nodes.push(walker.currentNode);
        }
        nodes.forEach(function (node) {
            var out = document.createDocumentFragment();
            // Blocks are separated by blank lines
            node.data.split(/(\n[ \t]*\n\s*?(?=[ \t]*\S))/).forEach(function (part) {
                if (!/[\u2500-\u257F]/.test(part)) { out.appendChild(document.createTextNode(part)); return; }
                var span = document.createElement('span');
                span.className = 'm-ascii';
                span.tabIndex = 0;
                span.textContent = part;
                out.appendChild(span);
            });
            node.parentNode.replaceChild(out, node);
        });
    }

    function swipeable(box, what) {
        if (box.classList.contains('m-scroll')) return;
        box.classList.add('m-scroll');
        box.tabIndex = 0;
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Scrollable ' + what);
        var hint = document.createElement('span');
        hint.className = 'm-hint';
        hint.hidden = true; // style.css shows it on phones
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = '\u2194 Swipe to see the full ' + what;
        box.parentElement.insertBefore(hint, box);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
    else setup();
})();
