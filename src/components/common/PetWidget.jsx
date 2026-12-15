import React from 'react';
import { motion } from 'framer-motion';
import { petItems } from '../../data/shopItems';
import styles from './PetWidget.module.css';

const PetWidget = ({ selectedPet, activeBuffs }) => {
    const isHappy = activeBuffs && Object.values(activeBuffs).some(expiry => expiry > Date.now());
    
    const pet = petItems.find((item) => item.id === selectedPet);
    const petStatus = !pet ? '코인을 모아 상점에서 펫을 데려오세요!'
        : isHappy ? '배불러요! 지금 문제를 맞히면 코인을 더 받아요 ✨' : '배고파요... 내 방에서 간식을 주세요! 🦴';

    return (
        <motion.div 
            className={styles.container}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className={styles.avatarArea}>
                <motion.span 
                    className={styles.emoji}
                    animate={isHappy ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                >
                    {pet ? <img src={pet.img} alt="" width="64" height="64" /> : '🥚'}
                </motion.span>
                {isHappy && <div className={styles.sparkle}>✨</div>}
            </div>
            <div className={styles.infoArea}>
                <h3 className={styles.name}>{pet?.name ?? '나의 첫 펫'}</h3>
                <p className={styles.status}>{petStatus}</p>
            </div>
        </motion.div>
    );
};

export default PetWidget;
