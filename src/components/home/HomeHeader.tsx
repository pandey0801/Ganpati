import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import AppText from '@/components/common/AppText';
import { colors } from '@/constants/colors';

const cardBorder = colors.border;

interface HomeHeaderProps {
  locationLabel: string;
  languageToggleLabel: string;
  languageToggleAccessibilityLabel: string;
  notificationAccessibilityLabel: string;
  onLanguageToggle: () => void;
}

export default function HomeHeader({
  locationLabel,
  languageToggleLabel,
  languageToggleAccessibilityLabel,
  notificationAccessibilityLabel,
  onLanguageToggle,
}: HomeHeaderProps) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.headerTextWrap}>
        <AppText style={styles.brandName}>Ganpati</AppText>
        <View style={styles.locationRow}>
          <AppText style={styles.locationText}>📍 {locationLabel}</AppText>
          <Ionicons name="chevron-down" size={12} color={colors.textMuted} />
        </View>
      </View>

      <View style={styles.headerActions}>
        <Pressable
          style={styles.languageButton}
          accessibilityRole="button"
          accessibilityLabel={languageToggleAccessibilityLabel}
          hitSlop={4}
          onPress={onLanguageToggle}
        >
          <AppText style={styles.languageButtonText}>{languageToggleLabel}</AppText>
        </Pressable>
        <Pressable
          style={styles.notificationButton}
          accessibilityRole="button"
          accessibilityLabel={notificationAccessibilityLabel}
          onPress={() => {}}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTextWrap: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    lineHeight: 32,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginRight: 4,
  },
  notificationButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: cardBorder,
    shadowColor: '#1F2937',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  languageButton: {
    minHeight: 44,
    paddingHorizontal: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageButtonText: {
    color: colors.primaryDark,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
});
