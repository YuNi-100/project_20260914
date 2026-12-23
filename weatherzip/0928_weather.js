// 학습용 Open-Meteo 공개 API (API 키 불필요)
function describeWeather(code) {
  if (code === 0) return '맑음';
  if (code === 1) return '대체로 맑음';
  if (code === 2) return '구름 조금';
  if (code === 3) return '흐림';
  if ([45, 48].includes(code)) return '안개';
  if ([51, 53, 55, 56, 57].includes(code)) return '이슬비';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return '비';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '눈';
  if ([95, 96, 99].includes(code)) return '뇌우';
  return '상태 정보 없음';
}

const CITIES = {
  seoul: { name: '서울 (Seoul)', lat: 37.5665, lon: 126.9780 },
  daejeon: { name: '대전 (Daejeon)', lat: 36.3510, lon: 127.3850 },
  daegu: { name: '대구 (Daegu)', lat: 35.8714, lon: 128.6014 },
  busan: { name: '부산 (Busan)', lat: 35.1796, lon: 129.0756 }
  };
  
const logBox = document.getElementById('logBox');
const resultCard = document.getElementById('resultCard');
const cityNameEl = document.getElementById('cityName');
const cityTempEl = document.getElementById('cityTemp');
const cityExtraEl = document.getElementById('cityExtra');

function log(msg) {
  const time = new Date().toLocaleTimeString();
  logBox.textContent += `\n[${time}] ${msg}`;
  logBox.scrollTop = logBox.scrollHeight;
}

function clearLog() {
  logBox.textContent = '> 콘솔이 초기화되었습니다.';
}

// 버튼 클릭 이벤트
document.getElementById('btnFetch').addEventListener('click', () => {
  const cityKey = document.getElementById('citySelect').value;
  const target = CITIES[cityKey];

  // Open-Meteo 현재 날씨 데이터 (기온, 습도, 풍속, 기상 코드)
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${target.lat}&longitude=${target.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`;

  log(`1. fetch() 주문서 발송: ${target.name}`);
  resultCard.classList.add('d-none');

  // ==========================================================
  // [핵심] 오직 fetch와 .then() 체인만 사용하는 기본 문법
  // ==========================================================
  fetch(url)
    .then((response) => {
      log(`2. 서버 응답 도착 (HTTP 상태 코드: ${response.status})`);
      if (!response.ok) {
        throw new Error(`HTTP 에러 발생: ${response.status}`);
      }
      // 응답 본문을 JSON 객체로 파싱하여 다음 then으로 전달
      return response.json();
    })
    .then((data) => {
      // Open-Meteo 응답에서 현재 날씨 값을 추출
      if (!data.current) throw new Error('현재 날씨 데이터가 없습니다.');
      const temp = data.current.temperature_2m;
      const humidity = data.current.relative_humidity_2m;
      const windSpeed = data.current.wind_speed_10m;
      const weatherDesc = describeWeather(data.current.weather_code);

      log(`3. JSON 번역 완료! 기온: ${temp}℃ / 습도: ${humidity}% / 상태: ${weatherDesc}`);

      // ==========================================================
      // [수정 3] 추출한 데이터 값으로 화면(DOM) 업데이트
      // ==========================================================
      cityNameEl.textContent = `${target.name} (${weatherDesc})`;
      cityTempEl.textContent = `${temp} ℃`;
      cityExtraEl.textContent = `습도: ${humidity}% | 풍속: ${windSpeed} m/s`;
      // 데이터 출처 표기
      const credit = document.createElement('a');
      credit.href = 'https://open-meteo.com/';
      credit.target = '_blank';
      credit.rel = 'noopener noreferrer';
      credit.textContent = 'Open-Meteo';
      cityExtraEl.append(' | 출처: ', credit);
      resultCard.classList.remove('d-none');
    })
    .catch((error) => {
      log(`❌ 에러 발생: ${error.message}`);
      alert(`날씨 정보를 가져오지 못했습니다: ${error.message}`);
    })
    .finally(() => {
      log(`4. fetch 요청 사이클 완료`);
    });
});