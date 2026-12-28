import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import AppText from '@/components/common/AppText';
import ServiceIcon from '@/components/services/ServiceIcon';
import { colors } from '@/constants/colors';

const cardBorder = colors.border;

export interface HomeSearchSuggestion {
  id: string;
  icon: string | null;
  title: string;
  subtitle: string;
  route: Href;
}

interface HomeSearchSectionProps {
  searchText: string;
  isSearchFocused: boolean;
  suggestions: HomeSearchSuggestion[];
  searchPlaceholder: string;
  noResultsMessage: string;
  onSearchTextChange: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSubmit: () => void;
  onSelectSuggestion: (route: Href) => void;
}

export default function HomeSearchSection({
  searchText,
  isSearchFocused,
  suggestions,
  searchPlaceholder,
  noResultsMessage,
  onSearchTextChange,
  onFocus,
  onBlur,
  onSubmit,
  onSelectSuggestion,
}: HomeSearchSectionProps) {
  return (
    <>
      <View style={[styles.searchBar, isSearchFocused && styles.searchBarFocused]}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        {/* <TextInput
          value={searchText}
          onChangeText={onSearchTextChange}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
          placeholder={searchPlaceholder}
          placeholderTextColor="#8C939C"
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          blurOnSubmit={false}
          onPressIn={() => {
            if (!searchText.trim()) {
              onSearchTextChange('');
            }
          }}
        /> */}

        <TextInput
          value={searchText}
          onChangeText={onSearchTextChange}
          placeholder={searchPlaceholder}
          placeholderTextColor="#8C939C"
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          blurOnSubmit={false}
          selectionColor={colors.primary}
          onFocus={onFocus}
          onBlur={onBlur}
          onSubmitEditing={onSubmit}
        />
      </View>

      {searchText.trim() !== '' && (
        <View style={styles.searchResults}>
          {suggestions.length > 0 ? (
            suggestions.map((result) => (
              <Pressable
                key={result.id}
                style={styles.searchResultItem}
                onPress={() => onSelectSuggestion(result.route)}
              >
                <View style={styles.searchResultIcon}>
                  <ServiceIcon
                    icon={result.icon}
                    size={18}
                    textVariant="caption"
                    textStyle={styles.searchResultIconText}
                  />
                </View>

                <View style={styles.searchResultText}>
                  <AppText style={styles.searchResultTitle}>{result.title}</AppText>
                  <AppText style={styles.searchResultCategory}>{result.subtitle}</AppText>
                </View>

                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            ))
          ) : (
            <View style={styles.noSearchResult}>
              <AppText style={styles.noSearchResultText}>{noResultsMessage}</AppText>
            </View>
          )}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    height: 52,
    paddingHorizontal: 14,
    shadowColor: '#17212B',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  searchBarFocused: {
    borderColor: colors.primary,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    marginLeft: 10,
    lineHeight: 18,
    paddingVertical: 0,
  },
  searchResults: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    marginTop: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: cardBorder,
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: cardBorder,
  },
  searchResultIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  searchResultIconText: {
    fontSize: 18,
    lineHeight: 22,
    color: colors.primary,
  },
  searchResultText: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  searchResultCategory: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  noSearchResult: {
    padding: 16,
    alignItems: 'center',
  },
  noSearchResultText: {
    color: colors.textMuted,
  },
});
