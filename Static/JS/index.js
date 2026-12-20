// Mobile nav toggle
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const iconOpen = document.getElementById('icon-open');
const iconClose = document.getElementById('icon-close');

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('flex');
        mobileMenu.classList.toggle('hidden');
        iconOpen.classList.toggle('hidden');
        iconClose.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            mobileMenu.classList.remove('flex');
            iconOpen.classList.remove('hidden');
            iconClose.classList.add('hidden');
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

// Scroll-spy: highlight the nav link for the section in view
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('a[data-nav]');

const setActiveLink = (id) => {
    navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('text-amber-300', isActive);
        link.classList.toggle('text-slate-400', !isActive);
    });
};

if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveLink(entry.target.id);
                }
            });
        },
        { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
}

// Recipe viewer. The recipes come from recipes-data.js, which is generated from the plugin's source.
const STONE_ICON_BASE = 'Static/Assets/Images/Stones/';
const ITEM_ICON_BASE = 'Static/Assets/Images/items/';
const RECIPE_COLORS = {
    plant: 'emerald', shadow: 'purple', melee: 'red', speed: 'cyan', health: 'pink', escaper: 'violet',
    miner: 'amber', mischief: 'fuchsia', blood: 'rose', cosmic: 'indigo', air: 'sky', undead: 'green',
    alchemist: 'fuchsia',
};

const recipePicker = document.getElementById('recipe-picker');
const recipeTitleIcon = document.getElementById('recipe-title-icon');
const recipeTitleText = document.getElementById('recipe-title-text');
const recipeGrid = document.getElementById('recipe-grid');
const recipeResult = document.getElementById('recipe-result');
const recipeTotals = document.getElementById('recipe-totals');
const recipeTooltip = document.getElementById('recipe-tooltip');
const recipePrev = document.getElementById('recipe-prev');
const recipeNext = document.getElementById('recipe-next');

if (recipePicker && recipeGrid && typeof RECIPE_DATA !== 'undefined') {
    const { recipes, items } = RECIPE_DATA;
    let activeIndex = 0;
    let potionFrame = 0;

    const stoneIcon = (recipe) =>
        `${STONE_ICON_BASE}${recipe.key.charAt(0).toUpperCase()}${recipe.key.slice(1)}_Stone.png`;

    const tabClasses = (recipe, isActive) =>
        `recipe-tab inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
            isActive
                ? `border-${RECIPE_COLORS[recipe.key]}-400/50 bg-${RECIPE_COLORS[recipe.key]}-500/10 text-${RECIPE_COLORS[recipe.key]}-200`
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/10'
        }`;

    const moveTooltip = (x, y) => {
        const { width, height } = recipeTooltip.getBoundingClientRect();
        recipeTooltip.style.left = `${Math.max(8, Math.min(x + 14, window.innerWidth - width - 8))}px`;
        recipeTooltip.style.top = `${Math.max(8, Math.min(y - height - 10, window.innerHeight - height - 8))}px`;
    };

    const hideTooltip = () => recipeTooltip.classList.add('hidden');

    const showTooltip = (title, note, x, y) => {
        recipeTooltip.children[0].textContent = title;
        recipeTooltip.children[1].textContent = note || '';
        recipeTooltip.children[1].classList.toggle('hidden', !note);
        recipeTooltip.classList.remove('hidden');
        moveTooltip(x, y);
    };

    // One inventory slot; with no icons it is an empty square.
    const slot = (title, note, icons, size) => {
        const element = document.createElement(icons ? 'button' : 'div');
        element.className = `relative flex ${size} items-center justify-center border-2 border-b-white border-l-slate-800 border-r-white border-t-slate-800 bg-[#8b8b8b]`;
        if (!icons) return element;
        element.type = 'button';
        element.className += ' cursor-help hover:bg-[#c5c5c5] focus:outline-2 focus:outline-amber-300';
        element.setAttribute('aria-label', note ? `${title}. ${note}` : title);
        const image = document.createElement('img');
        image.src = icons[0];
        image.alt = '';
        image.className = 'h-[85%] w-[85%] [image-rendering:pixelated]';
        if (icons.length > 1) image.dataset.frames = icons.join('|');
        element.appendChild(image);
        element.addEventListener('pointerenter', (event) => showTooltip(title, note, event.clientX, event.clientY));
        element.addEventListener('pointermove', (event) => moveTooltip(event.clientX, event.clientY));
        element.addEventListener('pointerleave', hideTooltip);
        const showAtSlot = () => {
            const box = element.getBoundingClientRect();
            showTooltip(title, note, box.left, box.top);
        };
        element.addEventListener('focus', showAtSlot);
        element.addEventListener('click', showAtSlot);
        element.addEventListener('blur', hideTooltip);
        return element;
    };

    const itemSlot = (id, size) => {
        if (!id) return slot('', '', null, size);
        const item = items[id];
        return slot(item.name, item.note, item.icons.map((icon) => `${ITEM_ICON_BASE}${icon}.png`), size);
    };

    function setActiveRecipe(index) {
        activeIndex = (index + recipes.length) % recipes.length;
        const recipe = recipes[activeIndex];

        tabButtons.forEach((button, i) => {
            button.className = tabClasses(recipes[i], i === activeIndex);
        });

        hideTooltip();
        recipeTitleIcon.src = stoneIcon(recipe);
        recipeTitleIcon.alt = `${recipe.name} icon`;
        recipeTitleText.textContent = recipe.name;
        recipeGrid.replaceChildren(...recipe.grid.map((id) => itemSlot(id, 'h-14 w-14 sm:h-20 sm:w-20')));
        recipeResult.replaceChildren(slot(recipe.name, 'Starts a stone trial', [stoneIcon(recipe)], 'h-16 w-16 sm:h-24 sm:w-24'));

        const totals = new Map();
        recipe.grid.filter(Boolean).forEach((id) => totals.set(id, (totals.get(id) || 0) + 1));
        recipeTotals.replaceChildren(...[...totals].map(([id, count]) => {
            const entry = document.createElement('li');
            entry.className = 'rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300';
            entry.textContent = `${count} × ${items[id].name}`;
            return entry;
        }));
    }

    const tabButtons = recipes.map((recipe, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.innerHTML = `<img src="${stoneIcon(recipe)}" alt="" class="h-4 w-4 flex-none [image-rendering:pixelated]"><span>${recipe.name.replace(' Stone', '')}</span>`;
        button.addEventListener('click', () => setActiveRecipe(index));
        recipePicker.appendChild(button);
        return button;
    });

    recipePrev?.addEventListener('click', () => setActiveRecipe(activeIndex - 1));
    recipeNext?.addEventListener('click', () => setActiveRecipe(activeIndex + 1));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') hideTooltip();
    });
    window.addEventListener('scroll', hideTooltip);

    // Potion slots cycle through the forms that work, as on the Minecraft Wiki.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setInterval(() => {
            potionFrame += 1;
            recipeGrid.querySelectorAll('img[data-frames]').forEach((image) => {
                const frames = image.dataset.frames.split('|');
                image.src = frames[potionFrame % frames.length];
            });
        }, 1200);
    }

    setActiveRecipe(0);
}

// Back-to-top button; for some reason the AI made this a manual scroller instead of something that links to ID top
const backToTop = document.getElementById('back-to-top');

if (backToTop) {
    window.addEventListener('scroll', () => {
        const show = window.scrollY > 600;
        backToTop.classList.toggle('hidden', !show);
        backToTop.classList.toggle('flex', show);
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
