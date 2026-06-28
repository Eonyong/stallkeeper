/**
 * StallKeeper 앱 에셋 자동 생성 스크립트
 * 실행: node scripts/generate-assets.mjs
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

// ── SVG 소스 정의 ──────────────────────────────────────────────

/** 앱 아이콘 SVG - 8-bit 스타일 홍등 */
const iconSVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <!-- 배경 -->
  <rect width="1024" height="1024" rx="230" fill="#F97316"/>

  <!-- 상단 끈 -->
  <rect x="492" y="52" width="40" height="100" rx="20" fill="#FEF3C7"/>

  <!-- 상단 링 -->
  <rect x="280" y="144" width="464" height="52" rx="26" fill="#FEF3C7"/>

  <!-- 상단 사다리꼴 캡 -->
  <polygon points="320,196 704,196 664,268 360,268" fill="#FCD34D"/>

  <!-- 본체 -->
  <rect x="272" y="268" width="480" height="400" fill="#FFF7ED"/>

  <!-- 세로 줄무늬 (pixel-art) -->
  <rect x="272" y="268" width="72" height="400" fill="#DC2626"/>
  <rect x="376" y="268" width="56" height="400" fill="#DC2626"/>
  <rect x="488" y="268" width="48" height="400" fill="#DC2626"/>
  <rect x="592" y="268" width="56" height="400" fill="#DC2626"/>
  <rect x="680" y="268" width="72" height="400" fill="#DC2626"/>

  <!-- 중앙 빛 (광원 효과) -->
  <ellipse cx="512" cy="468" rx="108" ry="140" fill="#FEF08A" opacity="0.55"/>
  <ellipse cx="512" cy="468" rx="60" ry="80"  fill="#FFFDE7" opacity="0.8"/>

  <!-- 하단 사다리꼴 캡 -->
  <polygon points="360,668 664,668 704,740 320,740" fill="#FCD34D"/>

  <!-- 하단 링 -->
  <rect x="280" y="732" width="464" height="52" rx="26" fill="#FEF3C7"/>

  <!-- 술 -->
  <rect x="476" y="784" width="72" height="120" rx="20" fill="#FEF3C7"/>
  <rect x="492" y="896" width="40" height="48"  rx="12" fill="#FCD34D"/>
</svg>`;

/** 적응형 아이콘 전경 SVG (패딩 포함, 배경 없음) */
const adaptiveFgSVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <!-- 상단 끈 -->
  <rect x="492" y="100" width="40" height="90"  rx="20" fill="#FEF3C7"/>
  <!-- 상단 링 -->
  <rect x="300" y="182" width="424" height="48"  rx="24" fill="#FEF3C7"/>
  <!-- 상단 캡 -->
  <polygon points="336,230 688,230 652,296 372,296" fill="#FCD34D"/>
  <!-- 본체 -->
  <rect x="288" y="296" width="448" height="372" fill="#FFF7ED"/>
  <!-- 줄무늬 -->
  <rect x="288" y="296" width="68"  height="372" fill="#DC2626"/>
  <rect x="388" y="296" width="52"  height="372" fill="#DC2626"/>
  <rect x="492" y="296" width="40"  height="372" fill="#DC2626"/>
  <rect x="584" y="296" width="52"  height="372" fill="#DC2626"/>
  <rect x="668" y="296" width="68"  height="372" fill="#DC2626"/>
  <!-- 광원 -->
  <ellipse cx="512" cy="482" rx="100" ry="128" fill="#FEF08A" opacity="0.55"/>
  <ellipse cx="512" cy="482" rx="56"  ry="76"  fill="#FFFDE7" opacity="0.8"/>
  <!-- 하단 캡 -->
  <polygon points="372,668 652,668 688,736 336,736" fill="#FCD34D"/>
  <!-- 하단 링 -->
  <rect x="300" y="728" width="424" height="48"  rx="24" fill="#FEF3C7"/>
  <!-- 술 -->
  <rect x="476" y="776" width="72"  height="112" rx="18" fill="#FEF3C7"/>
  <rect x="492" y="880" width="40"  height="44"  rx="12" fill="#FCD34D"/>
</svg>`;

/** 스플래시 화면 SVG */
const splashSVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1284 2778">
  <rect width="1284" height="2778" fill="#FFFBF5"/>
  <!-- 중앙 아이콘 영역 -->
  <g transform="translate(342, 989)">
    <!-- 배경 원 -->
    <circle cx="300" cy="300" r="260" fill="#F97316" opacity="0.12"/>
    <!-- 홍등 (축소 버전) -->
    <rect x="146" y="28" width="19" height="48"  rx="10" fill="#F97316"/>
    <rect x="130" y="70" width="228" height="24"  rx="12" fill="#F97316"/>
    <polygon points="148,94 340,94 324,128 164,128" fill="#FB923C"/>
    <rect x="120" y="128" width="360" height="296" fill="#FFF7ED"/>
    <rect x="120" y="128" width="56"  height="296" fill="#EF4444"/>
    <rect x="204" y="128" width="44"  height="296" fill="#EF4444"/>
    <rect x="278" y="128" width="40"  height="296" fill="#EF4444"/>
    <rect x="348" y="128" width="44"  height="296" fill="#EF4444"/>
    <rect x="424" y="128" width="56"  height="296" fill="#EF4444"/>
    <ellipse cx="300" cy="276" rx="72" ry="96" fill="#FEF08A" opacity="0.6"/>
    <polygon points="164,424 324,424 340,458 148,458" fill="#FB923C"/>
    <rect x="130" y="450" width="228" height="24"  rx="12" fill="#F97316"/>
    <rect x="284" y="474" width="32"  height="52"  rx="10" fill="#F97316" opacity="0.8"/>
  </g>
  <!-- 앱 이름 -->
  <text x="642" y="1420" font-family="Arial Black, sans-serif" font-size="96" font-weight="900"
        fill="#F97316" text-anchor="middle" letter-spacing="-2">StallKeeper</text>
  <!-- 슬로건 -->
  <text x="642" y="1516" font-family="Arial, sans-serif" font-size="52"
        fill="#78716C" text-anchor="middle">노점상을 찾아드립니다</text>
</svg>`;

/** Google Play 피처 그래픽 SVG (1024×500)
 *
 * 레이아웃:
 *   [0 ~ 260]   왼쪽 패널 — 홍등 아이콘 (scale=0.458, center x=140)
 *   [260 ~ 280] 여백
 *   [280 ~ 1]   수직 구분선
 *   [300 ~ 024] 오른쪽 패널 — 앱 이름 + 슬로건 + 특징
 *
 * 아이콘 원본 bbox: x=[272,752], y=[52,944] → scale 0.458 → 220×408 px
 * center 목표: x=140, y=250
 * translate: x = 140 - 512*0.458 = 140-234.5 = -94.5
 *            y = 250 - 498*0.458 = 250-228.1 =  21.9
 */
const featureGraphicSVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EA580C"/>
      <stop offset="100%" stop-color="#F97316"/>
    </linearGradient>
  </defs>

  <!-- 배경 -->
  <rect width="1024" height="500" fill="url(#bg)"/>

  <!-- 오른쪽 장식 원 (텍스트 영역 뒤) -->
  <circle cx="870" cy="250" r="370" fill="#FFFFFF" opacity="0.04"/>
  <circle cx="870" cy="250" r="220" fill="#FFFFFF" opacity="0.04"/>

  <!-- ── 왼쪽 패널: 홍등 아이콘 ──────────────────────────── -->
  <!--
    원본 아이콘 viewBox 0 0 1024 1024 에서
    실제 콘텐츠: x=[272,752], y=[52,944]
    scale=0.458 → 너비 220px, 높이 408px
    translate(-94.5, 21.9) 로 canvas 중심(140, 250)에 정렬
  -->
  <g transform="translate(-95, 22) scale(0.458)">
    <!-- 상단 끈 -->
    <rect x="492" y="52"  width="40"  height="100" rx="20" fill="#FEF3C7"/>
    <!-- 상단 링 -->
    <rect x="280" y="144" width="464" height="52"  rx="26" fill="#FEF3C7"/>
    <!-- 상단 캡 -->
    <polygon points="320,196 704,196 664,268 360,268" fill="#FCD34D"/>
    <!-- 본체 -->
    <rect x="272" y="268" width="480" height="400" fill="#FFF7ED"/>
    <!-- 줄무늬 -->
    <rect x="272" y="268" width="72"  height="400" fill="#DC2626"/>
    <rect x="376" y="268" width="56"  height="400" fill="#DC2626"/>
    <rect x="488" y="268" width="48"  height="400" fill="#DC2626"/>
    <rect x="592" y="268" width="56"  height="400" fill="#DC2626"/>
    <rect x="680" y="268" width="72"  height="400" fill="#DC2626"/>
    <!-- 광원 -->
    <ellipse cx="512" cy="468" rx="108" ry="140" fill="#FEF08A" opacity="0.55"/>
    <ellipse cx="512" cy="468" rx="60"  ry="80"  fill="#FFFDE7" opacity="0.80"/>
    <!-- 하단 캡 -->
    <polygon points="360,668 664,668 704,740 320,740" fill="#FCD34D"/>
    <!-- 하단 링 -->
    <rect x="280" y="732" width="464" height="52"  rx="26" fill="#FEF3C7"/>
    <!-- 술 -->
    <rect x="476" y="784" width="72"  height="120" rx="20" fill="#FEF3C7"/>
    <rect x="492" y="896" width="40"  height="48"  rx="12" fill="#FCD34D"/>
  </g>

  <!-- ── 구분선 ──────────────────────────────────────────── -->
  <line x1="278" y1="44" x2="278" y2="456"
        stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.30"/>

  <!-- ── 오른쪽 패널: 텍스트 (x=305 ~ 1004) ────────────── -->
  <!-- 앱 이름 -->
  <text x="305" y="198"
        font-family="Arial Black, Arial, sans-serif"
        font-size="88" font-weight="900"
        fill="#FFFFFF" letter-spacing="-2">StallKeeper</text>

  <!-- 슬로건 -->
  <text x="308" y="270"
        font-family="Arial, sans-serif"
        font-size="40" font-weight="600"
        fill="#FEF3C7">노점상을 찾아드립니다</text>

  <!-- 가로 구분선 -->
  <line x1="308" y1="294" x2="990" y2="294"
        stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.25"/>

  <!-- 특징 -->
  <text x="308" y="344"
        font-family="Arial, sans-serif"
        font-size="27" fill="#FFDBB5">
    &#9733; 실시간 위치  ·  즐겨찾기 알림  ·  메뉴 &amp; 리뷰  ·  노점상 제보
  </text>
</svg>`;

// ── 생성 함수 ─────────────────────────────────────────────────

async function svgToPng(svgContent, outputPath, width, height) {
  const buf = Buffer.from(svgContent.trim());
  await sharp(buf)
    .resize(width, height)
    .png({ quality: 100, compressionLevel: 6 })
    .toFile(outputPath);
  const kb = Math.round(fs.statSync(outputPath).size / 1024);
  console.log(`  ✅ ${path.relative(ROOT, outputPath)} (${width}×${height}, ${kb}KB)`);
}

async function main() {
  console.log('\n🏮 StallKeeper 에셋 생성 시작\n');

  // 1. 앱 아이콘 (Expo + iOS App Store: 1024×1024)
  await svgToPng(iconSVG, path.join(ASSETS, 'icon.png'), 1024, 1024);

  // 2. Android 적응형 아이콘 전경 (투명 배경)
  await svgToPng(adaptiveFgSVG, path.join(ASSETS, 'android-icon-foreground.png'), 1024, 1024);

  // 3. Android 적응형 아이콘 배경 (단색)
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 249, g: 115, b: 22, alpha: 1 } }
  }).png().toFile(path.join(ASSETS, 'android-icon-background.png'));
  console.log(`  ✅ assets/android-icon-background.png (1024×1024, solid #F97316)`);

  // 4. 스플래시 화면 (1284×2778 = iPhone 14 Pro Max)
  await svgToPng(splashSVG, path.join(ASSETS, 'splash-icon.png'), 1284, 2778);

  // 5. Google Play 스토어 아이콘 (512×512 필수)
  await svgToPng(iconSVG, path.join(ASSETS, 'store', 'play-store-icon.png'), 512, 512);

  // 6. Google Play 피처 그래픽 (1024×500 필수)
  await svgToPng(featureGraphicSVG, path.join(ASSETS, 'store', 'feature-graphic.png'), 1024, 500);

  // 7. 알림 아이콘 (흰색, 96×96)
  const notifSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect x="44" y="4" width="8" height="18" rx="4" fill="white"/>
      <rect x="24" y="20" width="48" height="10" rx="5" fill="white"/>
      <polygon points="28,30 68,30 64,38 32,38" fill="white"/>
      <rect x="20" y="38" width="56" height="44" fill="white"/>
      <rect x="20" y="38" width="9"  height="44" fill="#F97316"/>
      <rect x="33" y="38" width="7"  height="44" fill="#F97316"/>
      <rect x="44" y="38" width="8"  height="44" fill="#F97316"/>
      <rect x="56" y="38" width="7"  height="44" fill="#F97316"/>
      <rect x="67" y="38" width="9"  height="44" fill="#F97316"/>
      <polygon points="32,82 64,82 68,90 28,90" fill="white"/>
      <rect x="24" y="88" width="48" height="10" rx="5" fill="white"/>
    </svg>`;
  await svgToPng(notifSVG, path.join(ASSETS, 'notification-icon.png'), 96, 96);

  // 8. 파비콘 (웹용, 48×48)
  await svgToPng(iconSVG, path.join(ASSETS, 'favicon.png'), 48, 48);

  console.log('\n✨ 모든 에셋 생성 완료!\n');
  console.log('📁 생성된 파일:');
  console.log('   assets/icon.png                        ← 앱 아이콘 (iOS + 기본)');
  console.log('   assets/android-icon-foreground.png     ← Android 적응형 전경');
  console.log('   assets/android-icon-background.png     ← Android 적응형 배경');
  console.log('   assets/splash-icon.png                 ← 스플래시 화면');
  console.log('   assets/notification-icon.png           ← 알림 아이콘');
  console.log('   assets/favicon.png                     ← 웹 파비콘');
  console.log('   assets/store/play-store-icon.png       ← Google Play 아이콘 (512×512)');
  console.log('   assets/store/feature-graphic.png       ← Google Play 피처 그래픽 (1024×500)');
}

main().catch((e) => { console.error('❌ 오류:', e.message); process.exit(1); });
