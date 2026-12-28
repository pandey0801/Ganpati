import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, TextInput, View } from 'react-native';
// import { SafeAreaView, ScrollView, StyleSheet, TextInput, View } from 'react-native';


// import { SafeAreaView } from 'react-native-safe-area-context';


import AppHeader from '@/components/common/AppHeader';
import EmptyState from '@/components/common/EmptyState';
import WorkerCard from '@/components/workers/WorkerCard';
import WorkerLoadState from '@/components/workers/WorkerLoadState';
import { colors } from '@/constants/colors';
import { useWorkers } from '@/hooks/useWorkers';
import { filterWorkers } from '@/utils/search';
import { localizeService } from '@/utils/serviceLocalization';

const WORKER_LOAD_MORE_THRESHOLD = 150;

export default function SearchScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [isInputFocused, setIsInputFocused] = useState(false);
  const { serviceId, category, availability } = useLocalSearchParams<{
    serviceId?: string | string[];
    category?: string | string[];
    availability?: string | string[];
  }>();
  const [query, setQuery] = useState('');
  const {
    workers,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
    retry,
  } = useWorkers();
  const loadMoreTriggeredRef = useRef(false);
  const waitForScrollAwayRef = useRef(false);
  const previousWorkerCountRef = useRef(workers.length);

  useEffect(() => {
    const previousWorkerCount = previousWorkerCountRef.current;
    if (workers.length !== previousWorkerCount) {
      loadMoreTriggeredRef.current = false;
      waitForScrollAwayRef.current =
        previousWorkerCount > 0 && workers.length > previousWorkerCount;
      previousWorkerCountRef.current = workers.length;
    }
  }, [workers.length]);

  const language = i18n.resolvedLanguage ?? i18n.language;
  const selectedServiceId = Array.isArray(serviceId) ? serviceId[0] : serviceId;
  const selectedCategory = Array.isArray(category) ? category[0] : category;
  const selectedAvailability = Array.isArray(availability) ? availability[0] : availability;

  // Search and filters intentionally cover loaded pages only in this phase.


  const filteredWorkers = useMemo(
    () =>
      filterWorkers(workers, query, {
        serviceId: selectedServiceId,
        category: selectedCategory,
        availability: selectedAvailability,
      },
      (worker) =>
        worker.service
          ? localizeService(worker.service, language)
          : undefined),
    [workers, query, selectedServiceId, selectedCategory, selectedAvailability, language],
  );

  return (
    // <SafeAreaView style={styles.safeArea}>
     <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && workers.length > 0}
            onRefresh={refresh}
          />
        }
        onScroll={({ nativeEvent }) => {
          const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
          const distanceFromBottom =
            contentSize.height - layoutMeasurement.height - contentOffset.y;

          if (distanceFromBottom > WORKER_LOAD_MORE_THRESHOLD) {
            loadMoreTriggeredRef.current = false;
            waitForScrollAwayRef.current = false;
            return;
          }

          if (
            contentOffset.y <= 0 ||
            contentSize.height <= layoutMeasurement.height ||
            workers.length === 0 ||
            isLoading ||
            isLoadingMore ||
            !hasMore ||
            loadMoreTriggeredRef.current ||
            waitForScrollAwayRef.current
          ) {
            return;
          }

          loadMoreTriggeredRef.current = true;
          void loadMore();
        }}
      >
        <AppHeader title={t('search.title')} subtitle={t('search.subtitle')} />

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('search.placeholder')}
          style={[styles.input, isInputFocused && styles.inputFocused]}
          selectionColor={colors.primary}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
        />

        {isLoading && workers.length === 0 ? (
          <WorkerLoadState status="loading" />
        ) : error && workers.length === 0 ? (
          <WorkerLoadState
            status="error"
            message={t('common.checkConnection')}
            onRetry={retry}
          />
        ) : workers.length === 0 ? (
          <WorkerLoadState
            status="empty"
            message={t('workerLoad.empty')}
            onRetry={retry}
          />
        ) : (
          <View>
            {filteredWorkers.length === 0 ? (
              <EmptyState
                title={t('search.noWorkersTitle')}
                message={t('search.noWorkersMessage')}
              />
            ) : (
              filteredWorkers.map((worker) => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  onPress={() =>
                    router.push({
                      pathname: '/worker/[id]',
                      params: { id: worker.id },
                    })
                  }
                />
              ))
            )}
            {isLoadingMore ? <WorkerLoadState status="loading" /> : null}
            {error ? (
              <WorkerLoadState
                status="error"
                message={t('common.checkConnection')}
                onRetry={retry}
              />
            ) : null}
          </View>
        )}
      </ScrollView>
    {/* </SafeAreaView> */}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    color: colors.text,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
});
