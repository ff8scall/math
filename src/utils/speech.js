// Reads sentences aloud: the recording if there is one, else the Korean voice of the device.
import { voiceKey } from './voiceKey.js';

const isReady = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const koreanVoice = () => (isReady() ? window.speechSynthesis.getVoices().find((voice) => voice.lang.replace('_', '-').startsWith('ko')) : undefined);

const UNITS = { 'cm²': '제곱센티미터', 'm²': '제곱미터', 'km²': '제곱킬로미터', 'cm³': '세제곱센티미터', 'm³': '세제곱미터', mm: '밀리미터', cm: '센티미터', km: '킬로미터', mL: '밀리리터', kg: '킬로그램', L: '리터', g: '그램', t: '톤', m: '미터' };

const LETTERS = Object.fromEntries('ㄱ기역 ㄴ니은 ㄷ디귿 ㄹ리을 ㅁ미음 ㅂ비읍 ㅅ시옷 ㅇ이응 ㅈ지읒 ㅊ치읓 ㅋ키읔 ㅌ티읕 ㅍ피읖 ㅎ히읗 ㉠기역 ㉡니은 ㉢디귿 ㉣리을'.split(' ').map((name) => [name[0], name.slice(1)]));

export const toSpeech = (text) => String(text)
    .replace(/([가-힣a-zA-Z]+)\((리터|밀리리터|킬로그램|그램)\)/g, '$2')
    .replace(/(\d+) (\d+)\/(\d+)/g, (_, whole, top, bottom) => `${whole}${/[2459]$/.test(whole) ? '와' : '과'} ${bottom}분의 ${top}`)
    .replace(/(\d+)\/(\d+)/g, '$2분의 $1')
    .replace(/□\/(\d+)/g, '$1분의 빈칸')
    .replace(/(\d?)\s?(?<![a-zA-Z])(cm²|km²|m²|cm³|m³|mm|cm|km|mL|kg|L|g|t|m)(?![a-zA-Z²³])/g, (_, digit, unit) => `${digit} ${UNITS[unit]}`)
    .replace(/[ㄱ-ㅎ㉠-㉣]+/g, (letters) => [...letters].map((letter) => LETTERS[letter] ?? '').join(' '))
    .replace(/(\d) ?: ?(\d)/g, '$1 대 $2')
    .replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/\+/g, ' 더하기 ')
    .replace(/([\d□)]) ?[-−–] ?(?=[\d□(])/g, '$1 빼기 ')
    .replace(/([013678])\s*=/g, '$1은 ').replace(/\s*=/g, '는 ').replace(/>/g, ' 보다 큰 ').replace(/</g, ' 보다 작은 ')
    .replace(/(^|\s)\?(?=\s|$)/g, ' 빈칸').replace(/□/g, ' 빈칸 ')
    .replace(/(곱하기|나누기|더하기|빼기) (는|를|와|로|나)(?=\s)/g, '$1$2').replace(/[°℃]/g, '도').replace(/✕/g, ' 엑스 ').replace(/(^|\s):\s?(?=를|의)/g, '$1대').replace(/\/(?=를)/g, '빗금 표시').replace(/…/g, ' ').replace(/%/g, ' 퍼센트').replace(/△/g, ' 세모 ').replace(/[○●]/g, ' 동그라미 ').replace(/★/g, ' 별 ')
    .replace(/[\u{1F000}-\u{1FFFF}→➔↘↙↗↖“”‘’"]/gu, ' ').replace(/\s+/g, ' ').trim();

// public/voice/index.json lists the recordings; it is fetched when the sound is first used
let recorded;
let player;
let turn = 0;
const loadRecorded = () => {
    recorded ??= fetch('/voice/index.json').then((response) => (response.ok ? response.json() : [])).then((keys) => new Set(keys)).catch(() => new Set());
    return recorded;
};

export const stopSpeech = () => {
    turn += 1;
    player?.pause();
    if (isReady()) window.speechSynthesis.cancel();
};

// Phones only let a page make sound after a tap: call this from the tap that starts the lesson
export const allowSound = () => {
    player ??= new Audio();
    player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    player.play()?.catch(() => {});
    loadRecorded();
};

const playRecording = (key) => new Promise((resolve, reject) => {
    player ??= new Audio();
    player.onended = resolve;
    player.onpause = resolve;
    player.onerror = reject;
    player.src = `/voice/${key}.m4a`;
    player.play().catch(reject);
});

const readWithDevice = (said) => new Promise((resolve) => {
    const voice = koreanVoice();
    if (!voice) { resolve(); return; }
    const speech = new SpeechSynthesisUtterance(said);
    speech.voice = voice;
    speech.lang = 'ko-KR';
    speech.rate = 0.95;
    speech.onend = resolve;
    speech.onerror = resolve;
    window.speechSynthesis.speak(speech);
});

// texts: one sentence or a list, read one after another
export const speak = async (texts) => {
    stopSpeech();
    const mine = turn;
    const keys = await loadRecorded();
    for (const text of [texts].flat().filter(Boolean)) {
        if (mine !== turn) return;
        const said = toSpeech(text);
        const key = voiceKey(said);
        try {
            if (keys.has(key)) await playRecording(key);
            else await readWithDevice(said);
        } catch {
            if (mine === turn) await readWithDevice(said);
        }
    }
};
