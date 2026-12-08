        generateCardCanvas(options) {
            /* ── B2 라이트 페이퍼 (확정 시안) ──────────────────────────
               원칙: 배경은 옅게, 글자는 크게, 요소는 적게.
               작은 크기(300~96px)로 줄여도 제목·핵심 수치가 살아남도록
               정보 위계를 '제목 → 수치 → 인용 → 주소' 순으로 고정한다. */
            const isStory = options.ratio === '9:16';
            const W = 1080;
            const H = isStory ? 1920 : 1080;
            const canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext('2d');

            const FONT = "'Pretendard Variable','Pretendard','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
            const INK = '#0f172a';
            const SUB = '#64748b';
            const MUTE = '#94a3b8';
            const LINE = '#e2eefb';
            const ACC = '#0284c7';
            const ACC2 = '#6366f1';

            const roundRect = (x, y, w, h, r, fill, stroke, lw) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.arcTo(x + w, y, x + w, y + h, r);
                ctx.arcTo(x + w, y + h, x, y + h, r);
                ctx.arcTo(x, y + h, x, y, r);
                ctx.arcTo(x, y, x + w, y, r);
                ctx.closePath();
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
            };
            const wrap = (text, maxW, font) => {
                const out = [];
                ctx.save();
                ctx.font = font;
                String(text).split('\n').forEach((para) => {
                    if (!para) { out.push(''); return; }
                    let line = '';
                    for (const ch of para) {
                        if (ctx.measureText(line + ch).width > maxW && line) {
                            out.push(line);
                            line = ch;
                        } else {
                            line += ch;
                        }
                    }
                    if (line) out.push(line);
                });
                ctx.restore();
                return out;
            };
            const clampLines = (lines, max, maxW, font) => {
                const cut = lines.slice(0, max);
                if (lines.length > cut.length) {
                    let last = cut[cut.length - 1] || '';
                    ctx.save();
                    ctx.font = font;
                    while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
                    ctx.restore();
                    cut[cut.length - 1] = last + '…';
                }
                return cut;
            };

            /* 1) 배경 — 흰색 → 연한 하늘, 미세 격자 */
            const bg = ctx.createLinearGradient(0, 0, W, H);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(1, '#e9f4ff');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = 'rgba(15,23,42,.045)';
            for (let y = 16; y < H; y += 22) {
                for (let x = 16; x < W; x += 22) {
                    ctx.beginPath();
                    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            /* 2) 카드 본체 — 2겹 그림자 */
            const CARD_X = 40, CARD_Y = 40, CARD_W = W - 80, CARD_H = H - 80, CARD_R = 48;
            ctx.save();
            ctx.shadowColor = 'rgba(15,23,42,.10)';
            ctx.shadowBlur = 24;
            ctx.shadowOffsetY = 8;
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, '#ffffff');
            ctx.restore();
            ctx.save();
            ctx.shadowColor = 'rgba(2,132,199,.14)';
            ctx.shadowBlur = 60;
            ctx.shadowOffsetY = 22;
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, 'rgba(255,255,255,.001)');
            ctx.restore();
            roundRect(CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, null, LINE, 2);

            /* 3) 상단 그라디언트 띠 (카드 모서리에 맞춰 자름) */
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(CARD_X + CARD_R, CARD_Y);
            ctx.arcTo(CARD_X + CARD_W, CARD_Y, CARD_X + CARD_W, CARD_Y + CARD_H, CARD_R);
            ctx.arcTo(CARD_X + CARD_W, CARD_Y + CARD_H, CARD_X, CARD_Y + CARD_H, CARD_R);
            ctx.arcTo(CARD_X, CARD_Y + CARD_H, CARD_X, CARD_Y, CARD_R);
            ctx.arcTo(CARD_X, CARD_Y, CARD_X + CARD_W, CARD_Y, CARD_R);
            ctx.closePath();
            ctx.clip();
            const barG = ctx.createLinearGradient(CARD_X, 0, CARD_X + CARD_W, 0);
            barG.addColorStop(0, '#38bdf8');
            barG.addColorStop(0.45, '#0ea5e9');
            barG.addColorStop(1, ACC2);
            ctx.fillStyle = barG;
            ctx.fillRect(CARD_X, CARD_Y, CARD_W, 10);
            ctx.restore();

            /* 4) 브랜드 헤더 */
            const PAD_L = 88;
            const markY = CARD_Y + 52;
            const markG = ctx.createLinearGradient(PAD_L, markY, PAD_L + 88, markY + 88);
            markG.addColorStop(0, '#38bdf8');
            markG.addColorStop(1, ACC);
            roundRect(PAD_L, markY, 88, 88, 26, markG);
            ctx.fillStyle = '#ffffff';
            ctx.font = `800 46px ${FONT}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('T', PAD_L + 44, markY + 47);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = INK;
            ctx.font = `800 44px ${FONT}`;
            ctx.fillText('ToolBox', PAD_L + 112, markY + 40);
            ctx.fillStyle = SUB;
            ctx.font = `600 26px ${FONT}`;
            ctx.fillText('100+ 무료 도구', PAD_L + 112, markY + 78);

            if (options.badge) {
                ctx.font = `700 26px ${FONT}`;
                const bw = ctx.measureText(options.badge).width + 52;
                const bh = 56;
                const bx = CARD_X + CARD_W - PAD_L - bw;
                roundRect(bx, markY + 16, bw, bh, 28, '#eaf6ff', '#bae6fd', 2);
                ctx.fillStyle = '#0369a1';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(options.badge, bx + bw / 2, markY + 16 + bh / 2 + 1);
                ctx.textAlign = 'left';
                ctx.textBaseline = 'alphabetic';
            }

            /* 5) 제목 · 부제 */
            const CONTENT_W = CARD_W - PAD_L * 2;
            let y = markY + 176;
            const titleFont = `800 ${isStory ? 82 : 76}px ${FONT}`;
            const titleLines = clampLines(wrap(options.title || 'ToolBox 결과 카드', CONTENT_W, titleFont), 2, CONTENT_W, titleFont);
            ctx.fillStyle = INK;
            ctx.font = titleFont;
            titleLines.forEach((ln, i) => ctx.fillText(ln, PAD_L, y + i * (isStory ? 98 : 92)));
            y += (titleLines.length - 1) * (isStory ? 98 : 92);
            y += 62;

            if (options.subtitle) {
                const subFont = `600 34px ${FONT}`;
                const subLines = clampLines(wrap(options.subtitle, CONTENT_W, subFont), 2, CONTENT_W, subFont);
                ctx.fillStyle = SUB;
                ctx.font = subFont;
                subLines.forEach((ln, i) => ctx.fillText(ln, PAD_L, y + i * 46));
                y += (subLines.length - 1) * 46 + 54;
            }

            /* 6) 아래 밴드(QR·주소) 자리 확보 */
            const bandH = isStory ? 330 : 268;
            const bandTop = CARD_Y + CARD_H - bandH - 24;
            const contentBottom = bandTop - 28;

            const metrics = Array.isArray(options.metrics) ? options.metrics.slice(0, 3) : [];
            const tileH = 150;
            const RESERVE = 34;

            let blockTop = y;
            if (isStory) {
                const quoteFontTmp = `600 34px ${FONT}`;
                const qLinesTmp = options.quote ? wrap(options.quote, CONTENT_W - 96, quoteFontTmp).length : 0;
                const needH = (metrics.length ? tileH + 30 : 0) + (qLinesTmp ? Math.min(qLinesTmp, 8) * 52 + 96 : 0);
                blockTop = Math.max(y, y + Math.floor((contentBottom - y - needH) / 2));
            }

            /* 7) 핵심 수치 타일 */
            let cursor = blockTop;
            if (metrics.length) {
                const gap = 24;
                const tw = (CONTENT_W - gap * (metrics.length - 1)) / metrics.length;
                metrics.forEach((m, i) => {
                    const tx = PAD_L + i * (tw + gap);
                    roundRect(tx, cursor, tw, tileH, 28, '#f4f9ff', '#dbeafe', 2);
                    ctx.save();
                    ctx.textAlign = 'center';
                    ctx.fillStyle = SUB;
                    ctx.font = `600 26px ${FONT}`;
                    ctx.fillText(String(m.label || ''), tx + tw / 2, cursor + 54);
                    ctx.fillStyle = m.highlight ? ACC : '#0b2a4a';
                    ctx.font = `800 ${isStory ? 56 : 52}px ${FONT}`;
                    ctx.textBaseline = 'middle';
                    ctx.fillText(String(m.value || ''), tx + tw / 2, cursor + 104);
                    ctx.restore();
                });
                cursor += tileH + 30;
            }

            /* 8) 인용/본문 박스 */
            if (options.quote) {
                const qFont = `600 34px ${FONT}`;
                const qLH = 52;
                const boxPadY = 46;
                const availH = contentBottom - cursor;
                const maxLines = Math.max(2, Math.floor((availH - boxPadY * 2) / qLH));
                const lines = clampLines(wrap(options.quote, CONTENT_W - 96, qFont), maxLines, CONTENT_W - 96, qFont);
                const boxH = Math.min(availH, lines.length * qLH + boxPadY * 2);
                roundRect(PAD_L, cursor, CONTENT_W, boxH, 32, '#ffffff', LINE, 2);
                const accentG = ctx.createLinearGradient(0, cursor, 0, cursor + boxH);
                accentG.addColorStop(0, '#38bdf8');
                accentG.addColorStop(1, ACC2);
                roundRect(PAD_L, cursor + 24, 8, boxH - 48, 4, accentG);
                ctx.fillStyle = '#334155';
                ctx.font = qFont;
                lines.forEach((ln, i) => ctx.fillText(ln, PAD_L + 48, cursor + boxPadY + 40 + i * qLH));
                cursor += boxH + 24;
            } else if (!metrics.length) {
                ctx.fillStyle = MUTE;
                ctx.font = `600 30px ${FONT}`;
                ctx.fillText('결과를 이미지로 저장해 보세요', PAD_L, cursor + 40);
            }

            /* 9) QR · 주소 밴드 */
            const shareUrl = this.getShareUrl(options);
            const qrSize = isStory ? 168 : 156;
            const qrX = PAD_L;
            const qrY = bandTop + 12;
            roundRect(qrX, qrY, qrSize, qrSize, 24, '#ffffff', LINE, 2);
            const qrInner = qrSize - 28;
            const qrCv = this._qrCanvas(shareUrl, qrInner);
            if (qrCv) {
                ctx.drawImage(qrCv, qrX + 14, qrY + 14, qrInner, qrInner);
            } else {
                ctx.save();
                ctx.fillStyle = INK;
                ctx.font = `800 26px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('QR', qrX + qrSize / 2, qrY + qrSize / 2);
                ctx.restore();
            }

            const textX = qrX + qrSize + 40;
            const textMax = CARD_X + CARD_W - PAD_L - textX;
            const host = shareUrl.replace(/^https?:\/\//, '').split('/')[0];
            const pathRaw = shareUrl.replace(/^https?:\/\/[^/]+/, '').replace(/\/index\.html$/, '/').replace(/^\//, '');
            const pathLabel = pathRaw && pathRaw !== '/' ? pathRaw.replace(/\?r=.*$/, '') : '100+ 무료 도구';

            ctx.save();
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            let hostFont = 40;
            ctx.font = `800 ${hostFont}px ${FONT}`;
            while (ctx.measureText(host).width > textMax && hostFont > 22) {
                hostFont -= 2;
                ctx.font = `800 ${hostFont}px ${FONT}`;
            }
            ctx.fillStyle = '#0b2a4a';
            ctx.fillText(host, textX, qrY + 62);

            ctx.font = `600 24px ${FONT}`;
            let pathOut = pathLabel;
            while (ctx.measureText(pathOut + '…').width > textMax && pathOut.length > 3) pathOut = pathOut.slice(0, -1);
            if (pathOut !== pathLabel) pathOut += '…';
            ctx.fillStyle = SUB;
            ctx.fillText(pathOut, textX, qrY + 104);

            ctx.font = `600 24px ${FONT}`;
            let hint = '카메라로 스캔하면 결과가 그대로 열려요';
            while (ctx.measureText(hint).width > textMax && hint.length > 6) hint = hint.slice(0, -1);
            ctx.fillStyle = MUTE;
            ctx.fillText(hint === '카메라로 스캔하면 결과가 그대로 열려요' ? hint : hint.trim() + '…', textX, qrY + 146);
            ctx.restore();

            /* 10) 바닥 워터마크 */
            const footY = CARD_Y + CARD_H - 44;
            ctx.save();
            ctx.textAlign = 'left';
            ctx.fillStyle = ACC;
            ctx.font = `700 26px ${FONT}`;
            ctx.fillText('tossgpt.online', PAD_L, footY);
            const now = new Date();
            ctx.textAlign = 'right';
            ctx.fillStyle = MUTE;
            ctx.font = `600 24px ${FONT}`;
            ctx.fillText(`${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`,
                CARD_X + CARD_W - PAD_L, footY);
            ctx.restore();

            return canvas;
        },

        /* ── 소형 전용 카드(400px) ─────────────────────────────────
           썸네일·즐겨찾기처럼 96~160px로 보이는 자리용.
           큰 카드를 줄이면 6px 글자가 되므로, 처음부터 작게 그려
           축소율을 낮추고 요소를 '브랜드 + 제목 + 핵심 수치'로 줄인다. */
        generateCompactCanvas(options = {}) {
            const S = 400;
            const canvas = document.createElement('canvas');
            canvas.width = S;
            canvas.height = S;
            const ctx = canvas.getContext('2d');
            const FONT = "'Pretendard Variable','Pretendard','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
            const roundRect = (x, y, w, h, r, fill, stroke, lw) => {
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.arcTo(x + w, y, x + w, y + h, r);
                ctx.arcTo(x + w, y + h, x, y + h, r);
                ctx.arcTo(x, y + h, x, y, r);
                ctx.arcTo(x, y, x + w, y, r);
                ctx.closePath();
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
            };

            const bg = ctx.createLinearGradient(0, 0, S, S);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(1, '#e9f4ff');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, S, S);
            ctx.fillStyle = 'rgba(15,23,42,.04)';
            for (let y = 10; y < S; y += 16) for (let x = 10; x < S; x += 16) ctx.fillRect(x, y, 1.4, 1.4);

            const X = 16, Y = 16, CW = S - 32, CH = S - 32, R = 26;
            ctx.save();
            ctx.shadowColor = 'rgba(15,23,42,.10)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
            roundRect(X, Y, CW, CH, R, '#ffffff');
            ctx.restore();
            roundRect(X, Y, CW, CH, R, null, '#e2eefb', 2);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(X + R, Y);
            ctx.arcTo(X + CW, Y, X + CW, Y + CH, R);
            ctx.arcTo(X + CW, Y + CH, X, Y + CH, R);
            ctx.arcTo(X, Y + CH, X, Y, R);
            ctx.arcTo(X, Y, X + CW, Y, R);
            ctx.closePath();
            ctx.clip();
            const barG = ctx.createLinearGradient(X, 0, X + CW, 0);
            barG.addColorStop(0, '#38bdf8'); barG.addColorStop(0.45, '#0ea5e9'); barG.addColorStop(1, '#6366f1');
            ctx.fillStyle = barG;
            ctx.fillRect(X, Y, CW, 7);
            ctx.restore();

            const markG = ctx.createLinearGradient(40, 36, 86, 82);
            markG.addColorStop(0, '#38bdf8'); markG.addColorStop(1, '#0284c7');
            roundRect(40, 36, 46, 46, 13, markG);
            ctx.fillStyle = '#fff';
            ctx.font = `800 24px ${FONT}`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('T', 63, 60);
            ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = '#0f172a'; ctx.font = `800 26px ${FONT}`;
            ctx.fillText('ToolBox', 100, 68);
            ctx.fillStyle = '#64748b'; ctx.font = `600 15px ${FONT}`;
            ctx.fillText(options.badge ? String(options.badge) : '100+ 무료 도구', 100, 90);

            /* 제목 — 최대 2줄, 44px (96px로 줄여도 11px) */
            const titleFont = `800 44px ${FONT}`;
            ctx.font = titleFont;
            const maxW = CW - 56;
            const words = String(options.title || 'ToolBox').replace(/\n/g, ' ').split(' ');
            const lines = [];
            let line = '';
            words.forEach((w) => {
                const tryLine = line ? line + ' ' + w : w;
                if (ctx.measureText(tryLine).width > maxW && line) { lines.push(line); line = w; }
                else line = tryLine;
            });
            if (line) lines.push(line);
            const shown = lines.slice(0, 2);
            if (lines.length > 2) {
                let last = shown[1];
                while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
                shown[1] = last + '…';
            }
            ctx.fillStyle = '#0f172a';
            shown.forEach((ln, i) => ctx.fillText(ln, 44, 148 + i * 50));

            /* 핵심 수치 — 큰 값 3개까지만 */
            const vals = Array.isArray(options.metrics) && options.metrics.length
                ? options.metrics.slice(0, 3).map((m) => String(m.value))
                : null;
            if (vals) {
                ctx.font = `800 46px ${FONT}`;
                const step = (CW - 56) / vals.length;
                vals.forEach((v, i) => {
                    ctx.fillStyle = i === 0 ? '#0b2a4a' : '#0284c7';
                    ctx.fillText(v, 44 + i * step, 322);
                });
            } else if (options.quote) {
                ctx.fillStyle = '#334155';
                ctx.font = `700 30px ${FONT}`;
                let q = String(options.quote).split('\n')[0];
                while (q.length > 1 && ctx.measureText(q).width > maxW) q = q.slice(0, -1);
                ctx.fillText(q + (q.length < String(options.quote).length ? '…' : ''), 44, 316);
            }

            ctx.fillStyle = '#0284c7';
            ctx.font = `700 15px ${FONT}`;
            ctx.fillText('tossgpt.online', 44, 362);
            return canvas;
        },
