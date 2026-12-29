import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import AppButton from '@/components/common/AppButton';
import { useTranslation } from 'react-i18next';
import { openSafeLink } from '@/utils/safeLinking';

interface ContactButtonsProps {
  phone: string;
}

export default function ContactButtons({ phone }: ContactButtonsProps) {
  const { t } = useTranslation();
  const phoneNumber = phone.replace(/[^\d+]/g, '');
  const whatsappNumber = phone.replace(/[^\d]/g, '');
  const openContactLink = async (url: string) => {
    if (!(await openSafeLink(url))) {
      Alert.alert(t('contact.openError'));
    }
  };

  return (
    <View style={styles.container}>
      <AppButton
        title={t('contact.call')}
        style={styles.button}
        onPress={() => {
          void openContactLink(`tel:${phoneNumber}`);
        }}
      />
      <AppButton
        title={t('contact.message')}
        style={[styles.button, styles.whatsappButton]}
        onPress={() => {
          void openContactLink(`https://wa.me/${whatsappNumber}`);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flex: 1,
  },
  whatsappButton: {
    backgroundColor: '#198754',
  },
});
