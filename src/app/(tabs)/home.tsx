import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Dimensions,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';


import AppText from '@/components/common/AppText';
import AdvertisementCarousel from '@/components/home/AdvertisementCarousel';
import HomeHeader from '@/components/home/HomeHeader';
import HomeSearchSection from '@/components/home/HomeSearchSection';
import type { HomeSearchSuggestion } from '@/components/home/HomeSearchSection';
// import DonationBanner from '@/components/home/DonationBanner';
import ServiceIcon from '@/components/services/ServiceIcon';
import FeedbackRating from '@/components/home/FeedbackRating';
import ServiceLoadState from '@/components/services/ServiceLoadState';
import { BUSINESS_WHATSAPP_NUMBER } from '@/constants/businessContact';
import { colors } from '@/constants/colors';
import { useServices } from '@/hooks/useServices';
import { setAppLanguage } from '@/i18n';
import { categoryToServiceId, getHomeCategories, moreCategory } from '@/utils/homeCategories';
import { localizeService } from '@/utils/serviceLocalization';

const cardBorder = colors.border;

export default function HomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [searchText, setSearchText] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { services, isLoading, error, retry } = useServices('created_at');
  const screenWidth = Dimensions.get('window').width;
  const gridItemWidth = (screenWidth - 32 - 3 * 10) / 4;
  const language = i18n.resolvedLanguage ?? i18n.language;
  const homeCategories = useMemo(
    () => getHomeCategories(services, language),
    [services, language],
  );
  const popularCategories = homeCategories.filter((category) =>
    ['ac-repair', 'electrical', 'plumbing', 'painting'].includes(category.id),
  );
  const allCategories = [
    ...homeCategories,
    { ...moreCategory, name: t('home.more') },
  ];

  const navigateToServices = (categoryId?: string, query?: string) => {
    if (!categoryId && !query) {
      router.push('/services');
      return;
    }

    router.push({
      pathname: '/services',
      params: {
        ...(categoryId && categoryId !== 'more' ? { category: categoryId } : {}),
        ...(query && query.trim() ? { query: query.trim() } : {}),
      },
    });
  };

  const navigateToServiceDetail = (categoryId?: string) => {
    if (!categoryId || categoryId === 'more') {
      router.push('/services');
      return;
    }

    const serviceId = categoryToServiceId[categoryId] ?? categoryId;
    router.push({ pathname: '/service/[id]', params: { id: serviceId } });
  };

  const handleSearchSubmit = () => {
    const trimmedQuery = searchText.trim();
    navigateToServices(undefined, trimmedQuery);
  };

  const handleLanguageToggle = () => {
    const nextLanguage = i18n.language === 'hi' ? 'en' : 'hi';
    void setAppLanguage(nextLanguage).catch((cause: unknown) => {
      console.error('Unable to save language preference:', cause);
      Alert.alert(t('language.saveErrorTitle'), t('language.saveErrorMessage'));
    });
  };

  const handleWhatsAppRegistration = async () => {
    const phoneNumber = BUSINESS_WHATSAPP_NUMBER.trim();
    if (!/^\d{8,15}$/.test(phoneNumber)) {
      Alert.alert(t('home.whatsappUnavailableTitle'), t('home.whatsappNumberNotConfigured'));
      return;
    }

    const message = [
      'Hello Ganpati Suvidha Team,',
      '',
      'I want to list my service on Ganpati Suvidha. Please guide me through the registration process.',
      // '',
      // 'My details are:',
      // 'Name:',
      // 'Mobile Number:',
      // 'Service Category:',
      // 'City / Locality:',
      // 'Short Description of Service:',
      // '',
      // 'Please guide me through the registration process.',
      '',
      'Thank you.',
    ].join('\n');
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    const webWhatsAppUrl = `https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`;

    try {
      await Linking.openURL(whatsappUrl);
    } catch (cause) {
      if (__DEV__) {
        console.warn('[home] Unable to open WhatsApp link', {
          errorType: cause instanceof Error ? cause.name : typeof cause,
        });
      }

      try {
        await Linking.openURL(webWhatsAppUrl);
      } catch (fallbackCause) {
        if (__DEV__) {
          console.warn('[home] Unable to open WhatsApp Web link', {
            errorType: fallbackCause instanceof Error ? fallbackCause.name : typeof fallbackCause,
          });
        }
        Alert.alert(t('home.whatsappUnavailableTitle'), t('home.whatsappOpenError'));
      }
    }
  };

  const searchResults = useMemo<HomeSearchSuggestion[]>(() => {
  const query = searchText.trim().toLowerCase();

  if (!query) {
    return [];
  }

  return services
    .filter((service) => {
      const name = service.name?.toLowerCase() ?? '';
      const description = service.description?.toLowerCase() ?? '';
      const category = service.category?.toLowerCase() ?? '';
      const id = service.id?.toLowerCase() ?? '';
      const localizedService = localizeService(service, language);
      const localizedName = localizedService.name.toLowerCase();
      const localizedDescription = localizedService.description?.toLowerCase() ?? '';
      const localizedCategory = localizedService.category?.toLowerCase() ?? '';

      return (
        name.includes(query) ||
        localizedName.includes(query) ||
        description.includes(query) ||
        localizedDescription.includes(query) ||
        category.includes(query) ||
        localizedCategory.includes(query) ||
        id.includes(query)
      );
    })
    .slice(0, 8)
    .map((service) => {
      const localizedService = localizeService(service, language);
      return {
        id: service.id,
        icon: service.icon,
        title: localizedService.name,
        subtitle: localizedService.category ?? t('common.service'),
        route: {
          pathname: '/service/[id]' as const,
          params: { id: service.id },
        },
      };
    });
  }, [searchText, services, language, t]);

  const homeHeaderProps = {
    locationLabel: t('home.location'),
    languageToggleLabel: t(i18n.language === 'hi' ? 'language.english' : 'language.hindi'),
    languageToggleAccessibilityLabel: t(
      i18n.language === 'hi' ? 'language.switchToEnglish' : 'language.switchToHindi',
    ),
    notificationAccessibilityLabel: t('home.notification'),
    onLanguageToggle: handleLanguageToggle,
  };

  if (isLoading) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.stateScreenContent}>
          <HomeHeader {...homeHeaderProps} />
          <ServiceLoadState status="loading" />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.stateScreenContent}>
          <HomeHeader {...homeHeaderProps} />
          <ServiceLoadState status="error" message={t('common.checkConnection')} onRetry={retry} />
        </View>
      </View>
    );
  }

  if (services.length === 0) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.stateScreenContent}>
          <HomeHeader {...homeHeaderProps} />
          <ServiceLoadState
            status="empty"
            message={t('services.noneAvailable')}
            onRetry={retry}
          />
        </View>
      </View>
    );
  }

  return (
    // <SafeAreaView style={styles.safeArea}>
      <View style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <HomeHeader {...homeHeaderProps} />

        <HomeSearchSection
          searchText={searchText}
          isSearchFocused={isSearchFocused}
          suggestions={searchResults}
          searchPlaceholder={t('home.searchPlaceholder')}
          noResultsMessage={t('home.noServicesFound')}
          onSearchTextChange={setSearchText}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          onSubmit={handleSearchSubmit}
          onSelectSuggestion={(route) => {
            setSearchText('');
            router.push(route);
          }}
        />

        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>{t('home.popularCategories')}</AppText>
          <Pressable onPress={() => navigateToServices()}>
            <AppText style={styles.seeAll}>{t('home.seeAll')}</AppText>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
          bounces={false}
        >
          {popularCategories.map((category) => (
            <Pressable
              key={category.id}
              style={styles.popularCard}
              onPress={() => navigateToServiceDetail(category.id)}
            >
              <View style={[styles.categoryIconWrap, { backgroundColor: category.tint }]}>
                {category.ionIcon ? (
                  <Ionicons name={category.ionIcon} size={20} color={colors.primary} />
                ) : (
                  <ServiceIcon icon={category.supabaseIcon} size={22} textStyle={styles.categoryEmoji} />
                )}
              </View>
              <AppText style={styles.categoryLabel}>{category.name}</AppText>
            </Pressable>
          ))}
        </ScrollView>

        {/* <DonationBanner /> */}
        <AdvertisementCarousel />

        <View style={styles.bannerWrapper}>
          <LinearGradient
            // start={{ x: 0, y: 0 }}
            // end={{ x: 1, y: 0 }}
            // style={styles.banner}
            colors={[colors.primaryLight, colors.primary]}
            start={{ x: 0, y: 0 }} // Starts at the far left
            end={{ x: 1, y: 0 }}   // Ends at the far right
            style={styles.banner}
          >
            <View style={styles.bannerContent}>
              <AppText style={styles.bannerTitle}>{t('home.bannerTitle')}</AppText>

              {/* <AppText style={styles.bannerSubtitle}>{t('home.bannerSubtitle')}</AppText> */}

              <Pressable
                style={styles.bannerAction}
                onPress={() => navigateToServices()}
              >
                <Ionicons name="arrow-forward" size={20} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.bannerImageWrapper}>
              <Image
                source={require('../../../assets/images/ganpati-icon.png')}
                style={styles.bannerImage}
                resizeMode="contain"
              />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.sectionHeaderTopSpacing}>
          <AppText style={styles.sectionTitle}>{t('home.allCategories')}</AppText>
        </View>

        <View style={styles.gridContainer}>
          {allCategories.map((category) => (
            <Pressable
              key={category.id}
              style={[styles.gridItem, { width: gridItemWidth }]}
              onPress={() => navigateToServiceDetail(category.id)}
            >
              <View style={[styles.gridIconWrap, { backgroundColor: category.tint }]}>
                {category.ionIcon ? (
                  <Ionicons name={category.ionIcon} size={17} color={colors.primary} />
                ) : (
                  <ServiceIcon icon={category.supabaseIcon} size={22} textStyle={styles.categoryEmoji} />
                )}
              </View>
              <AppText style={styles.gridLabel}>{category.name}</AppText>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.otherServicesButton} onPress={() => navigateToServices()}>
          <View style={styles.otherServicesLeft}>
            <Ionicons name="grid-outline" size={18} color={colors.text} />
            <AppText style={styles.otherServicesText}>{t('home.otherServices')}</AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.text} />
        </Pressable>

        <View style={styles.whatsappBanner}>
          <View style={styles.promoContent}>
            <View style={styles.whatsappIcon}>
              <Ionicons name="logo-whatsapp" size={23} color="#198754" />
            </View>
            <View style={styles.promoTextWrap}>
              <AppText style={styles.promoTitle}>{t('home.whatsappTitle')}</AppText>
              <AppText style={styles.promoText}>{t('home.whatsappSubtitle')}</AppText>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleWhatsAppRegistration()}
                style={styles.whatsappButton}
              >
                <Ionicons name="logo-whatsapp" size={17} color={colors.surface} />
                <AppText style={styles.whatsappButtonText}>
                  {t('home.whatsappContinue')}
                </AppText>
              </Pressable>
            </View>
          </View>
        </View>

        {/* <DonationBanner /> */}
        <FeedbackRating />

        {/* <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('home.listBusiness')}. ${t('home.registerWorker')}`}
          style={styles.promoBanner}
          onPress={() => router.push('/worker/register')}
        >
          <View style={styles.promoContent}>
            <View style={styles.promoIcon}>
              <Ionicons name="briefcase-outline" size={22} color={colors.primary} />
            </View>
            <View style={styles.promoTextWrap}>
              <AppText style={styles.promoTitle}>{t('home.listBusiness')}</AppText>
              <AppText style={styles.promoText}>
                {t('home.listBusinessSubtitle')}
              </AppText>
              <View style={styles.promoButton}>
                <AppText style={styles.promoButtonText}>{t('home.registerWorker')}</AppText>
                <Ionicons name="arrow-forward" size={16} color={colors.text} />
              </View>
            </View>
          </View>
        </Pressable> */}

        {/* <Pressable
  onPress={() => router.push('/supabase-test')}
  style={{
    backgroundColor: colors.primary,
    padding: 14,
    margin: 16,
    borderRadius: 10,
    alignItems: 'center',
  }}
>
  <AppText style={{ color: colors.text, fontWeight: 'bold' }}>
  {t('home.testSupabase')}
  </AppText>
</Pressable> */}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  stateScreenContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    alignItems: 'stretch',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  seeAll: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  categoryRow: {
    paddingRight: 8,
    paddingBottom: 6,
    paddingTop: 2,
    alignItems: 'flex-start',
  },
  popularCard: {
    width: 82,
    alignItems: 'center',
    marginRight: 10,
    paddingVertical: 2,
  },
  categoryIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 16,
  },

bannerWrapper: {
  marginTop: 20,
  width: '100%',
},

// banner: {
//   height: 150,
//   width: '100%',
//   backgroundColor: colors.primary,
//   borderRadius: 20,
//   overflow: 'hidden',

//   flexDirection: 'row',
//   alignItems: 'stretch',
//   justifyContent: 'space-between',

//   shadowColor: '#C65D0A',
//   shadowOpacity: 0.12,
//   shadowRadius: 12,
//   shadowOffset: {
//     width: 0,
//     height: 8,
//   },
//   elevation: 3,
// },

banner: {
    height: 150,
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    // backgroundColor is supplied by the banner gradient.
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 3,
  },

bannerContent: {
  flex: 1,
  paddingLeft: 18,
  paddingTop: 10,
  paddingBottom: 3,
  zIndex: 2,
},

bannerTitle: {
  color: colors.text,
  fontSize: 18,
  lineHeight: 23,
  fontWeight: '800',
},

bannerSubtitle: {
  marginTop: 6,
  color: colors.text,
  fontSize: 11,
  fontWeight: '600',
  letterSpacing: 0.2,
},

bannerAction: {
  marginTop: 1,
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: colors.surface,

  justifyContent: 'center',
  alignItems: 'center',

  alignSelf: 'flex-start',

  shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 2, // Android shadow
},

// bannerImageWrapper: {
//   width: 145,
//   height: '100%',

//   justifyContent: 'flex-end',
//   alignItems: 'center',

//   marginRight: 2,
// },

// bannerImage: {
//   width: 155,
//   height: 155,

//   position: 'absolute',
//   bottom: -1,
//   right: -5,
// },

// bannerImageWrapper: {
//   width: 150,
//   height: '100%',
//   justifyContent: 'flex-end',
//   alignItems: 'center',
//   marginRight: 0,
//   overflow: 'hidden',
// },

bannerImageWrapper: {
  width: 140,
  height: '100%',
  justifyContent: 'center',
  alignItems: 'center',
  paddingRight: 10,
  overflow: 'hidden',
  borderTopRightRadius: 20,
  borderBottomRightRadius: 20,
},
// avatarCircle: {
//   width: 110,
//   height: 110,
//   borderRadius: 55,
//   overflow: 'hidden',
//   backgroundColor: 'rgba(255, 255, 255, 0.2)', // Soft white glow ring
//   borderWidth: 2,
//   borderColor: 'rgba(255, 255, 255, 0.4)',
//   justifyContent: 'center',
//   alignItems: 'center',
// },
bannerImage: {
    width: 120,
    height: 120,
    borderRadius: 16,
    zIndex: 1,
  },
// bannerImage: {
//   width: 170,
//   height: 170,
//   position: 'absolute',
//   bottom: -5,
//   right: -8,
// },

// bannerImage: {
//   width: 110,
//   height: 110,
// },

  bannerArtWrapper: {
    width: 120,
    height: 106,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bannerArt: {
    position: 'relative',
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artHead: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFE1C7',
    position: 'absolute',
    top: 16,
  },
  artBody: {
    width: 52,
    height: 58,
    borderRadius: 22,
    backgroundColor: '#FAD0A8',
    position: 'absolute',
    top: 38,
  },
  artBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F4B77F',
    position: 'absolute',
    right: 16,
    top: 46,
  },
  sectionHeaderTopSpacing: {
    marginTop: 22,
    marginBottom: 12,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  gridItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: cardBorder,
    minHeight: 88,
    marginBottom: 0,
  },
  gridIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    lineHeight: 14,
  },
  otherServicesButton: {
    marginTop: 20,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  otherServicesLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  otherServicesText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  
promoBanner: {
  backgroundColor: colors.primaryLight,
  borderRadius: 16,
  paddingVertical: 16,
  paddingHorizontal: 14,
  marginHorizontal: 16,
  marginTop: 16,
  marginBottom: 0,
  borderWidth: 1,
  borderColor: '#F4D1B2',
},
whatsappBanner: {
  backgroundColor: colors.surface,
  borderRadius: 16,
  paddingVertical: 16,
  paddingHorizontal: 14,
  marginHorizontal: 16,
  marginTop: 16,
  borderWidth: 1,
  borderColor: '#F4D1B2',
},
whatsappIcon: {
  width: 44,
  height: 44,
  borderRadius: 14,
  backgroundColor: '#E8F5EC',
  alignItems: 'center',
  justifyContent: 'center',
},
promoContent: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: 12,
},
promoIcon: {
  width: 44,
  height: 44,
  borderRadius: 14,
  backgroundColor: colors.surface,
  alignItems: 'center',
  justifyContent: 'center',
},
promoTextWrap: {
  flex: 1,
},
promoTitle: {
  fontSize: 16,
  lineHeight: 21,
  fontWeight: '700',
  color: colors.text,
},
promoText: {
  marginTop: 3,
  fontSize: 13,
  lineHeight: 18,
  color: colors.textMuted,
},
promoButton: {
  alignSelf: 'flex-start',
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  marginTop: 12,
  backgroundColor: colors.primary,
  borderRadius: 12,
  paddingHorizontal: 13,
  paddingVertical: 10,
},
promoButtonText: {
flexShrink: 1,
color: colors.text,
fontSize: 13,
  fontWeight: '700',
},
whatsappButton: {
  alignSelf: 'flex-start',
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  marginTop: 12,
  backgroundColor: '#198754',
  borderRadius: 12,
  paddingHorizontal: 13,
  paddingVertical: 10,
},
whatsappButtonText: {
  flexShrink: 1,
  color: colors.surface,
  fontSize: 13,
  fontWeight: '700',
},

});
