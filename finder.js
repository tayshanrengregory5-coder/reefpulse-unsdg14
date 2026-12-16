(function () {
  const CHIPS = ['Coral', 'Plastic', 'Turtle', 'Mangrove', 'Reef'];

  const LOCAL_MARINE_RESOURCES = [
    {
      keywords: ['coral', 'reef', 'bleaching', 'ocean', 'sea'],
      tag: 'Coral Restoration',
      title: 'NParks 100K Corals Initiative',
      tip: 'Discover how marine biologists propagate and transplant resilient corals to restore Singapore’s southern reefs.',
      image: '',
      alt: 'Coral reef restoration icon',
      url: 'https://www.nparks.gov.sg/'
    },
    {
      keywords: ['coral', 'reef', 'sisters', 'biodiversity', 'marine'],
      tag: 'Marine Park',
      title: 'Sisters’ Islands Marine Park',
      tip: 'Explore Singapore’s first marine park, home to over 250 species of hard corals and rich intertidal habitats.',
      image: '',
      alt: 'Marine park coral habitat icon',
      url: 'https://www.nparks.gov.sg/gardens-parks-and-nature/parks-and-nature-reserves/sisters-islands-marine-park'
    },
    {
      keywords: ['plastic', 'waste', 'trash', 'bottle', 'bag', 'cleanup'],
      tag: 'Zero Waste SG',
      title: 'Say YES to Waste Less (NEA)',
      tip: 'Swap single-use cups, containers, and carrier bags for reusables so fewer plastics reach coastal waters.',
      image: '',
      alt: 'Reusable swap icon',
      url: 'https://www.towardszerowaste.gov.sg/'
    },
    {
      keywords: ['plastic', 'cleanup', 'beach', 'coastal', 'litter'],
      tag: 'Coastal Action',
      title: 'International Coastal Cleanup Singapore',
      tip: 'Join student and community volunteers removing shoreline litter and tracking marine debris data.',
      image: '',
      alt: 'Coastal cleanup icon',
      url: 'https://coastalcleanup.nus.edu.sg/'
    },
    {
      keywords: ['turtle', 'hawksbill', 'wildlife', 'beach', 'reef'],
      tag: 'Marine Wildlife',
      title: 'Protecting Hawksbill & Green Sea Turtles',
      tip: 'Keep nesting beaches dark and litter-free, and report turtle sightings responsibly without disturbing them.',
      image: '',
      alt: 'Sea turtle conservation icon',
      url: 'https://www.nparks.gov.sg/'
    },
    {
      keywords: ['mangrove', 'coastal', 'sungei', 'buloh', 'wetland', 'reef'],
      tag: 'Coastal Buffer',
      title: 'Mangroves & Seagrass Meadows in Singapore',
      tip: 'Healthy mangroves filter sediment and trap carbon before runoff reaches nearby coral reefs.',
      image: '',
      alt: 'Mangrove ecosystem icon',
      url: 'https://www.nparks.gov.sg/'
    }
  ];

  function createFallbackSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('finder-fallback-icon');

    const path1 = document.createElementNS(svgNS, 'path');
    path1.setAttribute('d', 'M2 12c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 3.5-2.5 4-2');
    const path2 = document.createElementNS(svgNS, 'path');
    path2.setAttribute('d', 'M2 17c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 3.5-2.5 4-2');
    const path3 = document.createElementNS(svgNS, 'path');
    path3.setAttribute('d', 'M2 7c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0 3.5-2.5 4-2');

    svg.appendChild(path1);
    svg.appendChild(path2);
    svg.appendChild(path3);
    return svg;
  }

  function queryMarineResources(rawQuery, signal) {
    return new Promise((resolve, reject) => {
      if (!navigator.onLine) {
        reject(new Error('offline'));
        return;
      }

      const timer = setTimeout(() => {
        if (signal && signal.aborted) return;
        const q = rawQuery.toLowerCase().trim();
        const matches = LOCAL_MARINE_RESOURCES.filter(
          (item) =>
            item.keywords.some((k) => k.includes(q) || q.includes(k)) ||
            item.title.toLowerCase().includes(q) ||
            item.tip.toLowerCase().includes(q)
        ).slice(0, 6);
        resolve(matches);
      }, 320);

      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new Error('timeout'));
        });
      }
    });
  }

  function initMarineFinder() {
    const mainEl = document.querySelector('main');
    if (!mainEl || document.getElementById('marine-action-finder')) return;

    const section = document.createElement('section');
    section.className = 'finder-section';
    section.id = 'marine-action-finder';
    section.setAttribute('aria-labelledby', 'finder-heading');

    section.innerHTML = `
      <div class="finder-card">
        <div class="finder-header">
          <div class="finder-kicker">Explore &amp; Act</div>
          <h2 class="finder-title" id="finder-heading">Marine Action Finder</h2>
          <p class="finder-subtitle">
            Search a marine topic or tap a quick keyword chip to find practical conservation actions and local Singapore reef resources.
          </p>
        </div>

        <form class="finder-form" id="finder-form" novalidate>
          <div class="finder-input-wrap">
            <label for="finder-input" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">
              Search marine topic
            </label>
            <input
              type="text"
              id="finder-input"
              class="finder-input"
              placeholder="Try coral, plastic, turtle, or mangrove..."
              autocomplete="off"
              required
            />
          </div>
          <button type="submit" id="finder-submit-btn" class="finder-submit-btn">
            Find resources
          </button>
        </form>

        <div class="finder-chips" id="finder-chips" role="group" aria-label="Quick topic filters"></div>

        <div id="finder-results" aria-live="polite"></div>

        <p class="finder-attribution">
          Marine conservation tips and local resource links curated for ReefPulse (UN SDG 14).
        </p>
      </div>
    `;

    mainEl.appendChild(section);

    const form = document.getElementById('finder-form');
    const input = document.getElementById('finder-input');
    const submitBtn = document.getElementById('finder-submit-btn');
    const chipsContainer = document.getElementById('finder-chips');
    const resultsContainer = document.getElementById('finder-results');

    let lastQuery = '';

    CHIPS.forEach((chipLabel) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'finder-chip';
      btn.textContent = chipLabel;
      btn.addEventListener('click', () => {
        input.value = chipLabel;
        highlightChip(chipLabel);
        runSearch(chipLabel);
      });
      chipsContainer.appendChild(btn);
    });

    function highlightChip(value) {
      const normalized = value.trim().toLowerCase();
      chipsContainer.querySelectorAll('.finder-chip').forEach((btn) => {
        const isMatch = btn.textContent.toLowerCase() === normalized;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-pressed', String(isMatch));
      });
    }

    function showSkeletons() {
      submitBtn.disabled = true;
      resultsContainer.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'finder-grid';
      for (let i = 0; i < 6; i++) {
        const skel = document.createElement('div');
        skel.className = 'finder-skeleton';
        skel.setAttribute('aria-hidden', 'true');
        skel.innerHTML = `
          <div class="finder-skel-img"></div>
          <div class="finder-skel-line short"></div>
          <div class="finder-skel-line"></div>
          <div class="finder-skel-line"></div>
        `;
        grid.appendChild(skel);
      }
      resultsContainer.appendChild(grid);
    }

    function showMessage(text, allowRetry) {
      resultsContainer.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'finder-status';

      const p = document.createElement('p');
      p.textContent = text;
      box.appendChild(p);

      if (allowRetry && lastQuery) {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'finder-retry-btn';
        retryBtn.textContent = 'Try again';
        retryBtn.addEventListener('click', () => runSearch(lastQuery));
        box.appendChild(retryBtn);
      }

      resultsContainer.appendChild(box);
    }

    function renderCards(items) {
      resultsContainer.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'finder-grid';

      items.slice(0, 6).forEach((item) => {
        const card = document.createElement('article');
        card.className = 'finder-item';

        const media = document.createElement('div');
        media.className = 'finder-media';

        if (item.image) {
          const img = document.createElement('img');
          img.src = item.image;
          img.alt = item.alt || item.title;
          img.onerror = () => {
            media.innerHTML = '';
            media.appendChild(createFallbackSvg());
          };
          media.appendChild(img);
        } else {
          media.appendChild(createFallbackSvg());
        }

        const body = document.createElement('div');
        body.className = 'finder-item-body';

        const tag = document.createElement('span');
        tag.className = 'finder-item-tag';
        tag.textContent = item.tag;

        const title = document.createElement('h3');
        title.className = 'finder-item-title';
        title.textContent = item.title;

        const tip = document.createElement('p');
        tip.className = 'finder-item-tip';
        tip.textContent = item.tip;

        const link = document.createElement('a');
        link.className = 'finder-item-link';
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Learn more ↗';

        body.appendChild(tag);
        body.appendChild(title);
        body.appendChild(tip);
        body.appendChild(link);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });

      resultsContainer.appendChild(grid);
    }

    async function runSearch(query) {
      const cleaned = query.trim();
      if (!cleaned) {
        input.focus();
        showMessage('Please type a marine topic or tap a chip above first.', false);
        return;
      }

      lastQuery = cleaned;
      highlightChip(cleaned);
      showSkeletons();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const results = await queryMarineResources(cleaned, controller.signal);
        clearTimeout(timeoutId);

        if (!results || results.length === 0) {
          showMessage(
            `No resources found for "${cleaned}". Try coral or plastic.`,
            false
          );
        } else {
          renderCards(results);
        }
      } catch (err) {
        clearTimeout(timeoutId);
        showMessage(
          'Unable to load resources right now (offline or timed out).',
          true
        );
      } finally {
        submitBtn.disabled = false;
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      runSearch(input.value);
    });

    input.addEventListener('input', () => {
      highlightChip(input.value);
    });

    // Load default results on first open
    input.value = 'Coral';
    highlightChip('Coral');
    runSearch('Coral');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMarineFinder);
  } else {
    initMarineFinder();
  }
})();