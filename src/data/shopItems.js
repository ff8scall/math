// Everything that can be bought with coins. Shared by the shop, my room and the home page.
const images = import.meta.glob('../assets/images/{avatar,pets}/*.webp', { eager: true, import: 'default' });
const image = (name) => images[`../assets/images/${name}.webp`];

export const avatarItems = [
    { id: 'boy', name: '씩씩한 소년', price: 0, img: image('avatar/boy'), desc: '밝고 씩씩한 소년 캐릭터예요.' },
    { id: 'girl', name: '깜찍한 소녀', price: 0, img: image('avatar/girl'), desc: '귀엽고 똑똑한 소녀 캐릭터예요.' },

    // Custom Styles
    { id: 'avatar_boy_hoodie', name: '파란 후드 소년', price: 200, img: image('avatar/avatar_boy_hoodie'), desc: '편안한 후드티를 입은 소년' },
    { id: 'avatar_girl_pink', name: '핑크 트윈테일', price: 200, img: image('avatar/avatar_girl_pink'), desc: '깜직한 양갈래 머리 소녀' },
    { id: 'avatar_boy_dino', name: '공룡 잠옷 소년', price: 300, img: image('avatar/avatar_boy_dino'), desc: '공룡 잠옷을 입은 귀요미' },
    { id: 'avatar_girl_cat', name: '고양이 후드 소녀', price: 300, img: image('avatar/avatar_girl_cat'), desc: '고양이 귀 후드를 쓴 소녀' },

    // Costumes - Boys
    { id: 'avatar_boy_police', name: '경찰관 소년', price: 500, img: image('avatar/avatar_boy_police'), desc: '마을을 지키는 용감한 경찰관' },
    { id: 'avatar_boy_firefighter', name: '소방관 소년', price: 500, img: image('avatar/avatar_boy_firefighter'), desc: '불을 끄는 씩씩한 소방관' },
    { id: 'avatar_boy_astronaut', name: '우주비행사', price: 500, img: image('avatar/avatar_boy_astronaut'), desc: '우주를 탐험하는 비행사' },
    { id: 'avatar_boy_wizard', name: '꼬마 마법사', price: 500, img: image('avatar/avatar_boy_wizard'), desc: '신비로운 마법을 부리는 소년' },
    { id: 'avatar_boy_superhero', name: '슈퍼 히어로', price: 600, img: image('avatar/avatar_boy_superhero'), desc: '지구를 지키는 영웅 소년' },

    // Costumes - Girls
    { id: 'avatar_girl_mermaid', name: '인어공주', price: 500, img: image('avatar/avatar_girl_mermaid'), desc: '푸른 바다의 신비로운 인어' },
    { id: 'avatar_girl_princess', name: '동화 속 공주', price: 500, img: image('avatar/avatar_girl_princess'), desc: '우아한 드레스의 공주님' },
    { id: 'avatar_girl_fairy', name: '숲의 요정', price: 500, img: image('avatar/avatar_girl_fairy'), desc: '반짝이는 날개를 가진 요정' },
    { id: 'avatar_girl_witch', name: '꼬마 마녀', price: 500, img: image('avatar/avatar_girl_witch'), desc: '빗자루를 타는 귀여운 마녀' },
    { id: 'avatar_girl_ballerina', name: '발레리나', price: 500, img: image('avatar/avatar_girl_ballerina'), desc: '아름다운 춤을 추는 발레리나' }
];

export const petItems = [
    // Classic Pets
    { id: 'hamster', name: '쫀득 햄찌', price: 150, img: image('pets/hamster'), desc: '해바라기씨를 좋아하는 국민 햄찌!' },
    { id: 'cat_siamese', name: '샴 고양이', price: 300, img: image('pets/cat_siamese'), desc: '푸른 눈이 매력적인 도도한 고양이' },
    { id: 'cat_calico', name: '삼색이', price: 300, img: image('pets/cat_calico'), desc: '행운을 가져다주는 귀여운 삼색 고양이' },

    // Forest Friends
    { id: 'forest_bear', name: '아기 곰', price: 400, img: image('pets/forest_bear'), desc: '꿀을 좋아하는 든든한 곰 친구' },
    { id: 'forest_fox', name: '불여우', price: 400, img: image('pets/forest_fox'), desc: '똑똑하고 민첩한 오렌지 여우' },
    { id: 'forest_raccoon', name: '너구리', price: 400, img: image('pets/forest_raccoon'), desc: '보들보들한 꼬리의 귀염둥이' },

    // Safari Friends
    { id: 'safari_lion', name: '정글 왕 사자', price: 500, img: image('pets/safari_lion'), desc: '듬성듬성 갈기가 멋진 사자' },
    { id: 'safari_elephant', name: '덩치 코끼리', price: 500, img: image('pets/safari_elephant'), desc: '긴 코로 물을 뿜는 커다란 친구' },
    { id: 'safari_giraffe', name: '키다리 기린', price: 500, img: image('pets/safari_giraffe'), desc: '목이 아주 긴 기린 친구' },

    // Farm Friends
    { id: 'farm_cow', name: '얼룩소', price: 350, img: image('pets/farm_cow'), desc: '건강한 우유를 주는 착한 소' },
    { id: 'farm_pig', name: '핑크 돼지', price: 300, img: image('pets/farm_pig'), desc: '먹는 걸 좋아하는 핑크색 돼지' },
    { id: 'farm_chick', name: '삐약이 병아리', price: 200, img: image('pets/farm_chick'), desc: '이제 막 태어난 노란 병아리' },

    // Sea Friends
    { id: 'sea_penguin', name: '남극 펭귄', price: 400, img: image('pets/sea_penguin'), desc: '뒤뚱뒤뚱 걷는 남극의 신사' },
    { id: 'sea_whale', name: '푸른 고래', price: 500, img: image('pets/sea_whale'), desc: '바다에서 가장 큰 고래 친구' },
    { id: 'sea_shark', name: '아기 상어', price: 500, img: image('pets/sea_shark'), desc: '뚜루루뚜루~ 귀여운 상어' },

    // Special Pets
    { id: 'pet_red_panda', name: '레서판다', price: 600, img: image('pets/pet_red_panda'), desc: '세상에서 제일 귀여운 레서판다' },
    { id: 'pet_parrot', name: '말하는 앵무새', price: 400, img: image('pets/pet_parrot'), desc: '내 말을 따라 하는 알록달록 앵무새' },
    { id: 'pet_frog', name: '초록 개구리', price: 300, img: image('pets/pet_frog'), desc: '폴짝폴짝 뛰는 귀여운 개구리' }
];

export const furnitureItems = [
    { id: 'f_bed', name: '폭신폭신 침대', price: 400, icon: '🛏️', desc: '펫들이 쉴 수 있는 편안한 침대예요.' },
    { id: 'f_desk', name: '공부용 책상', price: 350, icon: '🪑', desc: '수학 공부를 더 열심히 할 수 있는 책상!' },
    { id: 'f_plant', name: '파릇파릇 화분', price: 150, icon: '🪴', desc: '방 안을 상쾌하게 만들어주는 초록 식물' },
    { id: 'f_bookshelf', name: '비밀 책꽂이', price: 450, icon: '📚', desc: '수학의 원리가 담긴 책들이 가득해요.' },
    { id: 'f_window', name: '꿈꾸는 창문', price: 300, icon: '🪟', desc: '멋진 풍경이 보이는 커다란 창문' },
    { id: 'f_carpet', name: '무지개 카페트', price: 250, icon: '🧶', desc: '방 분위기를 화사하게 바꿔주는 카페트' },
    { id: 'f_lamp', name: '반짝 스탠드', price: 200, icon: '💡', desc: '밤에도 공부할 수 있게 밝혀주는 조명' },
    { id: 'f_clock', name: '뻐꾸기 시계', price: 300, icon: '🕰️', desc: '시간의 원리를 배울 수 있는 예쁜 시계' }
];

export const couponItems = [
    { id: 'c1', name: '유튜브 30분 보기', price: 500, icon: '📺', type: 'coupon' },
    { id: 'c2', name: '간식 1개 획득권', price: 300, icon: '🍪', type: 'coupon' },
    { id: 'c3', name: '게임 1시간 이용권', price: 1000, icon: '🎮', type: 'coupon' },
    { id: 'c4', name: '장난감 쇼핑권', price: 2000, icon: '🧸', type: 'coupon' },
];
