(function () {
      'use strict';

      // Initialize Lucide icons safely
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }

      // =========================================================
      // 1. THEME ACCENT SWITCHER + MOBILE NAV + TOAST + COPY
      // =========================================================
      const root = document.documentElement;
      const themeColors = {
        cyan: { hex: '#22d3ee', rgb: '34, 211, 238', secondary: '#a855f7' },
        emerald: { hex: '#10b981', rgb: '16, 185, 129', secondary: '#22d3ee' },
        violet: { hex: '#a855f7', rgb: '168, 85, 247', secondary: '#f43f5e' }
      };
      let currentTheme = 'cyan';

      function applyTheme(name) {
        if (!themeColors[name]) return;
        currentTheme = name;
        if (name === 'cyan') root.removeAttribute('data-theme');
        else root.setAttribute('data-theme', name);
        try { localStorage.setItem('ak_theme', name); } catch (e) {}
        document.querySelectorAll('.theme-btn').forEach((btn) => {
          const active = btn.dataset.setTheme === name;
          btn.classList.toggle('ring-2', active);
          btn.classList.toggle('ring-white/80', active);
          btn.classList.toggle('opacity-50', !active);
        });
      }

      try {
        const saved = localStorage.getItem('ak_theme');
        if (saved && themeColors[saved]) applyTheme(saved);
      } catch (e) {}

      document.querySelectorAll('.theme-btn').forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.setTheme));
      });

      const mobileMenuBtn = document.getElementById('mobile-menu-btn');
      const mobileMenu = document.getElementById('mobile-menu');
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
      document.querySelectorAll('.mobile-link').forEach((link) => {
        link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
      });

      let toastTimer = null;
      function showToast(msg) {
        const toast = document.getElementById('toast');
        document.getElementById('toast-msg').textContent = msg;
        toast.classList.remove('translate-y-20', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.add('translate-y-20', 'opacity-0');
          toast.classList.remove('translate-y-0', 'opacity-100');
        }, 2200);
      }

      function copyText(text, label) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            showToast(label + ' copied: ' + text);
          }).catch(() => fallbackCopy(text, label));
        } else {
          fallbackCopy(text, label);
        }
      }
      function fallbackCopy(text, label) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); showToast(label + ' copied: ' + text); } catch (e) {}
        document.body.removeChild(ta);
      }

      document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          copyText(btn.dataset.copy, btn.dataset.label || 'Value');
        });
      });

      // =========================================================
      // 2. HERO SCRAMBLE TEXT + TYPING ROLE CYCLE + SCROLL REVEAL
      // =========================================================
      const nameEl = document.getElementById('scramble-name');
      const finalName = 'Ayush Kumar';
      function buildKineticName() {
        nameEl.innerHTML = '';
        Array.from(finalName).forEach((ch, i) => {
          const span = document.createElement('span');
          if (ch === ' ') {
            span.innerHTML = '&nbsp;';
            span.className = 'inline-block w-3 sm:w-4';
          } else {
            span.textContent = ch;
            span.className = 'hero-letter';
            span.style.animationDelay = (i * 55) + 'ms, ' + (i * -180) + 'ms';
          }
          nameEl.appendChild(span);
        });
      }
      function triggerNameScan() {
        nameEl.classList.remove('scanning');
        void nameEl.offsetWidth;
        nameEl.classList.add('scanning');
      }
      buildKineticName();
      setTimeout(triggerNameScan, 780);
      nameEl.addEventListener('click', () => {
        buildKineticName();
        setTimeout(triggerNameScan, 450);
      });

      const roles = [
        'Full-Stack MERN Developer',
        'Distributed Systems Builder (UFDS)',
        'C++ & 250+ DSA Problem Solver',
        '2x Hackathon Finalist'
      ];
      const typedEl = document.getElementById('typed-role');
      let rIdx = 0, cIdx = roles[0].length, deleting = true;
      setInterval(() => {
        const current = roles[rIdx];
        if (!deleting) {
          cIdx++;
          typedEl.textContent = current.slice(0, cIdx);
          if (cIdx >= current.length) deleting = true;
        } else {
          cIdx--;
          typedEl.textContent = current.slice(0, Math.max(0, cIdx));
          if (cIdx <= 0) {
            deleting = false;
            rIdx = (rIdx + 1) % roles.length;
          }
        }
      }, 90);

      // Scroll reveal observer
      const revealEls = document.querySelectorAll('.reveal');
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        revealEls.forEach((el) => io.observe(el));
      } else {
        revealEls.forEach((el) => el.classList.add('visible'));
      }

      // =========================================================
      // 3. HERO INTERACTIVE DISTRIBUTED MESH CANVAS
      // =========================================================
      const meshCanvas = document.getElementById('mesh-canvas');
      const mCtx = meshCanvas.getContext('2d');
      const meshHud = document.getElementById('mesh-hud');
      let meshRunning = true;
      let meshRaf = null;
      let meshNodes = [];
      let meshPackets = [];
      let totalPackets = 0;
      const mouse = { x: -999, y: -999 };

      function initMesh() {
        const rect = meshCanvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        meshCanvas.width = rect.width * dpr;
        meshCanvas.height = rect.height * dpr;
        mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = rect.width < 640 ? 24 : 44;
        meshNodes = [];
        for (let i = 0; i < count; i++) {
          meshNodes.push({
            x: Math.random() * rect.width,
            y: Math.random() * rect.height,
            vx: (Math.random() - 0.5) * 0.55,
            vy: (Math.random() - 0.5) * 0.55,
            r: 1.8 + Math.random() * 1.8
          });
        }
      }

      function spawnMeshPacket(burstCount) {
        const w = meshCanvas.parentElement.clientWidth;
        const h = meshCanvas.parentElement.clientHeight;
        for (let k = 0; k < burstCount; k++) {
          if (meshNodes.length < 2) return;
          const a = meshNodes[Math.floor(Math.random() * meshNodes.length)];
          let best = null, bestDist = 220;
          for (let j = 0; j < meshNodes.length; j++) {
            const b = meshNodes[j];
            if (b === a) continue;
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < bestDist && d > 35) { bestDist = d; best = b; }
          }
          if (best) {
            meshPackets.push({ a, b: best, t: 0, speed: 0.018 + Math.random() * 0.02 });
            totalPackets++;
          }
        }
        if (meshPackets.length > 90) meshPackets.splice(0, meshPackets.length - 90);
        if (meshHud) meshHud.textContent = 'NODES: ' + meshNodes.length + ' • PACKETS: ' + totalPackets;
      }

      function drawMesh() {
        const w = meshCanvas.parentElement.clientWidth;
        const h = meshCanvas.parentElement.clientHeight;
        mCtx.clearRect(0, 0, w, h);

        const col = themeColors[currentTheme];
        const linkDist = w < 640 ? 110 : 145;

        for (let i = 0; i < meshNodes.length; i++) {
          const n = meshNodes[i];
          if (meshRunning) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;

            const dx = n.x - mouse.x;
            const dy = n.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 110 && dist > 1) {
              n.x += (dx / dist) * 1.1;
              n.y += (dy / dist) * 1.1;
            }
          }

          for (let j = i + 1; j < meshNodes.length; j++) {
            const m = meshNodes[j];
            const d = Math.hypot(n.x - m.x, n.y - m.y);
            if (d < linkDist) {
              const alpha = (1 - d / linkDist) * 0.25;
              mCtx.strokeStyle = 'rgba(' + col.rgb + ',' + alpha.toFixed(3) + ')';
              mCtx.lineWidth = 1;
              mCtx.beginPath();
              mCtx.moveTo(n.x, n.y);
              mCtx.lineTo(m.x, m.y);
              mCtx.stroke();
            }
          }

          mCtx.fillStyle = 'rgba(' + col.rgb + ', 0.72)';
          mCtx.beginPath();
          mCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          mCtx.fill();
        }

        if (meshRunning && Math.random() < 0.09) spawnMeshPacket(1);

        for (let i = meshPackets.length - 1; i >= 0; i--) {
          const p = meshPackets[i];
          if (meshRunning) p.t += p.speed;
          if (p.t >= 1) { meshPackets.splice(i, 1); continue; }
          const px = p.a.x + (p.b.x - p.a.x) * p.t;
          const py = p.a.y + (p.b.y - p.a.y) * p.t;

          mCtx.fillStyle = '#ffffff';
          mCtx.shadowColor = col.hex;
          mCtx.shadowBlur = 10;
          mCtx.beginPath();
          mCtx.arc(px, py, 2.6, 0, Math.PI * 2);
          mCtx.fill();
          mCtx.shadowBlur = 0;
        }

        meshRaf = requestAnimationFrame(drawMesh);
      }

      meshCanvas.addEventListener('mousemove', (e) => {
        const r = meshCanvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      });
      meshCanvas.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });

      document.getElementById('burst-btn').addEventListener('click', () => {
        spawnMeshPacket(18);
        showToast('Dispatched 18 mesh telemetry packets');
      });
      document.getElementById('mesh-toggle-btn').addEventListener('click', (e) => {
        meshRunning = !meshRunning;
        e.currentTarget.textContent = meshRunning ? 'Pause Mesh' : 'Resume Mesh';
      });

      // =========================================================
      // 4. INTERACTIVE CLI TERMINAL
      // =========================================================
      const cliOutput = document.getElementById('cli-output');
      const cliInput = document.getElementById('cli-input');
      const cliResponses = {
        help: 'Commands: <span class="text-white">whoami</span>, <span class="text-white">projects</span>, <span class="text-white">ufds</span>, <span class="text-white">sahakargig</span>, <span class="text-white">skills</span>, <span class="text-white">education</span>, <span class="text-white">contact</span>, <span class="text-white">clear</span>',
        whoami: 'Ayush Kumar — 3rd-Year B.Tech CSE @ Galgotias University (CGPA 7.7/10, Expected 2028). 2x Hackathon Finalist &amp; 250+ DSA questions solved across platforms.',
        projects: '1) <span class="text-cyan-300">UFDS</span> (Nov 2026–Present): Multi-cloud ChaCha20-Poly1305 + 4+1 erasure coding.<br/>2) <span class="text-emerald-300">SahakarGig</span> (Aug 2026–Present): Worker-first cooperative gig marketplace (88% payout).',
        ufds: '<span class="text-cyan-300">Unified File Distribution System</span>: Encrypts files with ChaCha20-Poly1305, splits into 4 data + 1 parity shards across S3-compatible providers, tracks metadata in MongoDB. Live: <a href="https://storvex.onrender.com/" target="_blank" rel="noopener noreferrer" class="underline text-cyan-300">storvex.onrender.com</a>',
        sahakargig: '<span class="text-emerald-300">SahakarGig</span>: 4 role portals, proximity fair job rotation, OTP + voice alerts, 88% worker payout, 5% overhead. Live: <a href="https://sahakar-gig-platform.vercel.app/" target="_blank" rel="noopener noreferrer" class="underline text-emerald-300">sahakar-gig-platform.vercel.app</a>',
        skills: 'Languages: C++, JavaScript | Frontend: HTML, CSS, React 18 | Stack: MERN (MongoDB, Express.js, React, Node.js) | Core: DSA, OOPs, Basic DBMS.',
        education: 'Galgotias University, Greater Noida — B.Tech CSE (Expected 2028) &bull; CGPA: 7.7/10. Certificates: Java for Beginners &amp; OOP (GUVI).',
        contact: 'Email: ayush3014.27@gmail.com | Phone: +91-9076874778 | GitHub: Ayush-7894-301 | LinkedIn: ayush-kumar-52b03a316 | Codolio: <a href="https://codolio.com/profile/Ayush@7440" target="_blank" rel="noopener noreferrer" class="underline text-emerald-300">Ayush@7440</a>'
      };

      function runCliCommand(raw) {
        const cmd = raw.trim().toLowerCase();
        if (!cmd) return;
        if (cmd === 'clear') {
          cliOutput.innerHTML = '<div class="text-slate-500">Terminal cleared. Type <span class="text-white">help</span> for commands.</div>';
          return;
        }
        const cmdRow = document.createElement('div');
        cmdRow.innerHTML = '<span class="accent-text">➜</span> <span class="text-white"></span>';
        cmdRow.querySelector('.text-white').textContent = raw;
        cliOutput.appendChild(cmdRow);

        const resRow = document.createElement('div');
        resRow.className = 'pl-3 text-slate-300';
        resRow.innerHTML = cliResponses[cmd] || ('Command not found: <span class="text-rose-400">' + cmd.replace(/</g, '&lt;') + '</span>. Type <span class="text-white">help</span>.');
        cliOutput.appendChild(resRow);
        cliOutput.scrollTop = cliOutput.scrollHeight;
      }

      document.getElementById('cli-form').addEventListener('submit', (e) => {
        e.preventDefault();
        runCliCommand(cliInput.value);
        cliInput.value = '';
      });
      document.getElementById('cli-clear-btn').addEventListener('click', () => runCliCommand('clear'));
      document.querySelectorAll('.cli-chip').forEach((chip) => {
        chip.addEventListener('click', () => runCliCommand(chip.dataset.cmd));
      });

      // Project Tab Filter
      document.querySelectorAll('.proj-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.projectTab;
          document.querySelectorAll('.proj-tab').forEach((t) => {
            const active = t === tab;
            t.classList.toggle('bg-slate-800', active);
            t.classList.toggle('text-white', active);
            t.classList.toggle('text-slate-400', !active);
          });
          document.getElementById('card-ufds').classList.toggle('hidden', target === 'sahakargig');
          document.getElementById('card-sahakargig').classList.toggle('hidden', target === 'ufds');
          setTimeout(() => { resizeUfds(); resizeGig(); }, 40);
        });
      });

      // =========================================================
      // 5. LAB #1 — UFDS 4+1 ERASURE CODING + CHACHA20 SIMULATOR
      // =========================================================
      const ufdsCanvas = document.getElementById('ufds-canvas');
      const uCtx = ufdsCanvas.getContext('2d');
      const ufdsStatus = document.getElementById('ufds-status');
      const ufdsCryptoTag = document.getElementById('ufds-crypto-tag');
      const ufdsNodes = [
        { id: 0, name: 'S3-Node-A', shard: 'D1', online: true, hasShard: true, isParity: false, x: 0, y: 0 },
        { id: 1, name: 'S3-Node-B', shard: 'D2', online: true, hasShard: true, isParity: false, x: 0, y: 0 },
        { id: 2, name: 'S3-Node-C', shard: 'D3', online: true, hasShard: true, isParity: false, x: 0, y: 0 },
        { id: 3, name: 'S3-Node-D', shard: 'D4', online: true, hasShard: true, isParity: false, x: 0, y: 0 },
        { id: 4, name: 'S3-Node-E', shard: 'P1', online: true, hasShard: true, isParity: true, x: 0, y: 0 }
      ];
      let ufdsPulses = [];
      let ufdsPhase = 'idle'; // idle | encrypting | distributing | recovering | failed
      let ufdsPhaseTimer = 0;

      function randomHex(len) {
        let s = '';
        const h = '0123456789abcdef';
        for (let i = 0; i < len; i++) s += h[Math.floor(Math.random() * 16)];
        return s;
      }

      function updateUfdsStatus() {
        const onlineCount = ufdsNodes.filter((n) => n.online).length;
        if (onlineCount === 5) {
          ufdsStatus.textContent = 'HEALTHY • 5/5 S3 NODES ONLINE';
          ufdsStatus.className = 'font-mono text-xs px-3 py-1 rounded-full bg-slate-900 border border-emerald-500/40 text-emerald-400';
        } else if (onlineCount === 4) {
          ufdsStatus.textContent = 'DEGRADED • 4/5 ONLINE (PARITY RECOVERY READY)';
          ufdsStatus.className = 'font-mono text-xs px-3 py-1 rounded-full bg-slate-900 border border-amber-500/40 text-amber-300';
        } else {
          ufdsStatus.textContent = 'CRITICAL • ' + onlineCount + '/5 ONLINE (NEED ≥4 SHARDS)';
          ufdsStatus.className = 'font-mono text-xs px-3 py-1 rounded-full bg-slate-900 border border-rose-500/40 text-rose-400';
        }

        document.querySelectorAll('.ufds-node-btn').forEach((btn) => {
          const idx = Number(btn.dataset.node);
          const node = ufdsNodes[idx];
          const dot = btn.querySelector('.node-dot');
          const sub = btn.querySelector('div:last-child');
          btn.classList.toggle('border-rose-500/60', !node.online);
          btn.classList.toggle('bg-rose-950/30', !node.online);
          btn.classList.toggle('border-emerald-500/40', node.online && !node.isParity);
          btn.classList.toggle('border-purple-500/40', node.online && node.isParity);
          dot.className = 'node-dot w-2 h-2 rounded-full ' + (node.online ? 'bg-emerald-400' : 'bg-rose-500');
          sub.textContent = (node.isParity ? 'Parity ' : 'Shard ') + node.shard + ' • ' + (node.online ? 'Online' : 'OFFLINE');
        });
      }

      function toggleUfdsNode(idx) {
        ufdsNodes[idx].online = !ufdsNodes[idx].online;
        updateUfdsStatus();
        showToast(ufdsNodes[idx].name + (ufdsNodes[idx].online ? ' restored online' : ' simulated OFFLINE'));
      }

      document.querySelectorAll('.ufds-node-btn').forEach((btn) => {
        btn.addEventListener('click', () => toggleUfdsNode(Number(btn.dataset.node)));
      });

      function resizeUfds() {
        const rect = ufdsCanvas.getBoundingClientRect();
        if (!rect.width) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ufdsCanvas.width = rect.width * dpr;
        ufdsCanvas.height = rect.height * dpr;
        uCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function triggerUfdsDistribute() {
        const fileInfo = document.getElementById('ufds-file-select').value.split('|')[0];
        ufdsPhase = 'distributing';
        ufdsPhaseTimer = 120;
        ufdsCryptoTag.textContent = 'ChaCha20-Poly1305 • MAC: 0x' + randomHex(8);
        ufdsPulses = [];
        ufdsNodes.forEach((n, i) => {
          if (n.online) {
            ufdsPulses.push({ dir: 'out', nodeIdx: i, t: -i * 0.08, color: n.isParity ? '#a855f7' : themeColors[currentTheme].hex });
          }
        });
        showToast('Encrypting & splitting ' + fileInfo + ' across S3 nodes');
      }

      function triggerUfdsRecover() {
        const online = ufdsNodes.filter((n) => n.online);
        if (online.length < 4) {
          ufdsPhase = 'failed';
          ufdsPhaseTimer = 90;
          ufdsCryptoTag.textContent = 'RECOVERY BLOCKED • NEED AT LEAST 4 OF 5 SHARDS';
          showToast('Restore at least 4 nodes to recover via 4+1 erasure coding');
          return;
        }
        ufdsPhase = 'recovering';
        ufdsPhaseTimer = 120;
        const usedParity = online.length === 4;
        ufdsCryptoTag.textContent = usedParity
          ? 'PARITY REBUILD (4+1) • 0% DATA LOSS • VERIFIED'
          : '4 DATA SHARDS FETCHED • POLY1305 CHECKSUM OK';
        ufdsPulses = [];
        ufdsNodes.forEach((n, i) => {
          if (n.online) {
            ufdsPulses.push({ dir: 'in', nodeIdx: i, t: -i * 0.07, color: n.isParity ? '#a855f7' : '#10b981' });
          }
        });
        showToast(usedParity ? 'Rebuilt missing shard via Parity P1!' : 'Verified & decrypted file from S3 shards');
      }

      document.getElementById('ufds-distribute-btn').addEventListener('click', triggerUfdsDistribute);
      document.getElementById('ufds-recover-btn').addEventListener('click', triggerUfdsRecover);

      ufdsCanvas.addEventListener('click', (e) => {
        const rect = ufdsCanvas.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        for (let i = 0; i < ufdsNodes.length; i++) {
          const n = ufdsNodes[i];
          if (Math.hypot(cx - n.x, cy - n.y) < 28) {
            toggleUfdsNode(i);
            return;
          }
        }
      });

      function drawRoundedBox(ctx, x, y, w, h, r, fill, stroke) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      let ufdsTick = 0;
      function drawUfds() {
        const w = ufdsCanvas.clientWidth;
        const h = ufdsCanvas.clientHeight;
        if (w > 0 && h > 0) {
          uCtx.clearRect(0, 0, w, h);
          ufdsTick++;
          if (ufdsPhaseTimer > 0) ufdsPhaseTimer--;
          else ufdsPhase = 'idle';

          const col = themeColors[currentTheme];
          const compact = w < 540;

          // Stage positions
          const srcX = compact ? w * 0.13 : w * 0.12;
          const encX = compact ? w * 0.37 : w * 0.35;
          const ecX = compact ? w * 0.61 : w * 0.58;
          const s3X = compact ? w * 0.87 : w * 0.85;
          const midY = h * 0.46;

          // Update S3 node coords
          const topPad = 30;
          const spanY = h - 78;
          ufdsNodes.forEach((n, i) => {
            n.x = s3X;
            n.y = topPad + (spanY / 4) * i;
          });

          // Connector lines: File -> ChaCha20 -> 4+1 Encoder
          uCtx.strokeStyle = 'rgba(148,163,184,0.28)';
          uCtx.lineWidth = 2;
          uCtx.beginPath();
          uCtx.moveTo(srcX + 38, midY);
          uCtx.lineTo(encX - 42, midY);
          uCtx.moveTo(encX + 42, midY);
          uCtx.lineTo(ecX - 42, midY);
          uCtx.stroke();

          // Connector lines: 4+1 Encoder -> 5 S3 Nodes
          ufdsNodes.forEach((n) => {
            uCtx.beginPath();
            uCtx.moveTo(ecX + 42, midY);
            uCtx.bezierCurveTo(ecX + 90, midY, n.x - 80, n.y, n.x - 36, n.y);
            uCtx.strokeStyle = n.online
              ? (n.isParity ? 'rgba(168,85,247,0.38)' : 'rgba(' + col.rgb + ',0.32)')
              : 'rgba(244,63,94,0.25)';
            uCtx.setLineDash(n.online ? [] : [4, 4]);
            uCtx.stroke();
            uCtx.setLineDash([]);
          });

          // MongoDB Metadata Node under 4+1 Encoder
          const dbY = h - 54;
          uCtx.beginPath();
          uCtx.moveTo(ecX, midY + 26);
          uCtx.lineTo(ecX, dbY - 16);
          uCtx.strokeStyle = 'rgba(16,185,129,0.4)';
          uCtx.stroke();

          drawRoundedBox(uCtx, ecX - 58, dbY - 16, 116, 30, 8, '#0b1426', 'rgba(16,185,129,0.55)');
          uCtx.fillStyle = '#34d399';
          uCtx.font = '600 10px "JetBrains Mono", monospace';
          uCtx.textAlign = 'center';
          uCtx.fillText('MongoDB Metadata', ecX, dbY + 3);

          // Draw File Box
          const fileName = document.getElementById('ufds-file-select').value.split('|')[0];
          drawRoundedBox(uCtx, srcX - 42, midY - 26, 84, 52, 10, '#0f172a', 'rgba(148,163,184,0.45)');
          uCtx.fillStyle = '#f8fafc';
          uCtx.font = '600 11px "JetBrains Mono", monospace';
          uCtx.fillText('INPUT FILE', srcX, midY - 4);
          uCtx.fillStyle = '#94a3b8';
          uCtx.font = '10px "JetBrains Mono", monospace';
          uCtx.fillText(fileName.slice(0, 11), srcX, midY + 13);

          // Draw ChaCha20-Poly1305 Box
          const encActive = ufdsPhase === 'distributing' || ufdsPhase === 'recovering';
          drawRoundedBox(uCtx, encX - 46, midY - 28, 92, 56, 10, '#0f172a', encActive ? col.hex : 'rgba(' + col.rgb + ',0.5)');
          uCtx.fillStyle = col.hex;
          uCtx.font = '700 10.5px "JetBrains Mono", monospace';
          uCtx.fillText('ChaCha20', encX, midY - 5);
          uCtx.fillStyle = '#cbd5e1';
          uCtx.font = '10px "JetBrains Mono", monospace';
          uCtx.fillText('Poly1305', encX, midY + 11);

          // Draw 4+1 Erasure Coding Box
          drawRoundedBox(uCtx, ecX - 46, midY - 28, 92, 56, 10, '#0f172a', 'rgba(168,85,247,0.65)');
          uCtx.fillStyle = '#c084fc';
          uCtx.font = '700 11px "JetBrains Mono", monospace';
          uCtx.fillText('4+1 ERASURE', ecX, midY - 5);
          uCtx.fillStyle = '#cbd5e1';
          uCtx.font = '10px "JetBrains Mono", monospace';
          uCtx.fillText('4 Data + 1 Par', ecX, midY + 11);

          // Draw 5 S3 Cloud Nodes
          ufdsNodes.forEach((n) => {
            const border = !n.online ? '#f43f5e' : (n.isParity ? '#a855f7' : '#10b981');
            const bg = !n.online ? 'rgba(136,19,55,0.28)' : '#0f172a';
            drawRoundedBox(uCtx, n.x - 40, n.y - 17, 80, 34, 8, bg, border);
            uCtx.fillStyle = n.online ? '#f8fafc' : '#fda4af';
            uCtx.font = '600 10px "JetBrains Mono", monospace';
            uCtx.fillText(n.name, n.x, n.y - 2);
            uCtx.fillStyle = n.online ? (n.isParity ? '#c084fc' : '#34d399') : '#fb7185';
            uCtx.font = '9.5px "JetBrains Mono", monospace';
            uCtx.fillText(n.online ? ('SHARD ' + n.shard) : 'OFFLINE', n.x, n.y + 11);
          });

          // Animate active shard pulses
          for (let i = ufdsPulses.length - 1; i >= 0; i--) {
            const p = ufdsPulses[i];
            p.t += 0.018;
            if (p.t > 1.05) { ufdsPulses.splice(i, 1); continue; }
            if (p.t < 0) continue;
            const n = ufdsNodes[p.nodeIdx];
            const t = p.dir === 'out' ? p.t : (1 - p.t);
            let px, py;
            if (t < 0.4) {
              const lt = t / 0.4;
              px = srcX + (ecX - srcX) * lt;
              py = midY;
            } else {
              const lt = (t - 0.4) / 0.6;
              const u = 1 - lt;
              const x0 = ecX + 42, y0 = midY;
              const x1 = ecX + 90, y1 = midY;
              const x2 = n.x - 80, y2 = n.y;
              const x3 = n.x - 36, y3 = n.y;
              px = u*u*u*x0 + 3*u*u*lt*x1 + 3*u*lt*lt*x2 + lt*lt*lt*x3;
              py = u*u*u*y0 + 3*u*u*lt*y1 + 3*u*lt*lt*y2 + lt*lt*lt*y3;
            }
            uCtx.fillStyle = '#ffffff';
            uCtx.shadowColor = p.color;
            uCtx.shadowBlur = 12;
            uCtx.beginPath();
            uCtx.arc(px, py, 4.2, 0, Math.PI * 2);
            uCtx.fill();
            uCtx.shadowBlur = 0;
          }

          // Ambient heartbeat packet on idle
          if (ufdsPhase === 'idle' && ufdsTick % 75 === 0) {
            const onlineNodes = ufdsNodes.filter((n) => n.online);
            if (onlineNodes.length) {
              const pick = onlineNodes[Math.floor(Math.random() * onlineNodes.length)];
              ufdsPulses.push({ dir: 'out', nodeIdx: pick.id, t: 0, color: pick.isParity ? '#a855f7' : col.hex });
            }
          }
        }
        requestAnimationFrame(drawUfds);
      }

      // =========================================================
      // 6. LAB #2 — SAHAKARGIG FAIR ROTATION RADAR + PAYOUT
      // =========================================================
      const gigCanvas = document.getElementById('gig-canvas');
      const gCtx = gigCanvas.getContext('2d');
      const gigOtpBanner = document.getElementById('gig-otp-banner');
      let gigFairMode = true;
      let gigSweep = 0;
      const gigWorkers = [
        { name: 'W1 (Raju)', angle: 0.5, dist: 0.48, rating: 4.9, jobs: 1 },
        { name: 'W2 (Meena)', angle: 1.7, dist: 0.55, rating: 4.7, jobs: 1 },
        { name: 'W3 (Imran)', angle: 2.8, dist: 0.50, rating: 4.8, jobs: 1 },
        { name: 'W4 (Sunita)', angle: 4.1, dist: 0.58, rating: 4.6, jobs: 1 },
        { name: 'W5 (Vikram)', angle: 5.3, dist: 0.44, rating: 4.9, jobs: 1 }
      ];
      let activeDispatch = { workerIdx: 0, progress: 1, otp: '4829' };

      function resizeGig() {
        const rect = gigCanvas.getBoundingClientRect();
        if (!rect.width) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        gigCanvas.width = rect.width * dpr;
        gigCanvas.height = rect.height * dpr;
        gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function dispatchGigJob() {
        let chosen = 0;
        if (gigFairMode) {
          // Fair rotation: pick worker with lowest job count (tie-break by closest distance)
          let bestScore = Infinity;
          gigWorkers.forEach((w, i) => {
            const score = w.jobs * 10 + w.dist;
            if (score < bestScore) { bestScore = score; chosen = i; }
          });
        } else {
          // Conventional monopoly: always goes to top-rated W1
          chosen = 0;
        }
        gigWorkers[chosen].jobs++;
        const otp = String(Math.floor(1000 + Math.random() * 9000));
        activeDispatch = { workerIdx: chosen, progress: 0, otp };
        gigOtpBanner.textContent = 'OTP #' + otp + ' → ' + gigWorkers[chosen].name + ' • VOICE ALERT SENT';
      }

      document.getElementById('gig-dispatch-btn').addEventListener('click', dispatchGigJob);
      document.getElementById('gig-mode-btn').addEventListener('click', (e) => {
        gigFairMode = !gigFairMode;
        e.currentTarget.textContent = gigFairMode ? 'Mode: Fair Rotation' : 'Mode: Monopoly (Old)';
        e.currentTarget.classList.toggle('text-rose-300', !gigFairMode);
        showToast(gigFairMode ? 'Switched to SahakarGig Fair Rotation' : 'Simulating Conventional Platform Monopoly');
      });

      function drawGig() {
        const w = gigCanvas.clientWidth;
        const h = gigCanvas.clientHeight;
        if (w > 0 && h > 0) {
          gCtx.clearRect(0, 0, w, h);
          const cx = w / 2;
          const cy = h / 2 + 6;
          const maxR = Math.min(w, h) * 0.41;

          // Radar rings
          [0.35, 0.68, 1.0].forEach((f) => {
            gCtx.beginPath();
            gCtx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
            gCtx.strokeStyle = 'rgba(16,185,129,0.18)';
            gCtx.lineWidth = 1;
            gCtx.stroke();
          });

          // Sweeping radar cone
          gigSweep = (gigSweep + 0.025) % (Math.PI * 2);
          gCtx.beginPath();
          gCtx.moveTo(cx, cy);
          gCtx.arc(cx, cy, maxR, gigSweep, gigSweep + 0.45);
          gCtx.closePath();
          gCtx.fillStyle = gigFairMode ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)';
          gCtx.fill();

          // Center job request pin
          gCtx.beginPath();
          gCtx.arc(cx, cy, 8, 0, Math.PI * 2);
          gCtx.fillStyle = '#f8fafc';
          gCtx.fill();
          gCtx.fillStyle = '#94a3b8';
          gCtx.font = '600 9.5px "JetBrains Mono", monospace';
          gCtx.textAlign = 'center';
          gCtx.fillText('JOB PIN', cx, cy + 20);

          // Workers
          gigWorkers.forEach((wk, i) => {
            const wx = cx + Math.cos(wk.angle) * maxR * wk.dist * 1.45;
            const wy = cy + Math.sin(wk.angle) * maxR * wk.dist * 1.35;
            const isTarget = i === activeDispatch.workerIdx;

            if (isTarget && activeDispatch.progress < 1) {
              activeDispatch.progress = Math.min(1, activeDispatch.progress + 0.03);
            }

            if (isTarget) {
              gCtx.beginPath();
              gCtx.moveTo(cx, cy);
              gCtx.lineTo(cx + (wx - cx) * activeDispatch.progress, cy + (wy - cy) * activeDispatch.progress);
              gCtx.strokeStyle = gigFairMode ? '#34d399' : '#fb7185';
              gCtx.lineWidth = 2;
              gCtx.stroke();
            }

            gCtx.beginPath();
            gCtx.arc(wx, wy, isTarget ? 8 : 6, 0, Math.PI * 2);
            gCtx.fillStyle = isTarget ? (gigFairMode ? '#10b981' : '#f43f5e') : '#1e293b';
            gCtx.fill();
            gCtx.strokeStyle = isTarget ? '#ffffff' : '#64748b';
            gCtx.lineWidth = 1.5;
            gCtx.stroke();

            gCtx.fillStyle = '#e2e8f0';
            gCtx.font = '600 10px "JetBrains Mono", monospace';
            gCtx.fillText(wk.name, wx, wy - 12);
            gCtx.fillStyle = '#94a3b8';
            gCtx.font = '9.5px "JetBrains Mono", monospace';
            gCtx.fillText('Jobs: ' + wk.jobs, wx, wy + 18);
          });
        }
        requestAnimationFrame(drawGig);
      }

      // Payout Slider
      const gigSlider = document.getElementById('gig-amount-slider');
      function updatePayout() {
        const val = Number(gigSlider.value);
        document.getElementById('gig-job-val').textContent = '₹' + val.toLocaleString('en-IN');
        document.getElementById('gig-worker-pay').textContent = '₹' + Math.round(val * 0.88).toLocaleString('en-IN');
        document.getElementById('gig-overhead-pay').textContent = '₹' + Math.round(val * 0.05).toLocaleString('en-IN');
        document.getElementById('gig-reserve-pay').textContent = '₹' + Math.round(val * 0.07).toLocaleString('en-IN');
      }
      gigSlider.addEventListener('input', updatePayout);
      updatePayout();

      // 4 Role Portals
      const portalCopy = {
        worker: '<strong class="text-white">Worker Portal:</strong> Receives fair proximity-rotated job offers, voice-alert OTP handshakes, and instant 88% direct payout tracking.',
        customer: '<strong class="text-white">Customer Portal:</strong> Books verified local service workers with transparent pricing, live arrival status, and secure OTP job start/completion.',
        coop: '<strong class="text-white">Co-op Admin Portal:</strong> Governs cooperative policies, monitors the 5% overhead cap, and audits fair job distribution across local zones.',
        dispatch: '<strong class="text-white">Verification &amp; Dispatch Portal:</strong> Manages proximity queues, automated voice-alert OTP triggers, and dispute-free payout settlement.'
      };
      document.querySelectorAll('.portal-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.portal;
          document.querySelectorAll('.portal-btn').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('bg-emerald-500/20', active);
            b.classList.toggle('border-emerald-500/50', active);
            b.classList.toggle('text-emerald-200', active);
            b.classList.toggle('bg-slate-800/80', !active);
            b.classList.toggle('border-slate-700', !active);
            b.classList.toggle('text-slate-300', !active);
          });
          document.getElementById('portal-desc').innerHTML = portalCopy[key];
        });
      });

      // =========================================================
      // 7. SKILLS MATRIX (GROUNDED IN RESUME)
      // =========================================================
      const skillsData = [
        { name: 'C++', cat: 'languages', tag: 'Core Language', detail: '250+ DSA questions solved across different platforms; OOPs & algorithmic optimization.' },
        { name: 'JavaScript (ES6+)', cat: 'languages', tag: 'Core Language', detail: 'Async pipelines, React 18 UI state, and Node.js backend services.' },
        { name: 'MERN Stack', cat: 'web', tag: 'Full-Stack', detail: 'MongoDB, Express.js, React 18, Node.js powering UFDS & SahakarGig.' },
        { name: 'HTML5 & CSS3', cat: 'web', tag: 'Frontend', detail: 'Responsive layouts, accessible UI architecture, and modern styling.' },
        { name: 'Data Structures & Algorithms', cat: 'core', tag: 'CS Fundamentals', detail: 'Graphs, trees, DP, sorting, and complexity analysis.' },
        { name: 'OOPs & Basic DBMS', cat: 'core', tag: 'CS Fundamentals', detail: 'Object-oriented design (GUVI certified) and schema/metadata modeling.' },
        { name: 'Problem Solving & Teamwork', cat: 'soft', tag: 'Collaboration', detail: '2x Hackathon Finalist delivering end-to-end prototypes under pressure.' }
      ];

      const skillsGrid = document.getElementById('skills-grid');
      function renderSkills(cat) {
        const list = cat === 'all' ? skillsData : skillsData.filter((s) => s.cat === cat);
        skillsGrid.innerHTML = list.map((s) => `
          <div class="glass-card rounded-xl p-4 transition hover:-translate-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-semibold text-sm text-white">${s.name}</h3>
              <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 accent-text">${s.tag}</span>
            </div>
            <p class="text-xs text-slate-400 mt-2 leading-relaxed">${s.detail}</p>
          </div>
        `).join('');
      }
      renderSkills('all');

      document.querySelectorAll('.skill-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.skill-filter').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('bg-slate-800', active);
            b.classList.toggle('text-white', active);
            b.classList.toggle('bg-slate-900/70', !active);
            b.classList.toggle('text-slate-400', !active);
          });
          renderSkills(btn.dataset.skillCat);
        });
      });

      // =========================================================
      // 8. LIVE DSA SORTING VISUALIZER
      // =========================================================
      const sortBarsEl = document.getElementById('sort-bars');
      const sortOpsEl = document.getElementById('sort-ops');
      let sortArr = [];
      let sortRunning = false;
      let sortRunId = 0;

      function generateSortArray() {
        sortRunId++;
        sortRunning = false;
        sortArr = Array.from({ length: 24 }, () => Math.floor(15 + Math.random() * 85));
        sortOpsEl.textContent = 'OPS: 0';
        renderBars(sortArr, -1, -1);
      }

      function renderBars(arr, activeA, activeB, done) {
        sortBarsEl.innerHTML = arr.map((v, i) => {
          let bg = 'bg-slate-700';
          if (done) bg = 'bg-emerald-400';
          else if (i === activeA || i === activeB) bg = 'accent-bg';
          return `<div class="flex-1 rounded-t-sm transition-all duration-75 ${bg}" style="height:${v}%"></div>`;
        }).join('');
      }

      function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

      async function runSort() {
        if (sortRunning) return;
        const myId = ++sortRunId;
        sortRunning = true;
        let ops = 0;
        const algo = document.getElementById('sort-algo').value;
        const a = sortArr.slice();

        async function step(i, j) {
          if (myId !== sortRunId) throw new Error('cancelled');
          ops++;
          sortOpsEl.textContent = 'OPS: ' + ops;
          renderBars(a, i, j, false);
          await sleep(28);
        }

        try {
          if (algo === 'bubble') {
            for (let i = 0; i < a.length; i++) {
              for (let j = 0; j < a.length - i - 1; j++) {
                await step(j, j + 1);
                if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; }
              }
            }
          } else if (algo === 'quick') {
            async function qs(lo, hi) {
              if (lo >= hi) return;
              const pivot = a[hi];
              let i = lo;
              for (let j = lo; j < hi; j++) {
                await step(j, hi);
                if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
              }
              [a[i], a[hi]] = [a[hi], a[i]];
              await qs(lo, i - 1);
              await qs(i + 1, hi);
            }
            await qs(0, a.length - 1);
          } else {
            async function ms(l, r) {
              if (l >= r) return;
              const m = Math.floor((l + r) / 2);
              await ms(l, m);
              await ms(m + 1, r);
              const merged = [];
              let i = l, j = m + 1;
              while (i <= m && j <= r) {
                await step(i, j);
                if (a[i] <= a[j]) merged.push(a[i++]);
                else merged.push(a[j++]);
              }
              while (i <= m) merged.push(a[i++]);
              while (j <= r) merged.push(a[j++]);
              for (let k = 0; k < merged.length; k++) {
                a[l + k] = merged[k];
                await step(l + k, -1);
              }
            }
            await ms(0, a.length - 1);
          }
          sortArr = a;
          renderBars(a, -1, -1, true);
        } catch (err) {
          // Cancelled by shuffle
        } finally {
          if (myId === sortRunId) sortRunning = false;
        }
      }

      document.getElementById('sort-run-btn').addEventListener('click', runSort);
      document.getElementById('sort-shuffle-btn').addEventListener('click', generateSortArray);
      generateSortArray();

      // =========================================================
      // 8B. CERTIFICATE LIGHTBOX MODAL
      // =========================================================
      const certData = {
        java: {
          title: 'Java for Beginners — GUVI / HCL',
          meta: 'Issued May 17, 2025 • Valid Certificate ID: e1474V796WQ7737Af7',
          img: "assets/cert-java.jpg",
          verifyUrl: 'https://www.guvi.in/certificate?id=e1474V796WQ7737Af7'
        },
        oop: {
          title: 'Object-Oriented Programming — GUVI / HCL',
          meta: 'Issued May 17, 2025 • Valid Certificate ID: POI294Q1267247447v',
          img: "assets/cert-oop.jpg",
          verifyUrl: 'https://www.guvi.in/certificate?id=POI294Q1267247447v'
        }
      };

      const certModal = document.getElementById('cert-modal');
      const certModalTitle = document.getElementById('cert-modal-title');
      const certModalMeta = document.getElementById('cert-modal-meta');
      const certModalImg = document.getElementById('cert-modal-img');
      const certModalVerify = document.getElementById('cert-modal-verify');
      const certModalClose = document.getElementById('cert-modal-close');

      function openCertModal(key) {
        const c = certData[key];
        if (!c) return;
        certModalTitle.textContent = c.title;
        certModalMeta.textContent = c.meta;
        certModalImg.src = c.img;
        certModalImg.alt = c.title;
        certModalVerify.href = c.verifyUrl;
        certModal.classList.remove('hidden');
        certModal.classList.add('flex');
      }

      function closeCertModal() {
        certModal.classList.add('hidden');
        certModal.classList.remove('flex');
      }

      document.querySelectorAll('.cert-open-btn').forEach((btn) => {
        btn.addEventListener('click', () => openCertModal(btn.dataset.certKey));
      });
      certModalClose.addEventListener('click', closeCertModal);
      certModal.addEventListener('click', (e) => {
        if (e.target === certModal) closeCertModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !certModal.classList.contains('hidden')) closeCertModal();
      });

      // =========================================================
      // 9. INIT & RESIZE HANDLERS
      // =========================================================
      function handleResize() {
        initMesh();
        resizeUfds();
        resizeGig();
      }
      window.addEventListener('resize', handleResize);
      let loopsStarted = false;
      function boot() {
        handleResize();
        updateUfdsStatus();
        if (!loopsStarted) {
          loopsStarted = true;
          drawMesh();
          drawUfds();
          drawGig();
        }
      }
      window.addEventListener('load', boot);
      boot();
    })();
