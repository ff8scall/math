import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/common/Button';
import { getStorageData, setStorageData, updateAvatar, buyFood, feedPet, getActiveMultiplier, saveRoomLayout } from '../utils/storage/storageManager';
import { avatarItems, petItems, furnitureItems } from '../data/shopItems';
import styles from './MyRoom.module.css';
import confetti from 'canvas-confetti';
import { ShoppingCart, MessageCircle, UtensilsCrossed, Timer } from 'lucide-react';

const defaultTalks = [
    '주인님! 수학 공부 화이팅! 📚',
    '간식 먹으면 기분이 너무 좋아져요! ✨',
    '함께 있어서 즐거워요! 🥰',
    '수학은 정말 재밌는 것 같아요! 🧠',
    '문제를 풀 때마다 똑똑해지는 기분이에요! 🌟',
    '상점에 귀여운 친구들이 더 많대요! 🏪',
    '나랑 같이 공부해요! 🐾'
];

const petTalks = {
    'hamster': ['찍찍! 간식 줄거야?', '볼따구가 빵빵해서 기분 좋아!', '쳇바퀴 한 바퀴만 더 돌고 올게!', '해바라기씨 최고! 🌻'],
    'cat_siamese': ['야아옹~ 맛있는 냄새가 나는데?', '그루밍은 중요하다고.', '나랑 놀자!', '수학 천재 고양이가 여기 있지! 🐈'],
    'forest_bear': ['크와앙! 꿀주세요 꿀! 🍯', '겨울잠 자기엔 아직 일러요!', '힘찬 하루 보내세요! 🐻'],
    'safari_lion': ['어흥! 내가 바로 정글의 왕이다! 🦁', '나의 멋진 갈기를 보라고!', '용기를 북돋아 줄게! ✨'],
    'sea_whale': ['푸우~ 시원한 물줄기를 받아라! 🐳', '바다는 정말 넓고 푸르러요.', '깊은 바다 속 원리도 알고 싶어!'],
    'farm_pig': ['꿀꿀! 간식 더 없나요? 🍎', '진흙 목욕이 최고예요!', '뚠뚠해서 너무 귀엽죠? 🐷'],
    'pet_red_panda': ['우와! 나랑 눈 마주쳤다! 🥰', '나무 타기만큼 수학도 재밌어!', '귀염둥이 출동! 🐾']
};

const petById = Object.fromEntries(petItems.map((pet) => [pet.id, pet]));
const furnitureById = Object.fromEntries(furnitureItems.map((item) => [item.id, item]));
const FURNITURE_SIZE = { f_bed: '4rem', f_desk: '3.5rem', f_bookshelf: '4rem', f_window: '5rem', f_carpet: '6rem' };

// Offsets from the bottom centre of the room. x is a share of the half width.
const FURNITURE_SPOTS = {
    f_bed: [-0.75, -40], f_desk: [0.75, -40], f_bookshelf: [0.95, -190], f_window: [0, -330],
    f_carpet: [0.35, 10], f_plant: [-0.98, -150], f_lamp: [0.5, -130], f_clock: [-0.55, -330],
};
const PET_SPOTS = [[-0.4, 0], [0.4, 0], [-0.7, 10], [0.7, 10], [-0.25, -110], [0.25, -110], [-0.95, -60], [0.95, -60], [-0.55, -130], [0.55, -130]];

const getRoomHalf = () => Math.min(window.innerWidth - 80, 900) / 2 - 60;
// Positions saved on a bigger screen, or by older versions, are pulled back into the room
const getSpot = (saved, [x, y]) => {
    const half = getRoomHalf();
    return saved
        ? { x: Math.max(-half, Math.min(half, saved.x)), y: Math.min(20, saved.y) }
        : { x: x * half, y };
};

const DEFAULT_ROOM = { wall: '#ffffff', floor: '#f8edeb' };

const MyRoom = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(getStorageData());
    const [activeTalk, setActiveTalk] = useState({ id: null, text: '' });
    const [jumpingPet, setJumpingPet] = useState(null);
    const [showFoodShop, setShowFoodShop] = useState(false);
    const [now, setNow] = useState(Date.now());
    const constraintRef = useRef(null);
    
    const [isEditMode, setIsEditMode] = useState(false);
    const [roomLayout, setRoomLayout] = useState(data.roomLayout || {});

    useEffect(() => {
        const handleUpdate = () => {
            const latest = getStorageData();
            setData(latest);
            setRoomLayout(latest.roomLayout || {});
        };
        window.addEventListener('storage-update', handleUpdate);
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.removeEventListener('storage-update', handleUpdate);
            clearInterval(timer);
        };
    }, []);

    const myPets = data.inventory.filter(id => typeof id === 'string' && petById[id]);
    const myFurniture = data.inventory.filter(id => typeof id === 'string' && furnitureById[id]);

    const handlePetClick = (petId) => {
        if (isEditMode) return; // 편집 모드일 때는 클릭 무시
        const talks = petTalks[petId] ?? defaultTalks;
        const randomText = talks[Math.floor(Math.random() * talks.length)];
        setActiveTalk({ id: petId, text: randomText });
        setJumpingPet(petId);
        
        setTimeout(() => setJumpingPet(null), 1000);
        setTimeout(() => setActiveTalk({ id: null, text: '' }), 4000);
    };

    // The stored position is the offset from the spot where the item first stood
    const handleDragEnd = (id, start, info) => {
        saveRoomLayout({ ...roomLayout, [id]: { x: start.x + info.offset.x, y: start.y + info.offset.y } });
    };

    const handleFeed = (e, petId) => {
        e.stopPropagation();
        if (feedPet(petId)) {
            confetti({
                particleCount: 40, spread: 60, colors: ['#ffc0cb', '#ffd700'],
                origin: { x: 0.5, y: 0.7 }
            });
            setActiveTalk({ id: petId, text: '냠냠! 너무 맛있어! 30분 동안 공부 보너스가 생겼어! 🚀' });
        } else {
            alert('간식이 부족해요! 간식 상점에서 구매해 주세요.');
            setShowFoodShop(true);
        }
    };

    const handleBuyFood = () => {
        if (buyFood(50, 1)) {
            confetti();
        } else {
            alert('코인이 부족해요!');
        }
    };

    const getRemainingTime = (expiry) => {
        if (!expiry || typeof expiry !== 'number') return null;
        const diff = expiry - now;
        if (diff <= 0) return null;
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const currentMultiplier = getActiveMultiplier();
    const room = { ...DEFAULT_ROOM, ...data.roomColors };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.titleBox}>
                    <h1>🏠 {data.userName}의 방</h1>
                    <div className={styles.stats}>
                        <span className={styles.coinBadge}>💰 {data.coins.toLocaleString()}</span>
                        {currentMultiplier > 1 && (
                            <span className={styles.buffBadge}>🚀 공부 보너스 x{currentMultiplier.toFixed(1)}</span>
                        )}
                    </div>
                </div>
                <div className={styles.topBtns}>
                    <Button onClick={() => setIsEditMode(!isEditMode)} variant={isEditMode ? 'accent' : 'secondary'} size="small">
                        {isEditMode ? '✅ 배치 완료' : '🖼️ 가구 배치'}
                    </Button>
                    <Button onClick={() => setShowFoodShop(!showFoodShop)} variant="secondary" size="small"><UtensilsCrossed size={16} /> 간식 구매</Button>
                    <Button onClick={() => navigate('/shop')} variant="primary" size="small"><ShoppingCart size={16} /> 상점 가기</Button>
                </div>
            </header>

            <AnimatePresence>
                {showFoodShop && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={styles.foodShop}>
                        <div className={styles.foodShopContent}>
                            <div className={styles.snackCard}>
                                <div className={styles.snackIcon}>🍪</div>
                                <div className={styles.snackInfo}>
                                    <h4>만능 펫 간식 (1개)</h4>
                                    <p>펫에게 주면 30분 동안 코인을 더 받아요. 펫을 누르면 간식을 줄 수 있어요.</p>
                                    <div className={styles.priceRow}>
                                        <span className={styles.price}>💰 50</span>
                                        <Button onClick={handleBuyFood} size="small">구매하기</Button>
                                    </div>
                                </div>
                                <div className={styles.myStock}>내 간식: <strong>{data.foodInventory.snack}개</strong></div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className={styles.roomStage} ref={constraintRef} style={{ background: room.wall }}>
                <div className={styles.floor} style={{ background: room.floor }}></div>

                {/* 가구 렌더링 */}
                {myFurniture.map((fId) => {
                    const def = furnitureById[fId];
                    const layout = getSpot(roomLayout[fId], FURNITURE_SPOTS[fId]);
                    return (
                        <motion.div
                            key={fId}
                            className={`${styles.furnitureItem} ${isEditMode ? styles.editable : ''}`}
                            drag={isEditMode}
                            dragConstraints={constraintRef}
                            onDragEnd={(e, info) => handleDragEnd(fId, layout, info)}
                            initial={false}
                            animate={{ x: layout.x, y: layout.y }}
                            style={{ fontSize: FURNITURE_SIZE[fId] ?? '2.5rem' }}
                        >
                            {def.icon}
                            {isEditMode && <div className={styles.dragHandle}>✥</div>}
                        </motion.div>
                    );
                })}

                <div className={styles.characterContainer}>
                    <img src={avatarItems.find((item) => item.id === data.selectedAvatar)?.img ?? avatarItems[0].img} alt={`${data.userName}의 학습 캐릭터`} className={styles.avatarImg} loading="lazy" />
                    <div className={styles.nameTag}>{data.userName}</div>
                </div>

                <AnimatePresence>
                    {myPets.map((petId, index) => {
                        const expiry = data.activeBuffs?.[petId];
                        const timeLeft = getRemainingTime(expiry);
                        const pos = getSpot(roomLayout[petId], PET_SPOTS[index % PET_SPOTS.length]);

                        return (
                            <motion.div
                                key={`${petId}-${index}`}
                                className={`${styles.petContainer} ${isEditMode ? styles.editable : ''}`}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ 
                                    scale: 1, 
                                    opacity: 1, 
                                    y: jumpingPet === petId ? [pos.y, pos.y - 40, pos.y] : pos.y,
                                    x: pos.x
                                }}
                                transition={{
                                    y: jumpingPet === petId ? { duration: 0.4, repeat: 1 } : { duration: 0.3 }
                                }}
                                exit={{ scale: 0, opacity: 0 }}
                                drag={isEditMode}
                                dragConstraints={constraintRef}
                                onDragEnd={(e, info) => handleDragEnd(petId, pos, info)}
                                onClick={() => handlePetClick(petId)}
                            >
                                <AnimatePresence>
                                    {activeTalk.id === petId && (
                                        <motion.div className={styles.bubble} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                                            <MessageCircle size={14} className={styles.bubbleIcon} />
                                            {activeTalk.text}
                                            <div className={styles.feedBtn} onClick={(e) => handleFeed(e, petId)}>
                                                🍪 간식 주기
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {timeLeft && (
                                    <div className={styles.timerBadge}>
                                        <Timer size={12} /> {timeLeft}
                                    </div>
                                )}

                                <img src={petById[petId].img} alt={petById[petId].name} className={`${styles.petImg} ${timeLeft ? styles.buffed : ''}`} loading="lazy" />
                                <div className={styles.petName}>{petById[petId].name}</div>
                                {isEditMode && <div className={styles.dragHandle}>✥</div>}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            <div className={styles.controls}>
                <div className={styles.petInventory}>
                    <h3>😺 우리 집 동물 친구들</h3>
                    <div className={styles.petList}>
                        {myPets.map((petId, i) => (
                            <div key={i} className={styles.petMiniCard} onClick={() => handlePetClick(petId)}>
                                <img src={petById[petId].img} alt={petById[petId].name} />
                                <span>{petById[petId].name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.themeOptions}>
                    <h3>🎨 캐릭터 및 방 꾸미기</h3>
                    <div className={styles.themeScroll}>
                        <div className={styles.colorPicker}>
                            {['#ffffff', '#fdf0d5', '#f8edeb', '#e3f2fd', '#f3e5f5'].map(c => (
                                <button key={c} aria-label="벽 색 바꾸기" onClick={() => setStorageData({ ...getStorageData(), roomColors: { ...room, wall: c } })} style={{ background: c }} className={room.wall === c ? styles.active : ''}></button>
                            ))}
                        </div>
                        <div className={styles.avatarGridShort}>
                            {avatarItems.map(({ id, name, price, img }) => (
                                <button key={id} aria-label={name} onClick={() => {
                                    if (price === 0 || data.inventory.includes(id)) {
                                        updateAvatar(id);
                                    } else {
                                        alert('상점에서 먼저 데려와야 해요!');
                                        navigate('/shop');
                                    }
                                }} className={data.selectedAvatar === id ? styles.active : ''}>
                                    <img src={img} alt="" style={{ width: '40px' }} />
                                </button>
                            ))}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#888', textAlign: 'center' }}>상점에서 더 많은 캐릭터를 구매하세요!</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyRoom;
