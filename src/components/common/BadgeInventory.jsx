import React from 'react';
import { badges } from '../../data/badges';
import styles from './BadgeInventory.module.css';

const BadgeInventory = ({ ownedBadges = [] }) => (
    <div className={styles.container}>
        <h3 className={styles.title}>🏆 나의 뱃지</h3>
        <div className={styles.badgeGrid}>
            {badges.map((badge) => {
                const isOwned = ownedBadges.includes(badge.id);
                return (
                    <div key={badge.id} className={`${styles.badgeCard} ${isOwned ? styles.owned : styles.locked}`}>
                        <div className={styles.icon}>{isOwned ? badge.icon : '🔒'}</div>
                        <div className={styles.name}>{badge.name}</div>
                        <div className={styles.desc}>{badge.desc}</div>
                    </div>
                );
            })}
        </div>
    </div>
);

export default BadgeInventory;
