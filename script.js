/* ═══════════════════════════════════════════════════════════
   DOMEN INFO — Ultra Premium JavaScript
   Particles · RDAP API (no key) · Animations · Interactions
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    // ─────────────────────────────────────────────────────────
    // 1. PARTICLE SYSTEM (Canvas)
    // ─────────────────────────────────────────────────────────
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const PARTICLE_COUNT = 70;
    const CONNECTION_DISTANCE = 130;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 1.8 + 0.5;
            this.opacity = Math.random() * 0.4 + 0.1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 212, 255, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < CONNECTION_DISTANCE) {
                    const alpha = (1 - dist / CONNECTION_DISTANCE) * 0.08;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        drawConnections();
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ─────────────────────────────────────────────────────────
    // 2. NAVBAR SCROLL EFFECT
    // ─────────────────────────────────────────────────────────
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        navbar.classList.toggle('scrolled', y > 60);
        backToTop.classList.toggle('visible', y > 500);
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ─────────────────────────────────────────────────────────
    // 3. SCROLL ANIMATIONS (Intersection Observer)
    // ─────────────────────────────────────────────────────────
    const animElements = document.querySelectorAll('[data-animate]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => entry.target.classList.add('visible'), +delay);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    animElements.forEach(el => observer.observe(el));

    // ─────────────────────────────────────────────────────────
    // 4. COUNTER ANIMATION
    // ─────────────────────────────────────────────────────────
    const counters = document.querySelectorAll('[data-count]');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = +el.dataset.count;
                const duration = 2000;
                const start = performance.now();
                function step(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.floor(eased * target);
                    if (progress < 1) requestAnimationFrame(step);
                    else el.textContent = target;
                }
                requestAnimationFrame(step);
                counterObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));

    // ─────────────────────────────────────────────────────────
    // 5. HINT DOMAIN BUTTONS
    // ─────────────────────────────────────────────────────────
    document.querySelectorAll('.hint-domain').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById('domainInput');
            input.value = btn.dataset.domain;
            input.focus();
        });
    });

    // ─────────────────────────────────────────────────────────
    // 6. DOMAIN VALIDATION
    // ─────────────────────────────────────────────────────────
    function validateDomain(domain) {
        return /^(?!-)[A-Za-z0-9-]{1,63}(?<!-)(\.[A-Za-z]{2,})+$/.test(domain);
    }

    function cleanDomain(raw) {
        let d = raw.trim().toLowerCase();
        d = d.replace(/^https?:\/\//, '');
        d = d.replace(/^www\./, '');
        d = d.replace(/\/.*$/, '');
        return d;
    }

    // ─────────────────────────────────────────────────────────
    // 7. WHOIS FETCHING — Local proxy (CORS muammosiz!)
    //    server.py orqali RDAP so'rov yuboriladi
    // ─────────────────────────────────────────────────────────
    async function fetchWhois(domain) {
        const resp = await fetch(`/api/whois?domain=${encodeURIComponent(domain)}`);
        const data = await resp.json();
        if (!resp.ok) {
            const errType = data.error || 'UNKNOWN';
            throw new Error(errType);
        }
        return data;
    }


    // ─────────────────────────────────────────────────────────
    // 8. PARSE RDAP DATA
    // ─────────────────────────────────────────────────────────
    function parseRDAP(data) {
        const info = {
            domainName: data.ldhName || data.name || '—',
            status: data.status || [],
            events: {},
            nameservers: [],
            entities: [],
            secureDNS: null,
            port43: data.port43 || null,
            links: data.links || [],
        };

        /* Events (dates) */
        if (data.events) {
            data.events.forEach(ev => {
                info.events[ev.eventAction] = ev.eventDate;
            });
        }

        /* Nameservers */
        if (data.nameservers) {
            info.nameservers = data.nameservers.map(ns => ns.ldhName || ns.name || '').filter(Boolean);
        }

        /* Entities (contacts) */
        if (data.entities) {
            data.entities.forEach(ent => {
                const parsed = parseEntity(ent);
                if (parsed) info.entities.push(parsed);
                /* Nested entities */
                if (ent.entities) {
                    ent.entities.forEach(sub => {
                        const sp = parseEntity(sub);
                        if (sp) info.entities.push(sp);
                    });
                }
            });
        }

        /* Secure DNS */
        if (data.secureDNS) {
            info.secureDNS = data.secureDNS;
        }

        return info;
    }

    function parseEntity(ent) {
        const roles = ent.roles || [];
        const vcard = ent.vcardArray;
        const result = { roles, handle: ent.handle || '' };

        if (vcard && vcard[1]) {
            vcard[1].forEach(field => {
                const [name, , type, value] = field;
                switch (name) {
                    case 'fn': result.name = value; break;
                    case 'org': result.org = typeof value === 'string' ? value : (value && value[0]) || ''; break;
                    case 'email': result.email = value; break;
                    case 'tel': result.phone = typeof value === 'string' ? value : value; break;
                    case 'adr':
                        if (Array.isArray(value)) {
                            const parts = value.flat().filter(Boolean);
                            result.address = parts.join(', ');
                            /* Try to extract country (last part usually) */
                            if (parts.length > 0) result.country = parts[parts.length - 1];
                        }
                        break;
                }
            });
        }

        /* Events on entity */
        if (ent.events) {
            result.events = {};
            ent.events.forEach(ev => {
                result.events[ev.eventAction] = ev.eventDate;
            });
        }

        return result;
    }

    // ─────────────────────────────────────────────────────────
    // 9. FORMAT HELPERS
    // ─────────────────────────────────────────────────────────
    function formatDate(iso) {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            if (isNaN(d)) return iso;
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yy = d.getFullYear();
            const hh = String(d.getHours()).padStart(2, '0');
            const mi = String(d.getMinutes()).padStart(2, '0');
            return `${dd}.${mm}.${yy} | ${hh}:${mi}`;
        } catch { return iso; }
    }

    function isPrivacy(val) {
        if (!val || val === '—') return false;
        const keywords = ['redacted', 'privacy', 'protected', 'proxy', 'whoisguard',
            'not disclosed', 'withheld', 'contact privacy', 'private', 'gdpr', 'data protected'];
        return keywords.some(kw => val.toLowerCase().includes(kw));
    }

    function renderVal(val) {
        if (!val || val === '—') return '—';
        if (isPrivacy(val)) return '<span class="badge badge--privacy">🔒 Maxfiylik himoyasida</span>';
        return escapeHtml(val);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function roleLabel(roles) {
        const map = {
            registrant: '👤 Domen egasi (Registrant)',
            registrar: '🏢 Registrator',
            administrative: '📋 Administrator',
            technical: '🔧 Texnik kontakt',
            abuse: '⚠️ Shikoyat (Abuse)',
            billing: '💳 Billing',
            noc: '🖧 NOC',
        };
        return roles.map(r => map[r] || r).join(', ') || 'Kontakt';
    }

    // ─────────────────────────────────────────────────────────
    // 10. RENDER RESULTS
    // ─────────────────────────────────────────────────────────
    function renderResults(info) {
        const res = document.getElementById('results');

        /* Status badge */
        const isActive = info.status.some(s => s.toLowerCase().includes('active') || s === 'ok');
        const statusBadge = isActive
            ? '<span class="badge badge--active">✅ Faol</span>'
            : '<span class="badge badge--warning">⏳ Noma\'lum</span>';

        /* Find registrar entity */
        const registrar = info.entities.find(e => e.roles.includes('registrar'));
        const registrarName = registrar ? (registrar.name || registrar.org || registrar.handle) : '—';

        /* Dates */
        const registered = formatDate(info.events.registration);
        const expires = formatDate(info.events.expiration);
        const updated = formatDate(info.events['last changed'] || info.events['last update of RDAP database']);

        /* DNSSEC */
        let dnssec = '—';
        if (info.secureDNS) {
            dnssec = info.secureDNS.delegationSigned ? '✅ Imzolangan (Signed)' : 'Imzolanmagan (Unsigned)';
        }

        let html = '';

        /* ── SUCCESS ALERT ── */
        html += `
      <div class="alert alert--success" style="animation: fadeInUp 0.5s both;">
        ✅ <strong>${escapeHtml(info.domainName)}</strong> domeni uchun WHOIS ma'lumotlari muvaffaqiyatli topildi!
      </div>`;

        /* ── DOMAIN HEADER ── */
        html += `
      <div class="result-header" style="animation: fadeInUp 0.6s both;">
        <span class="result-header__icon">🌐</span>
        <h2 class="result-header__domain">${escapeHtml(info.domainName)}</h2>
        <div class="result-header__meta">
          ${statusBadge}
          <span>•</span>
          <span>Registrator: <strong>${escapeHtml(registrarName)}</strong></span>
        </div>
      </div>`;

        /* ── TWO COLUMN GRID ── */
        html += '<div class="result-grid" style="animation: fadeInUp 0.7s both;">';

        /* Card 1: Asosiy ma'lumotlar */
        html += `
      <div class="glass-card">
        <div class="card-header">
          <div class="card-icon">📋</div>
          <div class="card-title">Asosiy ma'lumotlar</div>
        </div>
        <div class="info-row">
          <span class="info-label">Domen nomi</span>
          <span class="info-value">${escapeHtml(info.domainName)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Registrator</span>
          <span class="info-value">${escapeHtml(registrarName)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Ro'yxatga olingan sana</span>
          <span class="info-value">${registered}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Yangilangan sana</span>
          <span class="info-value">${updated}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Amal qilish muddati</span>
          <span class="info-value">${expires}</span>
        </div>
        <div class="info-row">
          <span class="info-label">DNSSEC</span>
          <span class="info-value">${dnssec}</span>
        </div>
        ${info.port43 ? `<div class="info-row"><span class="info-label">WHOIS server</span><span class="info-value">${escapeHtml(info.port43)}</span></div>` : ''}
      </div>`;

        /* Card 2: Domen egasi */
        const registrant = info.entities.find(e => e.roles.includes('registrant'));
        html += `
      <div class="glass-card">
        <div class="card-header">
          <div class="card-icon">👤</div>
          <div class="card-title">Domen egasi</div>
        </div>
        <div class="info-row">
          <span class="info-label">Egasi</span>
          <span class="info-value">${renderVal(registrant?.name)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Tashkilot</span>
          <span class="info-value">${renderVal(registrant?.org)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Davlat</span>
          <span class="info-value">${renderVal(registrant?.country)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Manzil</span>
          <span class="info-value">${renderVal(registrant?.address)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Elektron pochta</span>
          <span class="info-value">${renderVal(registrant?.email)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Telefon</span>
          <span class="info-value">${renderVal(registrant?.phone)}</span>
        </div>
      </div>`;

        html += '</div>'; /* end .result-grid */

        /* ── STATUS CARD (full width) ── */
        html += `
      <div class="result-grid result-grid--full" style="animation: fadeInUp 0.8s both;">
        <div class="glass-card">
          <div class="card-header">
            <div class="card-icon">🛡️</div>
            <div class="card-title">Domen holati</div>
          </div>
          <div class="tags-wrap">
            ${info.status.length
                ? info.status.map(s => `<span class="tag">${escapeHtml(s)}</span>`).join('')
                : '<span class="info-value">—</span>'}
          </div>
        </div>
      </div>`;

        /* ── NAME SERVERS (full width) ── */
        html += `
      <div class="result-grid result-grid--full" style="animation: fadeInUp 0.85s both;">
        <div class="glass-card">
          <div class="card-header">
            <div class="card-icon">🖧</div>
            <div class="card-title">Nom serverlari (Name Servers)</div>
          </div>
          <div class="tags-wrap">
            ${info.nameservers.length
                ? info.nameservers.map(ns => `<span class="tag">${escapeHtml(ns)}</span>`).join('')
                : '<span class="info-value">—</span>'}
          </div>
        </div>
      </div>`;

        /* ── CONTACT ENTITIES ── */
        const otherEntities = info.entities.filter(e =>
            !e.roles.includes('registrar') &&
            (e.name || e.org || e.email || e.phone || e.address)
        );

        if (otherEntities.length > 0) {
            html += '<div class="result-grid" style="animation: fadeInUp 0.9s both;">';
            otherEntities.forEach(ent => {
                html += `
          <div class="glass-card">
            <div class="card-header">
              <div class="card-icon">${ent.roles.includes('technical') ? '🔧' : ent.roles.includes('administrative') ? '📋' : ent.roles.includes('abuse') ? '⚠️' : '👤'}</div>
              <div class="card-title">${roleLabel(ent.roles)}</div>
            </div>
            ${ent.name ? `<div class="info-row"><span class="info-label">Ism</span><span class="info-value">${renderVal(ent.name)}</span></div>` : ''}
            ${ent.org ? `<div class="info-row"><span class="info-label">Tashkilot</span><span class="info-value">${renderVal(ent.org)}</span></div>` : ''}
            ${ent.country ? `<div class="info-row"><span class="info-label">Davlat</span><span class="info-value">${renderVal(ent.country)}</span></div>` : ''}
            ${ent.address ? `<div class="info-row"><span class="info-label">Manzil</span><span class="info-value">${renderVal(ent.address)}</span></div>` : ''}
            ${ent.email ? `<div class="info-row"><span class="info-label">Pochta</span><span class="info-value">${renderVal(ent.email)}</span></div>` : ''}
            ${ent.phone ? `<div class="info-row"><span class="info-label">Telefon</span><span class="info-value">${renderVal(ent.phone)}</span></div>` : ''}
          </div>`;
            });
            html += '</div>';
        }

        /* ── PRIVACY NOTE ── */
        const allVals = [registrant?.name, registrant?.org, registrant?.email, registrant?.address];
        if (allVals.some(v => isPrivacy(v))) {
            html += `
        <div class="alert alert--warning" style="margin-top: 12px; animation: fadeInUp 1s both;">
          🔒 <strong>Maxfiylik izoh:</strong> Ba'zi ma'lumotlar WHOIS maxfiylik himoyasi 
          (Privacy Protection / GDPR) tufayli yashiringan. Bu registrator yoki domen egasi 
          tomonidan yoqilgan standart xizmatdir.
        </div>`;
        }

        /* ── RAW JSON TOGGLE ── */
        html += `
      <button class="expand-toggle" id="rawToggle" style="animation: fadeInUp 1.05s both;">
        <span>📄 To'liq RDAP javob (JSON)</span>
        <span class="expand-toggle__arrow">▼</span>
      </button>
      <div class="expand-content" id="rawContent">
        <pre class="raw-text" id="rawText"></pre>
      </div>`;

        res.innerHTML = html;

        /* Store raw JSON for toggle */
        document.getElementById('rawText').textContent = JSON.stringify(
            window.__lastRawData || {}, null, 2
        );

        /* Toggle handler */
        document.getElementById('rawToggle').addEventListener('click', function () {
            this.classList.toggle('open');
            document.getElementById('rawContent').classList.toggle('open');
        });

        /* Smooth scroll to results */
        setTimeout(() => {
            res.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
    }

    // ─────────────────────────────────────────────────────────
    // 11. ERROR RENDERING
    // ─────────────────────────────────────────────────────────
    function renderError(type, domain) {
        const res = document.getElementById('results');
        const messages = {
            INVALID: `⚠️ <strong>Noto'g'ri domen formati:</strong> «${escapeHtml(domain)}»<br>
                Iltimos, to'g'ri format kiriting, masalan: <code>google.com</code>, 
                <code>example.uz</code>, <code>github.io</code>`,
            NOT_FOUND: `❌ <strong>${escapeHtml(domain)}</strong> domeni topilmadi yoki ro'yxatga olinmagan.<br>
                  Domen nomini tekshirib, qayta urinib ko'ring.`,
            RATE_LIMIT: `⏳ <strong>So'rovlar limiti tugadi.</strong><br>
                   Iltimos, bir necha daqiqadan keyin qayta urinib ko'ring.`,
            NETWORK: `🌐 <strong>Tarmoq xatoligi</strong><br>
                Internet ulanishingizni tekshiring va qayta urinib ko'ring.`,
            ALL_APIS_FAILED: `🌐 <strong>Serverlar bilan bog'lanib bo'lmadi.</strong><br>
                Internet ulanishingizni tekshiring yoki keyinroq urinib ko'ring.`,
            EMPTY: `⚠️ Iltimos, domen nomini kiriting!`,
            UNKNOWN: `❌ <strong>Kutilmagan xatolik yuz berdi.</strong><br>
                Iltimos, qayta urinib ko'ring.`,
        };
        res.innerHTML = `<div class="alert alert--error" style="animation: fadeInUp 0.5s both;">${messages[type] || messages.UNKNOWN}</div>`;
        res.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // ─────────────────────────────────────────────────────────
    // 12. SEARCH HANDLER
    // ─────────────────────────────────────────────────────────
    const searchBtn = document.getElementById('searchBtn');
    const domainInput = document.getElementById('domainInput');
    const loader = document.getElementById('loaderOverlay');

    async function handleSearch() {
        const raw = domainInput.value;
        if (!raw.trim()) {
            renderError('EMPTY', '');
            return;
        }

        const domain = cleanDomain(raw);
        if (!validateDomain(domain)) {
            renderError('INVALID', raw);
            return;
        }

        /* Show loader */
        loader.classList.add('active');
        document.getElementById('results').innerHTML = '';

        try {
            const data = await fetchWhois(domain);
            window.__lastRawData = data;
            const info = parseRDAP(data);
            renderResults(info);
        } catch (err) {
            const msg = err.message || '';
            if (msg === 'NOT_FOUND') renderError('NOT_FOUND', domain);
            else if (msg === 'RATE_LIMIT') renderError('RATE_LIMIT', domain);
            else if (msg === 'ALL_APIS_FAILED') renderError('ALL_APIS_FAILED', domain);
            else if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('fetch'))
                renderError('NETWORK', domain);
            else renderError('UNKNOWN', domain);
        } finally {
            loader.classList.remove('active');
        }
    }

    searchBtn.addEventListener('click', handleSearch);
    domainInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // ─────────────────────────────────────────────────────────
    // 13. SMOOTH ANCHOR LINKS
    // ─────────────────────────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // ─────────────────────────────────────────────────────────
    // 14. CSS KEYFRAMES (injected)
    // ─────────────────────────────────────────────────────────
    const style = document.createElement('style');
    style.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
    document.head.appendChild(style);

});
