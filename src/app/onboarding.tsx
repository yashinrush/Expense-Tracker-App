import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Dimensions, useColorScheme } from 'react-native';
import { router } from 'expo-router';
import GlassCard from '../components/GlassCard';

const { width } = Dimensions.get('window');

const slides = [
  {
    title: 'Track Every Penny',
    desc: 'Easily log your income and expenses, scan receipts, and monitor where your money goes.',
    color: '#FF6B6B',
  },
  {
    title: 'Smart Budgets',
    desc: 'Set category-based budgets and receive intelligent notifications before you overspend.',
    color: '#2EC4B6',
  },
  {
    title: 'Grow Your Savings',
    desc: 'Define targets for your financial goals and visually monitor your progress over time.',
    color: '#007AFF',
  },
];

export default function Onboarding() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [activeIdx, setActiveIdx] = useState(0);

  const handleNext = () => {
    if (activeIdx < slides.length - 1) {
      setActiveIdx(activeIdx + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const currentSlide = slides[activeIdx];

  return (
    <View style={[styles.container, isDark ? styles.bgDark : styles.bgLight]}>
      <View style={styles.topBar}>
        <Text style={[styles.logoText, isDark ? styles.textWhite : styles.textBlack]}>EXPENSE.</Text>
        <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Visual illustration area (fintech gradient badge) */}
      <View style={styles.illustrationContainer}>
        <View style={[styles.circle, { backgroundColor: currentSlide.color }]} />
        <GlassCard style={styles.glassCard}>
          <Text style={styles.cardHeader}>$8,245.50</Text>
          <Text style={styles.cardSub}>Current Assets Balance</Text>
          <View style={styles.cardBadge}>
            <Text style={styles.cardBadgeText}>+18.4% monthly saving rate</Text>
          </View>
        </GlassCard>
      </View>

      <View style={styles.textSection}>
        <Text style={[styles.title, isDark ? styles.textWhite : styles.textBlack]}>
          {currentSlide.title}
        </Text>
        <Text style={styles.desc}>
          {currentSlide.desc}
        </Text>
      </View>

      {/* Indicators */}
      <View style={styles.indicatorContainer}>
        {slides.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.indicator,
              activeIdx === idx ? styles.indicatorActive : styles.indicatorInactive,
            ]}
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.nextBtn, { backgroundColor: currentSlide.color }]}
        onPress={handleNext}
      >
        <Text style={styles.nextBtnText}>
          {activeIdx === slides.length - 1 ? 'Get Started' : 'Next'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  bgLight: { backgroundColor: '#F8F9FB' },
  bgDark: { backgroundColor: '#0F1013' },
  textWhite: { color: '#ffffff' },
  textBlack: { color: '#000000' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  skipText: {
    fontSize: 15,
    color: '#8A8D9F',
    fontWeight: '600',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 240,
    position: 'relative',
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.25,
    position: 'absolute',
  },
  glassCard: {
    width: 240,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeader: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardSub: {
    fontSize: 12,
    color: '#A0A5B5',
    marginTop: 4,
  },
  cardBadge: {
    backgroundColor: 'rgba(46, 196, 182, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginTop: 12,
  },
  cardBadgeText: {
    color: '#2EC4B6',
    fontSize: 10,
    fontWeight: 'bold',
  },
  textSection: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  desc: {
    fontSize: 16,
    color: '#8A8D9F',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 12,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    height: 8,
    borderRadius: 4,
  },
  indicatorActive: {
    width: 24,
    backgroundColor: '#007AFF',
  },
  indicatorInactive: {
    width: 8,
    backgroundColor: 'rgba(138, 141, 159, 0.3)',
  },
  nextBtn: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
