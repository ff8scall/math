import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { getStorageData, updateCoins, addToInventory, addCoupon, setStorageData, updateAvatar, updatePet } from '../utils/storage/storageManager';
import { avatarItems, petItems, furnitureItems, couponItems } from '../data/shopItems';
import { generateSaveCode, parseSaveCode, generateCouponCode } from '../utils/storage/codeGenerator';
import styles from './Shop.module.css';
import confetti from 'canvas-confetti';

const Shop = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(getStorageData());
    const [tab, setTab] = useState('character'); // 'character', 'pets', 'coupons'
    const [inputCode, setInputCode] = useState('');
    const [generatedCode, setGeneratedCode] = useState('');
    const [showCodeModal, setShowCodeModal] = useState(false);
    const [couponModal, setCouponModal] = useState(null);

    useEffect(() => {
        setData(getStorageData());
        const handleStorageUpdate = () => setData(getStorageData());
        window.addEventListener('storage-update', handleStorageUpdate);
        return () => window.removeEventListener('storage-update', handleStorageUpdate);
    }, []);

    const buyItem = (item) => {
        if (data.coins < item.price) {
            alert('코인이 부족해요! 문제를 더 풀고 오세요.');
            return;
        }

        if (item.type === 'coupon') {
            if (!window.confirm(`${item.name}을(를) 구매하시겠어요? ${item.price}코인이 사용됩니다.`)) return;
            updateCoins(-item.price);
            const code = generateCouponCode(item.name);
            addCoupon(item.name, code);
            setCouponModal({ name: item.name, code });
            confetti({ particleCount: 150, spread: 100 });
            return;
        }

        if (data.inventory.includes(item.id)) {
            alert('이미 보유하고 있는 아이템이에요!');
            return;
        }

        updateCoins(-item.price);
        addToInventory(item.id);
        confetti({ particleCount: 50, spread: 60 });
        alert(`${item.name} 아이템을 획득했습니다! 내 방에서 배치해 보세요.`);
    };

    const selectAvatarAction = (item) => {
        if (item.price > 0 && !data.inventory.includes(item.id)) {
            if (window.confirm(`${item.name} 캐릭터를 분양받으시겠어요? ${item.price} 코인이 필요합니다.`)) {
                buyItem(item);
            }
        } else {
            updateAvatar(item.id);
            confetti({ particleCount: 20, spread: 40 });
        }
    };

    const selectPetAction = (id) => {
        if (!data.inventory.includes(id)) {
            const item = petItems.find(p => p.id === id);
            buyItem({ ...item, type: 'pet' });
        } else {
            updatePet(data.selectedPet === id ? null : id);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.info}>
                    <h1>매쓰 펫토리 상점 🏪</h1>
                    <p className={styles.subtitle}>열심히 공부한 당신, 멋지게 꾸며보세요!</p>
                </div>
                <div className={styles.wallet}>
                    <div className={styles.coinCount}>
                        <span className={styles.coinIcon}>💰</span>
                        <span className={styles.coinAmount}>{data.coins}</span>
                    </div>
                    <Button onClick={() => navigate('/myroom')} variant="secondary" size="small">🏠 내 방</Button>
                </div>
            </header>

            <nav className={styles.tabs}>
                <button className={tab === 'character' ? styles.activeTab : ''} onClick={() => setTab('character')}>👤 캐릭터</button>
                <button className={tab === 'pets' ? styles.activeTab : ''} onClick={() => setTab('pets')}>🐾 펫 친구들</button>
                <button className={tab === 'furniture' ? styles.activeTab : ''} onClick={() => setTab('furniture')}>🏠 가구</button>
                <button className={tab === 'coupons' ? styles.activeTab : ''} onClick={() => setTab('coupons')}>🎟️ 쿠폰</button>
            </nav>

            <div className={styles.mainContent}>
                {tab === 'character' && (
                    <div className={styles.grid}>
                        {avatarItems.map(item => (
                            <div key={item.id} className={`${styles.itemCard} ${data.inventory.includes(item.id) || item.price === 0 ? styles.owned : ''} ${data.selectedAvatar === item.id ? styles.selected : ''}`}>
                                <div className={styles.avatarImgBox}>
                                    <img src={item.img} alt={item.name} className={styles.avatarImg} loading="lazy" />
                                </div>
                                <h3>{item.name}</h3>
                                <p>{item.desc}</p>
                                <div className={styles.priceTag}>{(data.inventory.includes(item.id) || item.price === 0) ? '보유중' : `${item.price} 코인`}</div>
                                <Button
                                    onClick={() => selectAvatarAction(item)}
                                    variant={data.selectedAvatar === item.id ? 'accent' : 'primary'}
                                    fullWidth
                                >
                                    {(data.inventory.includes(item.id) || item.price === 0)
                                        ? (data.selectedAvatar === item.id ? '선택됨' : '선택하기')
                                        : '분양받기'}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
                {tab === 'pets' && (
                    <div className={styles.grid}>
                        {petItems.map(item => (
                            <div key={item.id} className={`${styles.itemCard} ${data.inventory.includes(item.id) ? styles.owned : ''} ${data.selectedPet === item.id ? styles.selected : ''}`}>
                                <div className={styles.petIconBox}>
                                    <img src={item.img} alt={item.name} className={styles.petItemImg} loading="lazy" />
                                </div>
                                <h3>{item.name}</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666', height: '40px' }}>{item.desc}</p>
                                <div className={styles.priceTag}>{data.inventory.includes(item.id) ? '보유중' : `${item.price} 코인`}</div>
                                <Button
                                    onClick={() => selectPetAction(item.id)}
                                    variant={data.inventory.includes(item.id) ? (data.selectedPet === item.id ? 'accent' : 'secondary') : 'primary'}
                                    fullWidth
                                >
                                    {data.inventory.includes(item.id)
                                        ? (data.selectedPet === item.id ? '함께하는 중' : '데려가기')
                                        : '분양받기'}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'furniture' && (
                    <div className={styles.grid}>
                        {furnitureItems.map(item => (
                            <div key={item.id} className={`${styles.itemCard} ${data.inventory.includes(item.id) ? styles.owned : ''}`}>
                                <div className={styles.furnitureIconBox}>{item.icon}</div>
                                <h3>{item.name}</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666', height: '40px' }}>{item.desc}</p>
                                <div className={styles.priceTag}>{data.inventory.includes(item.id) ? '보유중' : `${item.price} 코인`}</div>
                                <Button
                                    onClick={() => buyItem(item)}
                                    variant={data.inventory.includes(item.id) ? 'secondary' : 'primary'}
                                    fullWidth
                                    disabled={data.inventory.includes(item.id)}
                                >
                                    {data.inventory.includes(item.id) ? '이미 보유함' : '구매하기'}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'coupons' && (
                    <div className={styles.grid}>
                        {couponItems.map(item => (
                            <div key={item.id} className={styles.couponCard}>
                                <div className={styles.couponIcon}>{item.icon}</div>
                                <div className={styles.couponLabel}>부모님과 약속 쿠폰</div>
                                <h3>{item.name}</h3>
                                <div className={styles.priceTag}>{item.price} 코인</div>
                                <Button onClick={() => buyItem(item)} variant="accent" fullWidth>쿠폰 구매</Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <footer className={styles.footer}>
                <div className={styles.secretCode}>
                    <h4>🔐 부모님 보관용 코드</h4>
                    <div className={styles.codeRow}>
                        <input type="text" placeholder="코드를 입력해 불러오기" value={inputCode} onChange={(e) => setInputCode(e.target.value)} />
                        <Button onClick={() => {
                            const loaded = parseSaveCode(inputCode);
                            if (loaded) { setStorageData({ ...getStorageData(), ...loaded }); setInputCode(''); alert('저장해 둔 기록을 불러왔어요!'); }
                            else alert('코드가 맞지 않아요. 빠진 글자가 없는지 확인해 주세요.');
                        }} variant="ghost" size="small">불러오기</Button>
                    </div>
                    <button onClick={() => { setGeneratedCode(generateSaveCode(data)); setShowCodeModal(true); }} className={styles.backupBtn}>내 점수 백업 코드 만들기</button>
                </div>
            </footer>

            {couponModal && (
                <div className={styles.modalOverlay} onClick={() => setCouponModal(null)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2>🎟️ 쿠폰이 도착했어요!</h2>
                        <div className={styles.bigCoupon}>
                            <div className={styles.couponTop}>{couponModal.name}</div>
                            <div className={styles.couponCode}>{couponModal.code}</div>
                            <p>부모님께 이 화면을 보여드리고<br />약속하신 보상을 받으세요!</p>
                        </div>
                        <Button onClick={() => setCouponModal(null)}>확인</Button>
                    </div>
                </div>
            )}

            {showCodeModal && (
                <div className={styles.modalOverlay} onClick={() => setShowCodeModal(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h3>💾 백업용 비밀 코드</h3>
                        <p>이 코드를 메모장 등에 적어두면 다른 기기에서도 내 점수와 아이템을 불러올 수 있어요!</p>
                        <textarea readOnly value={generatedCode} style={{ width: '100%', height: '100px', margin: '15px 0', padding: '10px' }} />
                        <Button onClick={() => setShowCodeModal(false)}>닫기</Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Shop;
