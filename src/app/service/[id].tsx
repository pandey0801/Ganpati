import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '@/components/common/AppText';
import EmptyState from '@/components/common/EmptyState';
import ServiceLoadState from '@/components/services/ServiceLoadState';
import WorkerLoadState from '@/components/workers/WorkerLoadState';
import WorkerImage from '@/components/workers/WorkerImage';
import { colors } from '@/constants/colors';
import { useServices } from '@/hooks/useServices';
import { useWorkers } from '@/hooks/useWorkers';
import { translateAvailability } from '@/i18n/serviceNames';
import { localizeService } from '@/utils/serviceLocalization';
import { openSafeLink } from '@/utils/safeLinking';

const WORKER_LOAD_MORE_THRESHOLD = 150;

const featureItems = [
  { icon: 'shield-checkmark-outline', label: 'serviceDetail.verifiedWorkers' },
  { icon: 'location-outline', label: 'serviceDetail.trustedLocal' },
  { icon: 'cash-outline', label: 'serviceDetail.affordablePricing' },
];

export default function ServiceDetailScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const { id } = useLocalSearchParams<{ id: string }>();
  const { services, isLoading, error, retry } = useServices();
  const {
    workers: serviceWorkers,
    isLoading: areWorkersLoading,
    isLoadingMore: areWorkersLoadingMore,
    hasMore: hasMoreServiceWorkers,
    error: workersError,
    loadMore: loadMoreServiceWorkers,
    refresh: refreshServiceWorkers,
    retry: retryWorkers,
  } = useWorkers({ serviceId: id });
  const lastRequestedWorkerCountRef = useRef<number | null>(null);
  const service = services.find((item) => item.id === id);
  const localizedService = service ? localizeService(service, language) : undefined;

  const openContactLink = async (url: string) => {
    if (!(await openSafeLink(url))) {
      Alert.alert(t('contact.openError'));
    }
  };

  const handleRefreshWorkers = () => {
    lastRequestedWorkerCountRef.current = null;
    refreshServiceWorkers();
  };

  const renderNavigationBar = () => (
    <View style={styles.navBar}>
      <Pressable
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/services');
          }
        }}
        accessibilityRole="button"
        style={styles.iconButton}
      >
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </Pressable>

      <AppText variant="subtitle" style={styles.navTitle}>
        Ganpati
      </AppText>

      <Pressable
        accessibilityRole="button"
        style={styles.iconButton}
        onPress={() => {}}
      >
        <Ionicons name="heart-outline" size={21} color={colors.text} />
      </Pressable>
    </View>
  );

  if (isLoading || error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.stateContent}>
          {renderNavigationBar()}
          <ServiceLoadState
            status={isLoading ? 'loading' : 'error'}
            message={error ? t('common.checkConnection') : undefined}
            onRetry={error ? retry : undefined}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (!service) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          title={t('serviceDetail.notFoundTitle')}
          message={t('serviceDetail.notFoundMessage')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={areWorkersLoading && serviceWorkers.length > 0}
            onRefresh={handleRefreshWorkers}
          />
        }
        onScroll={({ nativeEvent }) => {
          const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
          const distanceFromBottom =
            contentSize.height - layoutMeasurement.height - contentOffset.y;

          if (distanceFromBottom > WORKER_LOAD_MORE_THRESHOLD) {
            return;
          }

          if (
            contentOffset.y <= 0 ||
            contentSize.height <= layoutMeasurement.height ||
            serviceWorkers.length === 0 ||
            areWorkersLoading ||
            areWorkersLoadingMore ||
            !hasMoreServiceWorkers ||
            lastRequestedWorkerCountRef.current === serviceWorkers.length
          ) {
            return;
          }

          lastRequestedWorkerCountRef.current = serviceWorkers.length;
          void loadMoreServiceWorkers();
        }}
      >
        {renderNavigationBar()}

        <View style={styles.bannerCard}>
          <View style={styles.bannerTextWrap}>
            <AppText variant="title" style={styles.bannerTitle}>
              {localizedService?.name}
            </AppText>
            {/* <AppText style={styles.bannerSubtitle}>
              {localizedService?.category || t('serviceDetail.defaultCategory')}
            </AppText> */}
          </View>

          <View style={styles.bannerArtWrap}>
            <Image source={{ uri: service.image }} style={styles.bannerImage} />
          </View>
        </View>

        <View style={styles.featureRow}>
          {featureItems.map((item) => (
            <View key={item.label} style={styles.featurePill}>
              <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={14} color={colors.success} />
              <AppText style={styles.featureText}>{t(item.label)}</AppText>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <AppText variant="subtitle" style={styles.sectionTitle}>
            {t('serviceDetail.workersLoaded', { count: serviceWorkers.length })}
          </AppText>

          <Pressable style={styles.filterButton} accessibilityRole="button">
            <Ionicons name="filter-outline" size={15} color={colors.text} />
            <AppText style={styles.filterText}>{t('serviceDetail.sort')}</AppText>
          </Pressable>
        </View>

        {areWorkersLoading && serviceWorkers.length === 0 ? (
          <WorkerLoadState status="loading" />
        ) : workersError && serviceWorkers.length === 0 ? (
          <WorkerLoadState
            status="error"
            message={t('common.checkConnection')}
            onRetry={retryWorkers}
          />
        ) : serviceWorkers.length === 0 ? (
          <EmptyState
            title={t('serviceDetail.noWorkers')}
            message={t('serviceDetail.checkBack')}
          />
        ) : (
          <>
            {serviceWorkers.map((worker) => (
              <Pressable
                key={worker.id}
                style={styles.workerCard}
                onPress={() => router.push({ pathname: '/worker/[id]', params: { id: worker.id } })}
              >
                <View style={styles.cardTopRow}>
                  <WorkerImage uri={worker.image} style={styles.avatar} />

                  <Pressable
                    accessibilityRole="button"
                    style={styles.favoriteButton}
                    onPress={(event) => {
                      event.stopPropagation();
                    }}
                  >
                    <Ionicons name="heart-outline" size={16} color={colors.textMuted} />
                  </Pressable>
                </View>

                <View style={styles.workerMeta}>
                  <AppText variant="subtitle" style={styles.workerName}>
                    {worker.name}
                  </AppText>
                  {/* <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color="#FBBF24" />
                  <AppText style={styles.ratingText}>
                    {worker.rating ?? 4.8} ({(worker.rating ? 120 : 96)} reviews)
                  </AppText>
                </View> */}
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="briefcase-outline" size={14} color={colors.textMuted} />
                  <AppText style={styles.infoText}>{t('serviceDetail.experience')}</AppText>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                  <AppText style={styles.infoText}>{worker.location}</AppText>
                </View>

                <View style={styles.statusRow}>
                  <View style={styles.statusBadge}>
                    <AppText style={styles.statusText}>
                      {translateAvailability(worker.availability, t)}
                    </AppText>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <Pressable
                    style={[styles.actionButton, styles.callButton]}
                    onPress={() => {
                      void openContactLink(`tel:${worker.phone}`);
                    }}
                  >
                    <Ionicons name="call-outline" size={16} color={colors.text} />
                    <AppText style={styles.callButtonText}>{t('serviceDetail.call')}</AppText>
                  </Pressable>

                  <Pressable
                    style={[styles.actionButton, styles.whatsappButton]}
                    onPress={() => {
                      void openContactLink(
                        `https://wa.me/${worker.phone.replace(/[^\d]/g, '')}`,
                      );
                    }}
                  >
                    <Ionicons name="logo-whatsapp" size={16} color={colors.surface} />
                    <AppText style={styles.whatsappText}>{t('serviceDetail.whatsapp')}</AppText>
                  </Pressable>
                </View>
              </Pressable>
            ))}
            {areWorkersLoadingMore ? <WorkerLoadState status="loading" /> : null}
            {workersError ? (
              <WorkerLoadState
                status="error"
                message={t('common.checkConnection')}
                onRetry={retryWorkers}
              />
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
  },
  stateContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  navTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 18,
    minHeight: 150,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  bannerTextWrap: {
    flex: 1,
    paddingRight: 8,
  },
  bannerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 34,
  },
  bannerSubtitle: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  bannerArtWrap: {
    width: 110,
    height: 110,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerImage: {
    width: 110,
    height: 110,
    borderRadius: 20,
  },
  featureRow: {
    flexDirection: 'row',
    marginTop: 18,
    marginBottom: 20,
    gap: 10,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  featureText: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  workerCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E7EBF0',
    padding: 14,
    marginBottom: 14,
    shadowColor: '#111827',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
  },
  favoriteButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  workerMeta: {
    marginBottom: 10,
  },
  workerName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 26,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    marginLeft: 6,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  infoText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  statusRow: {
    marginTop: 10,
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EAF7EE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusText: {
    color: colors.success,
    fontSize: 11,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
  },
  callButton: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.border,
  },
  callButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  whatsappButton: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  whatsappText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
});
