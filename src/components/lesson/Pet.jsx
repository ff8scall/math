import React from 'react';
import { petItems } from '../../data/shopItems';
import { useUser } from '../../context/UserContext';
import styles from './Lesson.module.css';

// The child's own pet teaches; before the first pet it is the puppy
const Pet = ({ mood, isLarge }) => {
    const { userData } = useUser();
    const pet = petItems.find(({ id }) => id === userData.selectedPet) ?? petItems[0];
    return <img src={pet.img} alt="" className={`${styles.pet} ${isLarge ? styles.petLarge : ''} ${mood === 'happy' ? styles.petHappy : ''}`} width="128" height="128" />;
};

export default Pet;
