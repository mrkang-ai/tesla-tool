// gpa.js - GPA Recovery Simulator
document.addEventListener('DOMContentLoaded', () => {
  const currentGpa = document.getElementById('currentGpa');
  const currentCredits = document.getElementById('currentCredits');
  const gradCredits = document.getElementById('gradCredits');
  const futureGpaSlider = document.getElementById('futureGpaSlider');
  const futureGpaVal = document.getElementById('futureGpaVal');
  const retakeList = document.getElementById('retakeList');
  const addRetakeBtn = document.getElementById('addRetakeBtn');
  const calcGpaBtn = document.getElementById('calcGpaBtn');
  const finalGpaDisplay = document.getElementById('finalGpaDisplay');
  const gpaComment = document.getElementById('gpaComment');
  const m1 = document.getElementById('m1');
  const m2 = document.getElementById('m2');
  const m3 = document.getElementById('m3');

  let retakes = [
    { name: "선형대수학", credit: 3, oldG: 0.0, newG: 4.5 },
    { name: "운영체제", credit: 3, oldG: 1.5, newG: 4.0 }
  ];

  function renderRetakes() {
    retakeList.innerHTML = retakes.map((r, idx) => `
      <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm overflow-hidden">
        <input type="text" value="${r.name}" data-idx="${idx}" class="r-name flex-1 min-w-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1.5 text-slate-900 dark:text-slate-100 font-medium">
        <span class="text-slate-500 dark:text-slate-400 text-sm whitespace-nowrap shrink-0">${r.credit}학점</span>
        <div class="flex items-center gap-1 font-mono whitespace-nowrap shrink-0">
          <span class="text-rose-600 dark:text-rose-400 font-bold">${r.oldG.toFixed(1)}</span>
          <span class="text-slate-400">→</span>
          <span class="text-cyan-700 dark:text-cyan-400 font-bold">${r.newG.toFixed(1)}</span>
        </div>
        <button data-idx="${idx}" class="del-r text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 px-1.5 py-1 shrink-0 cursor-pointer" aria-label="과목 삭제">✕</button>
      </div>
    `).join('');

    document.querySelectorAll('.r-name').forEach(inp => {
      inp.addEventListener('input', () => {
        const idx = parseInt(inp.getAttribute('data-idx'), 10);
        if (retakes[idx]) retakes[idx].name = inp.value;
      });
    });

    document.querySelectorAll('.del-r').forEach(b => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.getAttribute('data-idx'), 10);
        retakes.splice(idx, 1);
        renderRetakes();
        calculate();
      });
    });
  }

  addRetakeBtn.addEventListener('click', () => {
    retakes.push({ name: "교양과목", credit: 3, oldG: 1.0, newG: 4.5 });
    renderRetakes();
    calculate();
  });

  futureGpaSlider.addEventListener('input', () => {
    futureGpaVal.textContent = parseFloat(futureGpaSlider.value).toFixed(2);
    calculate();
  });

  function calculate() {
    const curG = parseFloat(currentGpa.value) || 0;
    const curC = parseInt(currentCredits.value, 10) || 0;
    const gradC = parseInt(gradCredits.value, 10) || 130;
    const futG = parseFloat(futureGpaSlider.value) || 4.0;

    let currentTotalPts = curG * curC;

    // Apply retake deltas
    retakes.forEach(r => {
      const delta = (r.newG - r.oldG) * r.credit;
      currentTotalPts += delta;
    });

    const remainingCredits = Math.max(0, gradC - curC);
    const futurePts = remainingCredits * futG;

    const finalGpa = (currentTotalPts + futurePts) / gradC;
    const formatted = Math.min(4.5, Math.max(0, finalGpa)).toFixed(2);

    finalGpaDisplay.textContent = formatted;

    if (finalGpa >= 3.75) {
      gpaComment.innerHTML = " <b>상위 10% 우등 졸업 및 성적 장학금권</b> 진입 성공!";
      m1.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m2.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m3.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m3.querySelector('span:last-child').textContent = "장학금 유력 ";
    } else if (finalGpa >= 3.0) {
      gpaComment.innerHTML = " <b>대기업/공기업 공채 서류 프리패스권(3.0 이상)</b> 안착 완료!";
      m1.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m2.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m3.querySelector('span:last-child').className = "text-sm font-bold text-yellow-400";
      m3.querySelector('span:last-child').textContent = "근접 (+0.3필요)";
    } else {
      gpaComment.innerHTML = " 아직 3.0 미만입니다. 남은 학기 재수강 과목을 1~2개 더 추가하세요!";
      m1.querySelector('span:last-child').className = "text-sm font-bold text-emerald-400";
      m2.querySelector('span:last-child').className = "text-sm font-bold text-rose-400";
      m2.querySelector('span:last-child').textContent = "미달 위험 ";
      m3.querySelector('span:last-child').className = "text-sm font-bold text-slate-500";
      m3.querySelector('span:last-child').textContent = "불가";
    }
  }

  currentGpa.addEventListener('input', calculate);
  currentCredits.addEventListener('input', calculate);
  gradCredits.addEventListener('input', calculate);
  calcGpaBtn.addEventListener('click', calculate);

  renderRetakes();
  calculate();

  const shareBtn = document.getElementById('gpa-share-btn');
  const scaleType = document.getElementById('scaleType');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      if (window.ToolBoxShare) {
        const curG = parseFloat(currentGpa.value) || 0;
        const finalG = parseFloat(finalGpaDisplay.textContent.trim()) || 0;
        const scale = scaleType ? scaleType.value : '4.5';
        const badgeText = finalG >= 3.75 ? '장학금 유력 ' : (finalG >= 3.0 ? '대기업 프리패스 ' : '학점 세탁 진행중 ');
        window.ToolBoxShare.openModal({
          title: ' 학점 복구 & 졸업 평점 시뮬레이터',
          subtitle: `현재 평점 ${curG} → 졸업 목표 ${finalG.toFixed(2)} (${scale} 만점)`,
          badge: badgeText,
          metrics: [
            { label: '현재 평점', value: `${curG}`, highlight: false },
            { label: '목표 졸업 평점', value: `${finalG.toFixed(2)}`, highlight: true },
            { label: '세탁 과목수', value: `${retakes.length}개 과목`, highlight: false },
            { label: '남은학기 목표', value: `${futureGpaVal.textContent}`, highlight: true }
          ],
          quote: `${gpaComment.textContent.trim().replace(/\s+/g, ' ')}\n\n"포기하지 마라, F학점도 A+로 씻어내면 역전할 수 있다!"`
        });
      }
    });
  }
});
