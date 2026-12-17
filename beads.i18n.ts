import type { Lang } from './i18n';

export type BeadType = 'agar' | 'oil';
export type Level3 = 'a' | 'b' | 'c' | 'tbd';
export type Supply = 'supplied' | 'none' | 'consult';

export type BeadsDict = {
  metaTitle: string;
  hero: { badge: string; title: string[]; body: string; cta1: string; cta2: string };
  types: {
    eyebrow: string; title: string; body: string;
    agar: { name: string; sol: string; tag: string; body: string; points: string[] };
    oil: { name: string; sol: string; tag: string; body: string; points: string[] };
    pick: string;
  };
  builder: {
    eyebrow: string; title: string; body: string;
    steps: { type: string; size: string; hardness: string; color: string; active: string; oil: string; use: string };
    sizeOpts: Record<Level3, string>; sizeNote: string; sizeHint: string;
    hardOpts: Record<Level3, string>; hardHint: string;
    supplyOpts: Record<Supply, string>;
    colorHint: string; previewColor: string; previewColorNote: string;
    activeHint: string; activePlaceholder: string; activeNote: Record<BeadType, string>; activeExample: string;
    activeAreas: Record<BeadType, { area: string; items: string[] }[]>;
    oilHint: string; oilPlaceholder: string;
    useOpts: string[]; qty: string; qtyPlaceholder: string;
    brightness: string; darker: string; lighter: string; colorGroup: string; grayGroup: string; clear: string; colorRef: string; families: string[]; tones: string[]; hexInput: string; addCand: string; cands: string; candHint: string; remove: string;
    preview: string; previewNote: string; summary: string; code: string; next: string;
    colors: string[];
  };
  supply: { eyebrow: string; title: string; body: string; items: { title: string; body: string }[] };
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
    body: '아가 비드와 오일비드를 타입·크기·경도·색상까지 직접 구성해 상담 미팅을 신청하실 수 있습니다. 색소와 효능 원료는 고객사 사급으로 진행합니다.',
    cta1: '직접 구성해 보기', cta2: '상담 미팅 신청',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: '두 가지 비드',
    body: '제형과 연출하려는 사용감에 맞춰 타입을 선택합니다.',
    agar: {
      name: '아가 비드', sol: '수용성 비드', tag: 'AGAR BEAD',
      body: '한천(아가)을 기반으로 만든 겔 타입 비드입니다. 제형 안에서 형태를 유지하다가 바를 때 문질러 풀어 주는 방식으로 사용합니다.',
      points: ['수용성 효능 원료 적용', '사급 색소로 색상 연출', '크기·경도 맞춤 조정'],
    },
    oil: {
      name: '오일비드', sol: '유용성 비드', tag: 'OIL BEAD',
      body: '오일을 담아 만든 비드입니다. 투명 제형 안에서 오일 방울이 그대로 보이도록 연출할 수 있습니다.',
      points: ['유용성 효능 원료 적용', '담는 오일 종류 협의', '크기·경도 맞춤 조정'],
    },
    pick: '이 타입으로 구성하기',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: '비드 직접 구성하기',
    body: '항목을 선택하면 오른쪽 미리보기와 요청 사양이 함께 바뀝니다.',
    steps: { type: '비드 타입', size: '크기', hardness: '경도', color: '색상', active: '효능 원료', oil: '담는 오일', use: '적용 제형 · 예상 수량' },
    sizeOpts: { a: '작게', b: '중간', c: '크게', tbd: '상담 후 결정' },
    sizeNote: '희망 크기 (선택 입력, 예: 1.5mm)',
    sizeHint: '크기 스탠다드는 준비 중입니다. 원하시는 방향을 알려 주시면 상담에서 확정합니다.',
    hardOpts: { a: '부드럽게', b: '중간', c: '단단하게', tbd: '상담 후 결정' },
    hardHint: '경도 스탠다드는 준비 중입니다. 원하시는 방향을 알려 주시면 상담에서 확정합니다.',
    supplyOpts: { supplied: '고객사 사급', none: '사용 안 함', consult: '상담 필요' },
    colorHint: '색소는 고객사에서 사급해 주시는 것을 기준으로 진행합니다.',
    previewColor: '희망 색상 선택',
    brightness: '밝기 조절', darker: '어둡게', lighter: '밝게', colorGroup: '컬러', grayGroup: '무채색', clear: '무색', colorRef: '희망 색상(참고)',
    families: ['레드', '오렌지', '옐로', '그린', '민트', '블루', '바이올렛', '핑크', '무채색'], tones: ['밝은 톤', '선명한 톤', '깊은 톤'],
    hexInput: '색상 코드 직접 입력', addCand: '후보에 추가', cands: '색상 후보', candHint: '비교해 보고 싶은 색을 3개까지 담을 수 있습니다.', remove: '삭제',
    previewColorNote: '선택한 색상 코드는 참고용으로 함께 접수됩니다. 실제 색상은 사급 색소로 맞춥니다.',
    activeHint: '효능 원료도 고객사 사급을 기준으로 진행합니다.',
    activePlaceholder: '그 밖의 사급 예정 원료명 (선택 입력)',
    activeNote: { agar: '아가 비드는 수용성 비드로, 수용성 효능 원료를 다양하게 담을 수 있습니다.', oil: '오일비드는 유용성 비드로, 유용성 효능 원료를 다양하게 담을 수 있습니다.' },
    activeExample: '영역별 원료 예시입니다. 사급하실 원료를 선택하시면 적용 가능 여부를 상담에서 확인합니다.',
    activeAreas: {
      agar: [
        { area: '보습', items: ['히알루론산', '판테놀', '베타인', '글리세린'] },
        { area: '진정', items: ['병풀추출물', '알란토인', '알로에베라잎추출물', '마데카소사이드'] },
        { area: '브라이트닝', items: ['나이아신아마이드', '알부틴', '아스코빌글루코사이드', '트라넥사믹애씨드'] },
        { area: '탄력', items: ['펩타이드', '아데노신', '가수분해콜라겐'] },
        { area: '항산화', items: ['녹차추출물', '글루타치온', '페룰릭애씨드'] },
        { area: '식물 추출물 · 발효물', items: ['식물 추출물', '발효 여과물', '프로바이오틱스 유래 원료'] },
      ],
      oil: [
        { area: '보습 · 영양', items: ['스쿠알란', '호호바 오일', '시어버터', '식물성 오일'] },
        { area: '장벽', items: ['세라마이드', '콜레스테롤', '피토스핑고신'] },
        { area: '진정', items: ['비사보롤', '마데카식애씨드', '티트리 오일'] },
        { area: '탄력', items: ['레티놀', '레티닐팔미테이트', '바쿠치올'] },
        { area: '항산화', items: ['토코페롤(비타민E)', '코엔자임Q10', '아스타잔틴'] },
        { area: '브라이트닝', items: ['아스코빌테트라이소팔미테이트', '유용성 감초추출물'] },
      ],
    },
    oilHint: '비드에 담을 오일을 알려 주세요.',
    oilPlaceholder: '예: 호호바 오일, 스쿠알란 (선택 입력)',
    useOpts: ['세럼·에센스', '젤', '크림', '클렌저', '바디', '헤어', '기타'],
    qty: '예상 수량', qtyPlaceholder: '예: 샘플 500g, 양산 50kg (선택 입력)',
    preview: '미리보기', previewNote: '실제 제품과 다를 수 있는 예시 이미지입니다.',
    summary: '요청 사양', code: '사양 코드', next: '이 사양으로 상담 미팅 신청',
    colors: ['무색', '로즈', '코랄', '앰버', '옐로', '그린', '민트', '블루', '바이올렛'],
  },
  supply: {
    eyebrow: 'SUPPLIED MATERIALS', title: '색소와 효능 원료는 사급으로 진행합니다',
    body: '고객사가 정한 색소와 효능 원료를 받아 비드로 만듭니다. 제품 컨셉과 표시 성분을 고객사 기준 그대로 유지할 수 있습니다.',
    items: [
      { title: '색소', body: '원하는 색상을 내는 색소를 사급해 주시면 그 색소로 비드 색상을 맞춥니다.' },
      { title: '효능 원료', body: '비드에 담을 효능 원료를 사급해 주시면 적용 가능 여부를 확인한 뒤 진행합니다.' },
      { title: '크기 · 경도', body: '스탠다드를 준비하고 있습니다. 현재는 상담에서 희망 조건을 듣고 샘플로 확정합니다.' },
    ],
  },
  process: {
    eyebrow: 'PROCESS', title: '진행 절차',
    steps: [
      { title: '사양 구성', body: '타입과 희망 조건을 구성해 미팅 신청' },
      { title: '상담 미팅', body: '사양과 일정을 협의하고 견적 안내' },
      { title: '샘플 제작', body: '사급 원료 접수 후 샘플 제작, 수정 반복' },
      { title: '적용 테스트', body: '고객사 제형에 넣어 확인' },
      { title: '양산 · 납품', body: '확정 사양으로 생산' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: '상담 미팅 신청',
    body: '샘플과 견적은 상담 미팅 후 진행합니다. 구성한 사양과 함께 접수되며, 영업일 기준 1일 내 미팅 일정을 회신합니다.',
    spec: '접수되는 사양', edit: '사양 수정',
    company: '회사명', name: '담당자', email: '이메일', phone: '연락처', date: '희망 미팅일', method: '미팅 방식', methods: ['방문 미팅', '화상 미팅', '협의'], navCta: '상담 미팅 신청', message: '추가 요청 사항',
    messagePlaceholder: '적용할 제품, 일정, 기타 요청 사항을 적어 주세요.',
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
    body: 'Configure agar beads and oil beads by type, size, hardness and color, then book a consultation meeting. Colorants and active ingredients are supplied by the customer.',
    cta1: 'Build your bead', cta2: 'Book a meeting',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: 'Two bead types',
    body: 'Choose the type that fits your formula and the texture you want to show.',
    agar: {
      name: 'Agar bead', sol: 'Water-soluble bead', tag: 'AGAR BEAD',
      body: 'A gel-type bead made on an agar base. It keeps its shape in the formula and is rubbed in on application.',
      points: ['Carries water-soluble actives', 'Color from your supplied colorant', 'Size and hardness adjusted to order'],
    },
    oil: {
      name: 'Oil bead', sol: 'Oil-soluble bead', tag: 'OIL BEAD',
      body: 'A bead that carries oil. In a clear formula the oil droplets stay visible as part of the look.',
      points: ['Carries oil-soluble actives', 'Oil type agreed with you', 'Size and hardness adjusted to order'],
    },
    pick: 'Build with this type',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: 'Build your bead',
    body: 'Each choice updates the preview and the request spec on the right.',
    steps: { type: 'Bead type', size: 'Size', hardness: 'Hardness', color: 'Color', active: 'Active ingredient', oil: 'Oil inside', use: 'Application · Expected quantity' },
    sizeOpts: { a: 'Small', b: 'Medium', c: 'Large', tbd: 'Decide in consultation' },
    sizeNote: 'Preferred size (optional, e.g. 1.5 mm)',
    sizeHint: 'Size standards are in preparation. Tell us the direction you want and we will fix it in consultation.',
    hardOpts: { a: 'Soft', b: 'Medium', c: 'Firm', tbd: 'Decide in consultation' },
    hardHint: 'Hardness standards are in preparation. Tell us the direction you want and we will fix it in consultation.',
    supplyOpts: { supplied: 'Customer-supplied', none: 'Not used', consult: 'Need advice' },
    colorHint: 'Colorants are supplied by the customer as the default.',
    previewColor: 'Pick a target color',
    brightness: 'Brightness', darker: 'Darker', lighter: 'Lighter', colorGroup: 'Colors', grayGroup: 'Neutrals', clear: 'Clear', colorRef: 'Target color (reference)',
    families: ['Red', 'Orange', 'Yellow', 'Green', 'Mint', 'Blue', 'Violet', 'Pink', 'Neutral'], tones: ['Light tone', 'Vivid tone', 'Deep tone'],
    hexInput: 'Enter a color code', addCand: 'Add to shortlist', cands: 'Color shortlist', candHint: 'Keep up to three colors you want to compare.', remove: 'Remove',
    previewColorNote: 'The selected color code is sent as a reference. The real color is matched with your supplied colorant.',
    activeHint: 'Active ingredients are also supplied by the customer as the default.',
    activePlaceholder: 'Other ingredient you plan to supply (optional)',
    activeNote: { agar: 'The agar bead is water-soluble and can carry a wide range of water-soluble actives.', oil: 'The oil bead is oil-soluble and can carry a wide range of oil-soluble actives.' },
    activeExample: 'Example ingredients by area. Select what you plan to supply and we will confirm feasibility in the meeting.',
    activeAreas: {
      agar: [
        { area: 'Moisturizing', items: ['Hyaluronic acid', 'Panthenol', 'Betaine', 'Glycerin'] },
        { area: 'Soothing', items: ['Centella asiatica extract', 'Allantoin', 'Aloe vera leaf extract', 'Madecassoside'] },
        { area: 'Brightening', items: ['Niacinamide', 'Arbutin', 'Ascorbyl glucoside', 'Tranexamic acid'] },
        { area: 'Firming', items: ['Peptides', 'Adenosine', 'Hydrolyzed collagen'] },
        { area: 'Antioxidant', items: ['Green tea extract', 'Glutathione', 'Ferulic acid'] },
        { area: 'Botanical extracts · Ferments', items: ['Botanical extracts', 'Ferment filtrates', 'Probiotic-derived ingredients'] },
      ],
      oil: [
        { area: 'Moisturizing · Nourishing', items: ['Squalane', 'Jojoba oil', 'Shea butter', 'Plant oils'] },
        { area: 'Barrier', items: ['Ceramides', 'Cholesterol', 'Phytosphingosine'] },
        { area: 'Soothing', items: ['Bisabolol', 'Madecassic acid', 'Tea tree oil'] },
        { area: 'Firming', items: ['Retinol', 'Retinyl palmitate', 'Bakuchiol'] },
        { area: 'Antioxidant', items: ['Tocopherol (vitamin E)', 'Coenzyme Q10', 'Astaxanthin'] },
        { area: 'Brightening', items: ['Ascorbyl tetraisopalmitate', 'Oil-soluble licorice extract'] },
      ],
    },
    oilHint: 'Tell us which oil the bead should carry.',
    oilPlaceholder: 'e.g. jojoba oil, squalane (optional)',
    useOpts: ['Serum · Essence', 'Gel', 'Cream', 'Cleanser', 'Body', 'Hair', 'Other'],
    qty: 'Expected quantity', qtyPlaceholder: 'e.g. 500 g sample, 50 kg production (optional)',
    preview: 'Preview', previewNote: 'Illustration only; the actual product may differ.',
    summary: 'Request spec', code: 'Spec code', next: 'Book a meeting with this spec',
    colors: ['Clear', 'Rose', 'Coral', 'Amber', 'Yellow', 'Green', 'Mint', 'Blue', 'Violet'],
  },
  supply: {
    eyebrow: 'SUPPLIED MATERIALS', title: 'Colorants and actives are customer-supplied',
    body: 'We make the beads with the colorant and active ingredient you choose, so your concept and ingredient list stay exactly as you define them.',
    items: [
      { title: 'Colorant', body: 'Send the colorant for the shade you want and we match the bead color with it.' },
      { title: 'Active ingredient', body: 'Send the active to be carried in the bead; we check that it can be applied before starting.' },
      { title: 'Size · Hardness', body: 'Standards are in preparation. For now we take your target in consultation and fix it with samples.' },
    ],
  },
  process: {
    eyebrow: 'PROCESS', title: 'How it works',
    steps: [
      { title: 'Configure', body: 'Choose the type and target conditions, then book a meeting' },
      { title: 'Consultation meeting', body: 'Spec and schedule agreed, quotation provided' },
      { title: 'Sampling', body: 'Samples made after your materials arrive, then revised' },
      { title: 'Application test', body: 'Checked in your own formula' },
      { title: 'Production · Delivery', body: 'Produced to the confirmed spec' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: 'Book a consultation meeting',
    body: 'Samples and quotations follow a consultation meeting. Your configured spec is sent with the request, and we reply with a meeting time within one business day.',
    spec: 'Spec to be sent', edit: 'Edit spec',
    company: 'Company', name: 'Name', email: 'Email', phone: 'Phone', date: 'Preferred date', method: 'Meeting type', methods: ['In person', 'Video call', 'To be agreed'], navCta: 'Book a meeting', message: 'Additional requests',
    messagePlaceholder: 'Target product, timeline and anything else we should know.',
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
    body: '琼脂微珠与油珠可按类型、粒径、硬度、颜色自行配置后预约洽谈。色素与功效原料由客户提供。',
    cta1: '开始配置', cta2: '预约洽谈',
  },
  types: {
    eyebrow: 'BEAD TYPES', title: '两种微珠',
    body: '根据剂型和想要呈现的使用感选择类型。',
    agar: {
      name: '琼脂微珠', sol: '水溶性微珠', tag: 'AGAR BEAD',
      body: '以琼脂为基材制成的凝胶型微珠。在剂型中保持形态，使用时揉开。',
      points: ['可载入水溶性功效原料', '使用客供色素呈色', '粒径与硬度按需调整'],
    },
    oil: {
      name: '油珠', sol: '油溶性微珠', tag: 'OIL BEAD',
      body: '包裹油分的微珠。在透明剂型中可直接呈现油滴的视觉效果。',
      points: ['可载入油溶性功效原料', '所含油种可协商', '粒径与硬度按需调整'],
    },
    pick: '以此类型配置',
  },
  builder: {
    eyebrow: 'BUILD YOUR BEAD', title: '自行配置微珠',
    body: '选择各项后，右侧预览与需求规格会同步更新。',
    steps: { type: '微珠类型', size: '粒径', hardness: '硬度', color: '颜色', active: '功效原料', oil: '所含油分', use: '应用剂型 · 预计数量' },
    sizeOpts: { a: '小', b: '中', c: '大', tbd: '沟通后确定' },
    sizeNote: '期望粒径（选填，例：1.5mm）',
    sizeHint: '粒径标准正在准备中。请告知期望方向，沟通时确定。',
    hardOpts: { a: '偏软', b: '中等', c: '偏硬', tbd: '沟通后确定' },
    hardHint: '硬度标准正在准备中。请告知期望方向，沟通时确定。',
    supplyOpts: { supplied: '客户提供', none: '不使用', consult: '需要咨询' },
    colorHint: '色素默认由客户提供。',
    previewColor: '选择期望颜色',
    brightness: '明度调节', darker: '更深', lighter: '更亮', colorGroup: '彩色', grayGroup: '无彩色', clear: '无色', colorRef: '期望颜色（参考）',
    families: ['红色', '橙色', '黄色', '绿色', '薄荷', '蓝色', '紫色', '粉色', '无彩色'], tones: ['浅色调', '鲜艳色调', '深色调'],
    hexInput: '直接输入色号', addCand: '加入候选', cands: '候选颜色', candHint: '最多可保存3个想要比较的颜色。', remove: '删除',
    previewColorNote: '所选色号将作为参考一并提交，实际颜色以客供色素调配为准。',
    activeHint: '功效原料同样默认由客户提供。',
    activePlaceholder: '其他计划提供的原料名称（选填）',
    activeNote: { agar: '琼脂微珠为水溶性微珠，可载入多种水溶性功效原料。', oil: '油珠为油溶性微珠，可载入多种油溶性功效原料。' },
    activeExample: '以下为各功效方向的原料示例。请选择计划提供的原料，可行性将在洽谈时确认。',
    activeAreas: {
      agar: [
        { area: '保湿', items: ['透明质酸', '泛醇', '甜菜碱', '甘油'] },
        { area: '舒缓', items: ['积雪草提取物', '尿囊素', '库拉索芦荟叶提取物', '羟基积雪草苷'] },
        { area: '提亮', items: ['烟酰胺', '熊果苷', '抗坏血酸葡糖苷', '凝血酸'] },
        { area: '紧致', items: ['肽类', '腺苷', '水解胶原'] },
        { area: '抗氧化', items: ['绿茶提取物', '谷胱甘肽', '阿魏酸'] },
        { area: '植物提取物 · 发酵物', items: ['植物提取物', '发酵产物滤液', '益生菌来源原料'] },
      ],
      oil: [
        { area: '保湿 · 滋养', items: ['角鲨烷', '荷荷巴油', '乳木果脂', '植物油'] },
        { area: '屏障', items: ['神经酰胺', '胆甾醇', '植物鞘氨醇'] },
        { area: '舒缓', items: ['红没药醇', '积雪草酸', '茶树油'] },
        { area: '紧致', items: ['视黄醇', '视黄醇棕榈酸酯', '补骨脂酚'] },
        { area: '抗氧化', items: ['生育酚（维生素E）', '辅酶Q10', '虾青素'] },
        { area: '提亮', items: ['抗坏血酸四异棕榈酸酯', '油溶性甘草提取物'] },
      ],
    },
    oilHint: '请告知微珠中所含的油种。',
    oilPlaceholder: '例：荷荷巴油、角鲨烷（选填）',
    useOpts: ['精华', '凝胶', '面霜', '洁面', '身体护理', '头发护理', '其他'],
    qty: '预计数量', qtyPlaceholder: '例：样品 500g，量产 50kg（选填）',
    preview: '预览', previewNote: '示意图，可能与实际产品有差异。',
    summary: '需求规格', code: '规格代码', next: '以此规格预约洽谈',
    colors: ['无色', '玫瑰', '珊瑚', '琥珀', '黄色', '绿色', '薄荷', '蓝色', '紫色'],
  },
  supply: {
    eyebrow: 'SUPPLIED MATERIALS', title: '色素与功效原料由客户提供',
    body: '使用客户指定的色素与功效原料制作微珠，产品概念与成分标示可完全按客户标准保持。',
    items: [
      { title: '色素', body: '提供所需颜色的色素，我们以该色素调配微珠颜色。' },
      { title: '功效原料', body: '提供需载入微珠的功效原料，确认可行性后开始制作。' },
      { title: '粒径 · 硬度', body: '标准正在准备中。目前在沟通中确认期望条件，并通过样品确定。' },
    ],
  },
  process: {
    eyebrow: 'PROCESS', title: '合作流程',
    steps: [
      { title: '配置规格', body: '选择类型与期望条件并预约洽谈' },
      { title: '洽谈会议', body: '确认规格与日程并提供报价' },
      { title: '样品制作', body: '收到客供原料后打样并反复调整' },
      { title: '应用测试', body: '加入客户剂型中确认' },
      { title: '量产 · 交付', body: '按确定规格生产' },
    ],
  },
  request: {
    eyebrow: 'MEETING', title: '预约洽谈',
    body: '样品与报价在洽谈会议后进行。已配置的规格会一并提交，我们将在1个工作日内回复会议时间。',
    spec: '提交的规格', edit: '修改规格',
    company: '公司名称', name: '联系人', email: '邮箱', phone: '联系电话', date: '期望会议日期', method: '会议方式', methods: ['到访洽谈', '视频会议', '待协商'], navCta: '预约洽谈', message: '其他需求',
    messagePlaceholder: '请填写应用产品、时间安排及其他需求。',
    send: '提交预约', sending: '发送中…',
    sent: '已收到您的预约申请，我们将在1个工作日内回复会议时间。',
    error: '发送失败，请稍后重试。',
  },
  backHome: '首页',
};

export const BEADS: Record<Lang, BeadsDict> = { ko, en, zh };

export const PREVIEW_COLORS = ['#E9ECE6', '#E58CA0', '#F08A6B', '#E7A63A', '#EFD24A', '#6DB56A', '#8FD3AE', '#5C9BD6', '#9C7FD1'];
