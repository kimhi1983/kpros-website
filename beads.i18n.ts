import type { BaseOpt, Shape, ShapeGroup } from './components/beads/container';
import type { Lang } from './i18n';

export type BeadType = 'agar' | 'oil';
export type Level3 = 'a' | 'b' | 'c' | 'tbd';

export type BeadsDict = {
  metaTitle: string;
  hero: { badge: string; title: string[]; body: string; cta1: string; cta2: string };
  types: {
    eyebrow: string; title: string; body: string;
    agar: { name: string; tag: string; body: string; points: string[] };
    oil: { name: string; tag: string; body: string; points: string[] };
    pick: string;
  };
  builder: {
    eyebrow: string; title: string; body: string;
    steps: { type: string; size: string; hardness: string; color: string; active: string; oil: string; use: string; content: string; container: string; base: string };
    sizeHint: string; contentHint: string; dragHint: string; dragBadge: string; zoomIn: string; zoomOut: string; zoomReset: string;
    calc: { title: string; total: string; beads: string; base: string; one: string; count: string; unit: string; note: string };
    containerHint: string; shapes: Record<Shape, string>; shapeGroups: Record<ShapeGroup, string>;
    cWidth: string; cHeight: string; cLevel: string; glassColor: string;
    glassOpts: Record<'clear' | 'amber' | 'green' | 'blue' | 'smoke' | 'rose', string>;
    capLabel: string; capOn: string; capOff: string; volume: string; containerRow: string;
    baseHint: string; baseOpts: Record<BaseOpt, string>; baseCols: Record<'serum' | 'gel' | 'lotion' | 'cream', string>;
    baseColor: string; baseColors: Record<'white' | 'ivory' | 'pink' | 'mint' | 'blue' | 'yellow', string>;
    hardOpts: Record<Level3, string>; hardHint: string;
    previewColor: string; previewColorNote: string;
    activePlaceholder: string; activeNote: Record<BeadType, string>; activeExample: string;
    activeAreas: Record<BeadType, { area: string; items: string[] }[]>;
    oilHint: string; oilPlaceholder: string;
    useAreas: { area: string; items: string[] }[]; useLabel: string; useNote: string; usePlaceholder: string;
    sample: string; sampleFixed: string; qty: string; qtyPlaceholder: string;
    brightness: string; darker: string; lighter: string; colorGroup: string; grayGroup: string; clear: string; colorRef: string; families: string[]; tones: string[]; hexInput: string; addCand: string; cands: string; candHint: string; remove: string;
    preview: string; previewNote: string; summary: string; code: string; next: string;
    colors: string[];
  };
  process: { eyebrow: string; title: string; steps: { title: string; body: string }[] };
  request: {
    eyebrow: string; title: string; body: string; spec: string; edit: string;
    company: string; name: string; email: string; phone: string; date: string; method: string; methods: string[]; navCta: string; message: string; messagePlaceholder: string;
    send: string; sending: string; sent: string; error: string;
  };
  backHome: string;
};

const ko: BeadsDict = {
  metaTitle: '비드 커스터마이징 | 케이프로스 KPROS CORP',
  hero: {
    badge: 'CUSTOM BEADS',
    title: ['원하는 조건으로 만드는', '화장품용 비드'],
    body: '아가 비드와 오일비드를 타입·크기·경도·색상까지 직접 구성해 상담 미팅을 신청하실 수 있습니다.',
    cta1: '직접 구성해 보기', cta2: '상담 미팅 신청',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: '두 가지 비드',
    body: '제형과 연출하려는 사용감에 맞춰 타입을 선택합니다.',
    agar: {
      name: '아가 비드', tag: 'AGAR BEAD',
      body: '한천(아가)을 기반으로 만든 겔 타입 비드입니다. 제형 안에서 형태를 유지하다가 바를 때 문질러 풀어 주는 방식으로 사용합니다.',
      points: ['다양한 효능 원료 적용', '원하는 색상 연출', '크기·경도 맞춤 조정'],
    },
    oil: {
      name: '오일비드', tag: 'OIL BEAD',
      body: '오일을 담아 만든 비드입니다. 투명 제형 안에서 오일 방울이 그대로 보이도록 연출할 수 있습니다.',
      points: ['다양한 효능 원료 적용', '담는 오일 종류 협의', '크기·경도 맞춤 조정'],
    },
    pick: '이 타입으로 구성하기',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: '비드 직접 구성하기',
    body: '항목을 선택하면 미리보기와 요청 사양이 함께 바뀝니다.',
    steps: { type: '비드 타입', size: '크기', hardness: '경도', color: '색상', active: '효능 원료', oil: '담는 오일', use: "샘플 수량", content: '비드 함량', container: "적용 용기", base: "외상 (베이스 제형)" },
    sizeHint: "0.5mm 단위로 선택할 수 있습니다. 생산되는 비드의 크기 편차는 약 ±0.2mm입니다.", contentHint: "제형에 들어가는 비드 비율(중량 %, 비중 1.0 기준)을 1~60% 범위에서 미리 볼 수 있습니다. 최종 함량은 상담에서 확정합니다.", calc: {"title": "현재 조건 계산", "total": "내용물 총 중량", "beads": "비드 총 중량", "base": "베이스(비드 제외) 중량", "one": "비드 1개 중량", "count": "비드 개수", "unit": "개", "note": "비중 1.0(물) 기준으로 계산했습니다. 이 기준에서는 중량 %와 부피 %가 같습니다."}, dragHint: "드래그해서 돌려 보고, + − 버튼으로 확대·축소할 수 있습니다.", zoomIn: "확대", zoomOut: "축소", zoomReset: "원래 크기", dragBadge: "드래그해서 돌려 보기",
    containerHint: "원하는 용기 형태를 고르고 크기를 조절하면 미리보기에 바로 반영됩니다. 용기는 완성 이미지를 미리 보기 위한 참고 사항입니다.", shapes: {"vial": "바이알", "jar": "크림 용기", "serum": "스포이드 병", "perfumeSq": "향수병 (사각)", "perfumeRd": "향수병 (원형)", "jarSq": "크림 용기 (사각)", "dropperSq": "스포이드 병 (사각)", "pump": "펌프 병", "toner": "토너 병", "mist": "미스트 병", "ampoule": "앰플", "lipTube": "립글로스 튜브", "teardrop": "향수병 (물방울형)", "heavyBlow": "헤비블로우 병", "airless": "에어리스 펌프 용기", "oilBottle": "오일 병", "eyeJar": "아이크림 용기", "capsuleJar": "캡슐 크림 용기", "mini": "미니어처 병", "rollOn": "롤온 병", "bigPump": "대용량 펌프 병", "flipCap": "플립캡 병"}, shapeGroups: {"cosmetic": "화장품 용기", "design": "향수·디자인 병"},
    cWidth: "용기 폭", cHeight: "용기 높이", cLevel: "내용물 높이", glassColor: "용기 색상",
    glassOpts: {"clear": "투명", "amber": "앰버", "green": "그린", "blue": "블루", "smoke": "스모키", "rose": "로즈"},
    capLabel: "뚜껑", capOn: "표시", capOff: "숨김", volume: "내용물 약 {n}mL", containerRow: "미리보기 용기(참고)",
    baseHint: "비드가 들어가는 베이스 제형입니다. 제형이 불투명할수록 용기 벽에 닿은 비드만 보입니다. 미리보기는 제형의 투명도에 따라 달라집니다.", baseCols: {"serum": "투명", "gel": "반투명", "lotion": "유백", "cream": "불투명"}, baseOpts: {"toner": "토너·미스트 (투명)", "serum": "세럼·에센스 (투명)", "gel": "젤 (반투명)", "lotion": "로션·에멀전 (유백)", "cream": "크림 (불투명)", "cleanser": "클렌징 젤·폼 (반투명)", "shampooClear": "샴푸·바디워시 (투명)", "shampooPearl": "샴푸·바디워시 (펄·유백)", "treatment": "트리트먼트·컨디셔너 (불투명)"},
    baseColor: "베이스 색", baseColors: {"white": "화이트·무색", "ivory": "아이보리", "pink": "핑크", "mint": "민트", "blue": "블루", "yellow": "옐로"},
    hardOpts: { a: '부드럽게', b: '중간', c: '단단하게', tbd: '상담 후 결정' },
    hardHint: '경도 스탠다드는 준비 중입니다. 원하시는 방향을 알려 주시면 상담에서 확정합니다.',
    previewColor: '희망 색상 선택',
    brightness: '밝기 조절', darker: '어둡게', lighter: '밝게', colorGroup: '컬러', grayGroup: '무채색', clear: '무색', colorRef: '희망 색상(참고)',
    families: ['레드', '오렌지', '옐로', '그린', '민트', '블루', '바이올렛', '핑크', '무채색'], tones: ['밝은 톤', '선명한 톤', '깊은 톤'],
    hexInput: '색상 코드 직접 입력', addCand: '후보에 추가', cands: '색상 후보', candHint: '비교해 보고 싶은 색을 3개까지 담을 수 있습니다.', remove: '삭제',
    previewColorNote: '선택한 색상 코드는 참고용으로 함께 접수됩니다. 실제 색상은 상담 미팅에서 협의합니다.',
    activePlaceholder: '그 밖의 희망 원료명 (선택 입력)',
    activeNote: { agar: '아가 비드에는 다양한 효능 원료를 담을 수 있습니다.', oil: '오일비드에는 다양한 효능 원료를 담을 수 있습니다.' },
    activeExample: '영역별 원료 예시입니다. 희망하시는 원료를 선택하시면 상담 미팅에서 협의합니다.',
    activeAreas: {
      agar: [
        { area: "보습", items: ["히알루론산", "소듐하이알루로네이트", "판테놀", "베타인", "글리세린", "트레할로오스", "소듐피씨에이", "폴리글루타믹애씨드", "베타글루칸", "우레아"] },
        { area: "진정", items: ["병풀추출물", "마데카소사이드", "아시아티코사이드", "알란토인", "알로에베라잎추출물", "다이포타슘글리시리제이트", "어성초추출물", "마치현추출물", "엑토인"] },
        { area: "브라이트닝", items: ["나이아신아마이드", "알부틴", "아스코빌글루코사이드", "소듐아스코빌포스페이트", "3-O-에틸아스코빅애씨드", "트라넥사믹애씨드", "감초추출물"] },
        { area: "탄력", items: ["아데노신", "아세틸헥사펩타이드-8", "코퍼트라이펩타이드-1", "가수분해콜라겐", "가수분해엘라스틴", "소듐디엔에이(PDRN)", "에스에이치-올리고펩타이드-1"] },
        { area: "항산화", items: ["녹차추출물", "글루타치온", "아스코빅애씨드", "프로폴리스추출물", "시아노코발라민(비타민B12)", "포도씨추출물"] },
        { area: "각질·모공", items: ["글라이콜릭애씨드", "락틱애씨드", "글루코노락톤", "락토바이오닉애씨드", "위치하젤추출물", "징크피씨에이"] },
        { area: "식물 추출물", items: ["카모마일꽃추출물", "로즈마리잎추출물", "쑥추출물", "연꽃추출물", "인삼뿌리추출물", "다마스크장미꽃수", "대나무추출물"] },
        { area: "발효·프로바이오틱스", items: ["갈락토미세스발효여과물", "비피다발효용해물", "락토바실러스발효물", "사카로미세스발효여과물", "락토코쿠스발효용해물"] },
        { area: "헤어·두피", items: ["카페인", "비오틴", "가수분해케라틴", "가수분해실크", "아르지닌", "판테놀"] },
      ],
      oil: [
        { area: "보습·영양", items: ["스쿠알란", "호호바씨오일", "시어버터", "아르간커넬오일", "해바라기씨오일", "스위트아몬드오일", "올리브오일", "마카다미아씨오일", "메도우폼씨오일", "동백오일"] },
        { area: "장벽", items: ["세라마이드엔피", "세라마이드 복합체", "콜레스테롤", "피토스핑고신", "피토스테롤", "리놀레익애씨드"] },
        { area: "진정", items: ["비사보롤", "마데카식애씨드", "아시아틱애씨드", "티트리오일", "칼렌듈라오일", "카모마일오일"] },
        { area: "탄력", items: ["레티놀", "레티날", "레티닐팔미테이트", "하이드록시피나콜론레티노에이트", "바쿠치올"] },
        { area: "항산화", items: ["토코페롤(비타민E)", "토코페릴아세테이트", "유비퀴논(코엔자임Q10)", "아스타잔틴", "리코펜", "베타카로틴"] },
        { area: "브라이트닝", items: ["아스코빌테트라이소팔미테이트", "아스코빌팔미테이트", "글라브리딘"] },
        { area: "특수 식물 오일", items: ["로즈힙오일", "씨벅톤오일", "달맞이꽃오일", "보리지씨오일", "햄프씨드오일", "타마누오일"] },
        { area: "향·에센셜 오일", items: ["라벤더오일", "로즈마리오일", "페퍼민트오일", "유칼립투스오일", "오렌지껍질오일", "로즈오일"] },
        { area: "헤어·두피", items: ["아르간커넬오일", "동백오일", "피마자오일", "멘톨", "브로콜리씨오일"] },
      ],
    },
    oilHint: '비드에 담을 오일을 알려 주세요.',
    oilPlaceholder: '예: 호호바 오일, 스쿠알란 (선택 입력)',
    useAreas: [
      { area: "스킨케어", items: ["토너·스킨", "에센스", "세럼", "앰플", "젤", "로션·에멀전", "크림", "수딩젤", "미스트", "아이크림"] },
      { area: "마스크·팩", items: ["워시오프 팩", "슬리핑 마스크", "모델링 팩", "필오프 팩", "시트 마스크 에센스"] },
      { area: "클렌징", items: ["클렌징 폼", "클렌징 젤", "클렌징 오일", "클렌징 워터", "클렌징 밤", "스크럽·필링"] },
      { area: "바디", items: ["바디워시", "바디로션", "바디크림", "바디오일", "바디스크럽", "핸드크림", "핸드워시"] },
      { area: "헤어·두피", items: ["샴푸", "트리트먼트", "헤어 에센스", "헤어 오일", "헤어 팩", "두피 토닉"] },
      { area: "메이크업·선케어", items: ["쿠션·파운데이션", "프라이머·베이스", "립 제품", "선크림", "선젤"] },
    ],
    useLabel: "적용 제형", useNote: "비드를 적용할 제형을 선택해 주세요. 여러 개 선택할 수 있습니다.", usePlaceholder: "그 밖의 제형 (선택 입력)",
    sample: "샘플 수량", sampleFixed: "100g 고정", qty: "예상 양산 수량", qtyPlaceholder: "예상 양산 수량 (선택 입력)",
    preview: '미리보기', previewNote: "선택한 용기 크기 기준 예시 화면이며, 실제 제품과 다를 수 있습니다.",
    summary: '요청 사양', code: '사양 코드', next: '이 사양으로 상담 미팅 신청',
    colors: ['무색', '로즈', '코랄', '앰버', '옐로', '그린', '민트', '블루', '바이올렛'],
  },
  process: {
    eyebrow: 'PROCESS', title: '진행 절차',
    steps: [
      { title: '사양 구성', body: '타입과 희망 조건을 구성해 미팅 신청' },
      { title: '상담 미팅', body: '사양과 일정을 협의하고 견적 안내' },
      { title: '샘플 제작', body: '협의한 사양으로 샘플 제작, 수정 반복' },
      { title: '적용 테스트', body: '고객사 제형에 넣어 확인' },
      { title: '양산·납품', body: '확정 사양으로 생산' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: '상담 미팅 신청',
    body: '샘플과 견적은 상담 미팅 후 진행합니다. 구성한 사양과 함께 접수되며, 영업일 기준 1일 내 미팅 일정을 회신합니다.',
    spec: '접수되는 사양', edit: '사양 수정',
    company: '회사명', name: '담당자', email: '이메일', phone: '연락처', date: '희망 미팅일', method: '미팅 방식', methods: ['방문 미팅', '화상 미팅', '협의'], navCta: '상담 미팅 신청', message: '추가 요청 사항',
    messagePlaceholder: '비드에 담고 싶은 효능 원료, 비드를 적용할 제형(예: 세럼, 샴푸), 일정, 기타 요청 사항을 적어 주세요.',
    send: '미팅 신청하기', sending: '보내는 중…',
    sent: '미팅 신청이 접수되었습니다. 영업일 기준 1일 내 일정을 회신드리겠습니다.',
    error: '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
  },
  backHome: '홈으로',
};

const en: BeadsDict = {
  metaTitle: 'Custom Beads | KPROS CORP',
  hero: {
    badge: 'CUSTOM BEADS',
    title: ['Cosmetic beads', 'built to your brief'],
    body: 'Configure agar beads and oil beads by type, size, hardness and color, then book a consultation meeting.',
    cta1: 'Build your bead', cta2: 'Book a meeting',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: 'Two bead types',
    body: 'Choose the type that fits your formula and the texture you want to show.',
    agar: {
      name: 'Agar bead', tag: 'AGAR BEAD',
      body: 'A gel-type bead made on an agar base. It keeps its shape in the formula and is rubbed in on application.',
      points: ['Carries a wide range of actives', 'Color matched to your target', 'Size and hardness adjusted to order'],
    },
    oil: {
      name: 'Oil bead', tag: 'OIL BEAD',
      body: 'A bead that carries oil. In a clear formula the oil droplets stay visible as part of the look.',
      points: ['Carries a wide range of actives', 'Oil type agreed with you', 'Size and hardness adjusted to order'],
    },
    pick: 'Build with this type',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: 'Build your bead',
    body: 'Each choice updates the preview and the request spec.',
    steps: { type: 'Bead type', size: 'Size', hardness: 'Hardness', color: 'Color', active: 'Active ingredient', oil: 'Oil inside', use: "Sample quantity", content: 'Bead content', container: "Container", base: "Base formulation (continuous phase)" },
    sizeHint: "Available in 0.5 mm steps. Produced beads vary in size by about ±0.2 mm.", contentHint: "Preview the share of beads in the formulation (weight %, at specific gravity 1.0) from 1% to 60%. The final content is fixed in consultation.", calc: {"title": "Calculation for this setup", "total": "Total contents weight", "beads": "Total bead weight", "base": "Base weight (excluding beads)", "one": "Weight per bead", "count": "Number of beads", "unit": "", "note": "Calculated at a specific gravity of 1.0 (water). At this value, weight % equals volume %."}, dragHint: "Drag to rotate, and zoom with the + − buttons.", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomReset: "Reset", dragBadge: "Drag to rotate",
    containerHint: "Pick a container shape and adjust its size; the preview updates right away. The container is a reference for previewing the finished look.", shapes: {"vial": "Vial", "jar": "Cream jar", "serum": "Dropper bottle", "perfumeSq": "Perfume bottle (square)", "perfumeRd": "Perfume bottle (round)", "jarSq": "Cream jar (square)", "dropperSq": "Dropper bottle (square)", "pump": "Pump bottle", "toner": "Toner bottle", "mist": "Mist bottle", "ampoule": "Ampoule", "lipTube": "Lip gloss tube", "teardrop": "Perfume bottle (teardrop)", "heavyBlow": "Heavy-base bottle", "airless": "Airless pump", "oilBottle": "Oil bottle", "eyeJar": "Eye cream jar", "capsuleJar": "Capsule cream jar", "mini": "Miniature bottle", "rollOn": "Roll-on bottle", "bigPump": "Large pump bottle", "flipCap": "Flip-cap bottle"}, shapeGroups: {"cosmetic": "Cosmetic containers", "design": "Perfume · Design bottles"},
    cWidth: "Container width", cHeight: "Container height", cLevel: "Fill height", glassColor: "Container color",
    glassOpts: {"clear": "Clear", "amber": "Amber", "green": "Green", "blue": "Blue", "smoke": "Smoke", "rose": "Rose"},
    capLabel: "Cap", capOn: "Show", capOff: "Hide", volume: "Contents approx. {n} mL", containerRow: "Preview container (reference)",
    baseHint: "The base the beads go into. The more opaque the base, the more only beads touching the container wall are visible. The preview changes with the transparency of the base.", baseCols: {"serum": "Clear", "gel": "Translucent", "lotion": "Milky", "cream": "Opaque"}, baseOpts: {"toner": "Toner · Mist (clear)", "serum": "Serum · Essence (clear)", "gel": "Gel (translucent)", "lotion": "Lotion · Emulsion (milky)", "cream": "Cream (opaque)", "cleanser": "Cleansing gel · Foam (translucent)", "shampooClear": "Shampoo · Body wash (clear)", "shampooPearl": "Shampoo · Body wash (pearly)", "treatment": "Treatment · Conditioner (opaque)"},
    baseColor: "Base color", baseColors: {"white": "White · Colorless", "ivory": "Ivory", "pink": "Pink", "mint": "Mint", "blue": "Blue", "yellow": "Yellow"},
    hardOpts: { a: 'Soft', b: 'Medium', c: 'Firm', tbd: 'Decide in consultation' },
    hardHint: 'Hardness standards are in preparation. Tell us the direction you want and we will fix it in consultation.',
    previewColor: 'Pick a target color',
    brightness: 'Brightness', darker: 'Darker', lighter: 'Lighter', colorGroup: 'Colors', grayGroup: 'Neutrals', clear: 'Clear', colorRef: 'Target color (reference)',
    families: ['Red', 'Orange', 'Yellow', 'Green', 'Mint', 'Blue', 'Violet', 'Pink', 'Neutral'], tones: ['Light tone', 'Vivid tone', 'Deep tone'],
    hexInput: 'Enter a color code', addCand: 'Add to shortlist', cands: 'Color shortlist', candHint: 'Keep up to three colors you want to compare.', remove: 'Remove',
    previewColorNote: 'The selected color code is sent as a reference. The actual color is agreed in the consultation meeting.',
    activePlaceholder: 'Other ingredient you have in mind (optional)',
    activeNote: { agar: 'The agar bead can carry a wide range of actives.', oil: 'The oil bead can carry a wide range of actives.' },
    activeExample: 'Example ingredients by area. Select the ones you have in mind and we will discuss them in the meeting.',
    activeAreas: {
      agar: [
        { area: "Moisturizing", items: ["Hyaluronic acid", "Sodium hyaluronate", "Panthenol", "Betaine", "Glycerin", "Trehalose", "Sodium PCA", "Polyglutamic acid", "Beta-glucan", "Urea"] },
        { area: "Soothing", items: ["Centella asiatica extract", "Madecassoside", "Asiaticoside", "Allantoin", "Aloe vera leaf extract", "Dipotassium glycyrrhizate", "Houttuynia cordata extract", "Portulaca oleracea extract", "Ectoin"] },
        { area: "Brightening", items: ["Niacinamide", "Arbutin", "Ascorbyl glucoside", "Sodium ascorbyl phosphate", "3-O-Ethyl ascorbic acid", "Tranexamic acid", "Licorice extract"] },
        { area: "Firming", items: ["Adenosine", "Acetyl hexapeptide-8", "Copper tripeptide-1", "Hydrolyzed collagen", "Hydrolyzed elastin", "Sodium DNA (PDRN)", "sh-Oligopeptide-1"] },
        { area: "Antioxidant", items: ["Green tea extract", "Glutathione", "Ascorbic acid", "Propolis extract", "Cyanocobalamin (vitamin B12)", "Grape seed extract"] },
        { area: "Exfoliating · Pores", items: ["Glycolic acid", "Lactic acid", "Gluconolactone", "Lactobionic acid", "Witch hazel extract", "Zinc PCA"] },
        { area: "Botanical extracts", items: ["Chamomile flower extract", "Rosemary leaf extract", "Artemisia extract", "Lotus extract", "Ginseng root extract", "Damask rose flower water", "Bamboo extract"] },
        { area: "Ferments · Probiotics", items: ["Galactomyces ferment filtrate", "Bifida ferment lysate", "Lactobacillus ferment", "Saccharomyces ferment filtrate", "Lactococcus ferment lysate"] },
        { area: "Hair · Scalp", items: ["Caffeine", "Biotin", "Hydrolyzed keratin", "Hydrolyzed silk", "Arginine", "Panthenol"] },
      ],
      oil: [
        { area: "Moisturizing · Nourishing", items: ["Squalane", "Jojoba seed oil", "Shea butter", "Argan kernel oil", "Sunflower seed oil", "Sweet almond oil", "Olive oil", "Macadamia seed oil", "Meadowfoam seed oil", "Camellia oil"] },
        { area: "Barrier", items: ["Ceramide NP", "Ceramide complex", "Cholesterol", "Phytosphingosine", "Phytosterols", "Linoleic acid"] },
        { area: "Soothing", items: ["Bisabolol", "Madecassic acid", "Asiatic acid", "Tea tree oil", "Calendula oil", "Chamomile oil"] },
        { area: "Firming", items: ["Retinol", "Retinal", "Retinyl palmitate", "Hydroxypinacolone retinoate", "Bakuchiol"] },
        { area: "Antioxidant", items: ["Tocopherol (vitamin E)", "Tocopheryl acetate", "Ubiquinone (coenzyme Q10)", "Astaxanthin", "Lycopene", "Beta-carotene"] },
        { area: "Brightening", items: ["Ascorbyl tetraisopalmitate", "Ascorbyl palmitate", "Glabridin"] },
        { area: "Specialty plant oils", items: ["Rosehip oil", "Sea buckthorn oil", "Evening primrose oil", "Borage seed oil", "Hemp seed oil", "Tamanu oil"] },
        { area: "Fragrance · Essential oils", items: ["Lavender oil", "Rosemary oil", "Peppermint oil", "Eucalyptus oil", "Orange peel oil", "Rose oil"] },
        { area: "Hair · Scalp", items: ["Argan kernel oil", "Camellia oil", "Castor oil", "Menthol", "Broccoli seed oil"] },
      ],
    },
    oilHint: 'Tell us which oil the bead should carry.',
    oilPlaceholder: 'e.g. jojoba oil, squalane (optional)',
    useAreas: [
      { area: "Skincare", items: ["Toner", "Essence", "Serum", "Ampoule", "Gel", "Lotion · Emulsion", "Cream", "Soothing gel", "Mist", "Eye cream"] },
      { area: "Masks · Packs", items: ["Wash-off pack", "Sleeping mask", "Modeling pack", "Peel-off pack", "Sheet mask essence"] },
      { area: "Cleansing", items: ["Cleansing foam", "Cleansing gel", "Cleansing oil", "Cleansing water", "Cleansing balm", "Scrub · Peeling"] },
      { area: "Body", items: ["Body wash", "Body lotion", "Body cream", "Body oil", "Body scrub", "Hand cream", "Hand wash"] },
      { area: "Hair · Scalp", items: ["Shampoo", "Treatment", "Hair essence", "Hair oil", "Hair pack", "Scalp tonic"] },
      { area: "Makeup · Sun care", items: ["Cushion · Foundation", "Primer · Base", "Lip products", "Sun cream", "Sun gel"] },
    ],
    useLabel: "Application", useNote: "Select the formulations the beads will go into. You can pick more than one.", usePlaceholder: "Other formulation (optional)",
    sample: "Sample quantity", sampleFixed: "Fixed at 100 g", qty: "Expected production quantity", qtyPlaceholder: "Expected production quantity (optional)",
    preview: 'Preview', previewNote: "Illustration based on the selected container size; the actual product may differ.",
    summary: 'Request spec', code: 'Spec code', next: 'Book a meeting with this spec',
    colors: ['Clear', 'Rose', 'Coral', 'Amber', 'Yellow', 'Green', 'Mint', 'Blue', 'Violet'],
  },
  process: {
    eyebrow: 'PROCESS', title: 'How it works',
    steps: [
      { title: 'Configure', body: 'Choose the type and target conditions, then book a meeting' },
      { title: 'Consultation meeting', body: 'Spec and schedule agreed, quotation provided' },
      { title: 'Sampling', body: 'Samples made to the agreed spec, then revised' },
      { title: 'Application test', body: 'Checked in your own formula' },
      { title: 'Production · Delivery', body: 'Produced to the confirmed spec' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: 'Book a consultation meeting',
    body: 'Samples and quotations follow a consultation meeting. Your configured spec is sent with the request, and we reply with a meeting time within one business day.',
    spec: 'Spec to be sent', edit: 'Edit spec',
    company: 'Company', name: 'Name', email: 'Email', phone: 'Phone', date: 'Preferred date', method: 'Meeting type', methods: ['In person', 'Video call', 'To be agreed'], navCta: 'Book a meeting', message: 'Additional requests',
    messagePlaceholder: 'Active ingredients you want in the beads, the formulation they will go into (e.g. serum, shampoo), timeline and anything else we should know.',
    send: 'Request meeting', sending: 'Sending…',
    sent: 'Your meeting request has been received. We will reply with a time within one business day.',
    error: 'Sending failed. Please try again shortly.',
  },
  backHome: 'Home',
};

const zh: BeadsDict = {
  metaTitle: '微珠定制 | KPROS CORP',
  hero: {
    badge: 'CUSTOM BEADS',
    title: ['按需定制的', '化妆品用微珠'],
    body: '琼脂微珠与油珠可按类型、粒径、硬度、颜色自行配置后预约洽谈。',
    cta1: '开始配置', cta2: '预约洽谈',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: '两种微珠',
    body: '根据剂型和想要呈现的使用感选择类型。',
    agar: {
      name: '琼脂微珠', tag: 'AGAR BEAD',
      body: '以琼脂为基材制成的凝胶型微珠。在剂型中保持形态，使用时揉开。',
      points: ['可载入多种功效原料', '按期望颜色呈色', '粒径与硬度按需调整'],
    },
    oil: {
      name: '油珠', tag: 'OIL BEAD',
      body: '包裹油分的微珠。在透明剂型中可直接呈现油滴的视觉效果。',
      points: ['可载入多种功效原料', '所含油种可协商', '粒径与硬度按需调整'],
    },
    pick: '以此类型配置',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: '自行配置微珠',
    body: '选择各项后，预览与需求规格会同步更新。',
    steps: { type: '微珠类型', size: '粒径', hardness: '硬度', color: '颜色', active: '功效原料', oil: '所含油分', use: "样品数量", content: '微珠含量', container: "适用容器", base: "外相（基质剂型）" },
    sizeHint: "可按 0.5mm 为单位选择。生产的微珠粒径偏差约为 ±0.2mm。", contentHint: "可在 1~60% 范围内预览微珠在剂型中的比例（重量%，按比重 1.0）。最终含量在沟通时确定。", calc: {"title": "当前条件计算", "total": "内容物总重量", "beads": "微珠总重量", "base": "基质重量（不含微珠）", "one": "单颗微珠重量", "count": "微珠数量", "unit": "颗", "note": "按比重 1.0（水）计算。在此基准下，重量%与体积%相同。"}, dragHint: "拖动可旋转，用 + − 按钮缩放。", zoomIn: "放大", zoomOut: "缩小", zoomReset: "原始大小", dragBadge: "拖动旋转",
    containerHint: "选择容器形状并调整尺寸，预览会立即更新。容器仅作为预览成品效果的参考。", shapes: {"vial": "小瓶", "jar": "面霜罐", "serum": "滴管瓶", "perfumeSq": "香水瓶（方形）", "perfumeRd": "香水瓶（圆形）", "jarSq": "面霜罐（方形）", "dropperSq": "滴管瓶（方形）", "pump": "按压瓶", "toner": "爽肤水瓶", "mist": "喷雾瓶", "ampoule": "安瓿", "lipTube": "唇釉管", "teardrop": "香水瓶（水滴形）", "heavyBlow": "厚底瓶", "airless": "真空按压瓶", "oilBottle": "精油瓶", "eyeJar": "眼霜罐", "capsuleJar": "胶囊面霜罐", "mini": "迷你瓶", "rollOn": "滚珠瓶", "bigPump": "大容量按压瓶", "flipCap": "翻盖瓶"}, shapeGroups: {"cosmetic": "化妆品容器", "design": "香水·造型瓶"},
    cWidth: "容器宽度", cHeight: "容器高度", cLevel: "内容物高度", glassColor: "容器颜色",
    glassOpts: {"clear": "透明", "amber": "琥珀", "green": "绿色", "blue": "蓝色", "smoke": "烟灰", "rose": "玫瑰"},
    capLabel: "瓶盖", capOn: "显示", capOff: "隐藏", volume: "内容物约 {n}mL", containerRow: "预览容器（参考）",
    baseHint: "微珠所加入的基质剂型。剂型越不透明，越只能看到贴近容器壁的微珠。预览效果随剂型的透明度而变化。", baseCols: {"serum": "透明", "gel": "半透明", "lotion": "乳白", "cream": "不透明"}, baseOpts: {"toner": "爽肤水·喷雾（透明）", "serum": "精华（透明）", "gel": "凝胶（半透明）", "lotion": "乳液（乳白）", "cream": "面霜（不透明）", "cleanser": "洁面啫喱·洁面乳（半透明）", "shampooClear": "洗发水·沐浴露（透明）", "shampooPearl": "洗发水·沐浴露（珠光·乳白）", "treatment": "护发素（不透明）"},
    baseColor: "基质颜色", baseColors: {"white": "白色·无色", "ivory": "象牙白", "pink": "粉色", "mint": "薄荷绿", "blue": "蓝色", "yellow": "黄色"},
    hardOpts: { a: '偏软', b: '中等', c: '偏硬', tbd: '沟通后确定' },
    hardHint: '硬度标准正在准备中。请告知期望方向，沟通时确定。',
    previewColor: '选择期望颜色',
    brightness: '明度调节', darker: '更深', lighter: '更亮', colorGroup: '彩色', grayGroup: '无彩色', clear: '无色', colorRef: '期望颜色（参考）',
    families: ['红色', '橙色', '黄色', '绿色', '薄荷', '蓝色', '紫色', '粉色', '无彩色'], tones: ['浅色调', '鲜艳色调', '深色调'],
    hexInput: '直接输入色号', addCand: '加入候选', cands: '候选颜色', candHint: '最多可保存3个想要比较的颜色。', remove: '删除',
    previewColorNote: '所选色号将作为参考一并提交，实际颜色将在洽谈时协商。',
    activePlaceholder: '其他期望的原料名称（选填）',
    activeNote: { agar: '琼脂微珠可载入多种功效原料。', oil: '油珠可载入多种功效原料。' },
    activeExample: '以下为各功效方向的原料示例。请选择期望的原料，将在洽谈时协商。',
    activeAreas: {
      agar: [
        { area: "保湿", items: ["透明质酸", "透明质酸钠", "泛醇", "甜菜碱", "甘油", "海藻糖", "PCA钠", "聚谷氨酸", "β-葡聚糖", "尿素"] },
        { area: "舒缓", items: ["积雪草提取物", "羟基积雪草苷", "积雪草苷", "尿囊素", "库拉索芦荟叶提取物", "甘草酸二钾", "鱼腥草提取物", "马齿苋提取物", "依克多因"] },
        { area: "提亮", items: ["烟酰胺", "熊果苷", "抗坏血酸葡糖苷", "抗坏血酸磷酸酯钠", "3-O-乙基抗坏血酸", "凝血酸", "甘草提取物"] },
        { area: "紧致", items: ["腺苷", "乙酰基六肽-8", "三肽-1铜", "水解胶原", "水解弹性蛋白", "DNA钠（PDRN）", "寡肽-1"] },
        { area: "抗氧化", items: ["绿茶提取物", "谷胱甘肽", "抗坏血酸", "蜂胶提取物", "氰钴胺（维生素B12）", "葡萄籽提取物"] },
        { area: "去角质 · 毛孔", items: ["羟基乙酸", "乳酸", "葡糖酸内酯", "乳糖酸", "金缕梅提取物", "PCA锌"] },
        { area: "植物提取物", items: ["洋甘菊花提取物", "迷迭香叶提取物", "艾草提取物", "莲花提取物", "人参根提取物", "大马士革玫瑰花水", "竹提取物"] },
        { area: "发酵 · 益生菌", items: ["半乳糖酵母样菌发酵产物滤液", "二裂酵母发酵产物溶胞物", "乳酸杆菌发酵产物", "酵母菌发酵产物滤液", "乳酸球菌发酵产物溶胞物"] },
        { area: "头发 · 头皮", items: ["咖啡因", "生物素", "水解角蛋白", "水解蚕丝", "精氨酸", "泛醇"] },
      ],
      oil: [
        { area: "保湿 · 滋养", items: ["角鲨烷", "荷荷巴籽油", "乳木果脂", "刺阿干树仁油", "向日葵籽油", "甜扁桃油", "橄榄油", "澳洲坚果籽油", "白池花籽油", "山茶籽油"] },
        { area: "屏障", items: ["神经酰胺NP", "神经酰胺复合物", "胆甾醇", "植物鞘氨醇", "植物甾醇", "亚油酸"] },
        { area: "舒缓", items: ["红没药醇", "羟基积雪草酸", "积雪草酸", "茶树油", "金盏花油", "洋甘菊油"] },
        { area: "紧致", items: ["视黄醇", "视黄醛", "视黄醇棕榈酸酯", "羟基频哪酮视黄酸酯", "补骨脂酚"] },
        { area: "抗氧化", items: ["生育酚（维生素E）", "生育酚乙酸酯", "泛醌（辅酶Q10）", "虾青素", "番茄红素", "β-胡萝卜素"] },
        { area: "提亮", items: ["抗坏血酸四异棕榈酸酯", "抗坏血酸棕榈酸酯", "光甘草定"] },
        { area: "特色植物油", items: ["玫瑰果油", "沙棘油", "月见草油", "琉璃苣籽油", "火麻籽油", "琼崖海棠油"] },
        { area: "香氛 · 精油", items: ["薰衣草油", "迷迭香油", "薄荷油", "桉叶油", "橙皮油", "玫瑰油"] },
        { area: "头发 · 头皮", items: ["刺阿干树仁油", "山茶籽油", "蓖麻籽油", "薄荷醇", "西兰花籽油"] },
      ],
    },
    oilHint: '请告知微珠中所含的油种。',
    oilPlaceholder: '例：荷荷巴油、角鲨烷（选填）',
    useAreas: [
      { area: "护肤", items: ["爽肤水", "精华露", "精华液", "安瓶", "凝胶", "乳液", "面霜", "舒缓凝胶", "喷雾", "眼霜"] },
      { area: "面膜", items: ["水洗式面膜", "睡眠面膜", "软膜", "撕拉式面膜", "贴片面膜精华"] },
      { area: "洁面", items: ["洁面泡沫", "洁面凝胶", "卸妆油", "卸妆水", "卸妆膏", "磨砂 · 去角质"] },
      { area: "身体护理", items: ["沐浴露", "身体乳", "身体霜", "身体油", "身体磨砂", "护手霜", "洗手液"] },
      { area: "头发 · 头皮", items: ["洗发水", "护发素", "护发精华", "护发油", "发膜", "头皮滋养液"] },
      { area: "彩妆 · 防晒", items: ["气垫 · 粉底", "妆前乳 · 底妆", "唇部产品", "防晒霜", "防晒凝胶"] },
    ],
    useLabel: "应用剂型", useNote: "请选择微珠要应用的剂型，可多选。", usePlaceholder: "其他剂型（选填）",
    sample: "样品数量", sampleFixed: "固定 100g", qty: "预计量产数量", qtyPlaceholder: "预计量产数量（选填）",
    preview: '预览', previewNote: "以所选容器尺寸为基准的示意画面，可能与实际产品有差异。",
    summary: '需求规格', code: '规格代码', next: '以此规格预约洽谈',
    colors: ['无色', '玫瑰', '珊瑚', '琥珀', '黄色', '绿色', '薄荷', '蓝色', '紫色'],
  },
  process: {
    eyebrow: 'PROCESS', title: '合作流程',
    steps: [
      { title: '配置规格', body: '选择类型与期望条件并预约洽谈' },
      { title: '洽谈会议', body: '确认规格与日程并提供报价' },
      { title: '样品制作', body: '按协商规格打样并反复调整' },
      { title: '应用测试', body: '加入客户剂型中确认' },
      { title: '量产 · 交付', body: '按确定规格生产' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: '预约洽谈',
    body: '样品与报价在洽谈会议后进行。已配置的规格会一并提交，我们将在1个工作日内回复会议时间。',
    spec: '提交的规格', edit: '修改规格',
    company: '公司名称', name: '联系人', email: '邮箱', phone: '联系电话', date: '期望会议日期', method: '会议方式', methods: ['到访洽谈', '视频会议', '待协商'], navCta: '预约洽谈', message: '其他需求',
    messagePlaceholder: '请填写希望微珠中添加的功效原料、微珠要应用的剂型（如精华、洗发水）、时间安排及其他需求。',
    send: '提交预约', sending: '发送中…',
    sent: '已收到您的预约申请，我们将在1个工作日内回复会议时间。',
    error: '发送失败，请稍后重试。',
  },
  backHome: '首页',
};

export const BEADS: Record<Lang, BeadsDict> = { ko, en, zh };

export const PREVIEW_COLORS = ['#E9ECE6', '#E58CA0', '#F08A6B', '#E7A63A', '#EFD24A', '#6DB56A', '#8FD3AE', '#5C9BD6', '#9C7FD1'];
