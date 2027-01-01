// Apocalypse Survival Calculator Logic
document.addEventListener('DOMContentLoaded', () => {
  const scenario = document.getElementById('scenario');
  const speed = document.getElementById('runningSpeed');
  const food = document.getElementById('foodStock');
  const btn = document.getElementById('calcBtn');
  const daysEl = document.getElementById('daysCount');
  const causeEl = document.getElementById('causeDeath');

  function calculate() {
    const sc = scenario.value;
    const sp = parseInt(speed.value, 10);
    const fd = parseInt(food.value, 10);

    let days = fd;
    if (sp <= 13) days += 10;
    else if (sp >= 20) days = Math.max(1, Math.floor(days * 0.4));

    if (sc === 'ai') days = Math.max(1, Math.floor(days * 0.85));
    else if (sc === 'nuclear') days = Math.max(1, Math.floor(days * 1.15));

    let cause = "평화롭게 구호 부대를 만나 생존 성공!";
    if (sc === 'ai') {
      if (days < 5) cause = "사망 원인: Wi-Fi를 켜둔 스마트폰 위치 추적에 걸려 첫날 드론 정찰대에 발각됨.";
      else if (days < 20) cause = "사망 원인: 보조배터리 충전하려다 구식 발전기 열화상 신호가 AI 감시망에 포착됨.";
      else cause = "생존 비결: 전자기기를 전부 끄고 오프라인 아날로그 생활로 AI 감시망을 완벽히 회피!";
    } else if (sc === 'nuclear') {
      if (days < 5) cause = "사망 원인: 비상 식수 부족으로 방사능 낙진이 가라앉기 전 외출해 피폭 위험 지역 진입.";
      else if (days < 20) cause = "사망 원인: EMP로 엘리베이터와 정수 시설이 멈춘 뒤 생수 확보 경쟁에서 체력 고갈.";
      else cause = "생존 비결: 창문을 밀봉하고 2주 이상 실내 대피 후 안전 지대 구호 본부에 합류 성공!";
    } else {
      if (days < 5) cause = "사망 원인: 식량 부족으로 첫날 밖으로 뛰쳐나갔다가 30분 만에 전력질주 좀비 무리에 포위됨.";
      else if (days < 20) cause = "사망 원인: 편의점에서 생수 챙기다 유리창 깨는 소리에 몰려든 무리에게 습격당함.";
      else cause = "생존 비결: 철저한 실내 방어와 비상 라면·생수 비축으로 초기 대혼란기를 무사히 돌파!";
    }

    daysEl.innerText = `${days}일`;
    causeEl.innerText = cause;
  }

  btn.addEventListener('click', calculate);
});
