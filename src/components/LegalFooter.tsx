import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Txt } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';

// The app stays free; Ko-fi is a voluntary thank-you (growth plan, Dec 2026).
const links = [
  { label: 'Support', a11y: 'Support this free app on Ko-fi', url: 'https://ko-fi.com/livingindeutschland' },
  { label: 'Privacy', url: 'https://utpaldas.com/privacy' },
  { label: 'Impressum', url: 'https://utpaldas.com/impressum' },
];

export function LegalFooter() {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.lg, paddingHorizontal: space.md, paddingBottom: insets.bottom, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border }}>
      {links.map((link) => (
        <Pressable
          key={link.label}
          accessibilityRole="link"
          accessibilityLabel={link.a11y ?? link.label}
          onPress={() => void Linking.openURL(link.url)}
          style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm }}
        >
          <Txt variant="caption" tone="muted" style={{ textDecorationLine: 'underline' }}>{link.label}</Txt>
        </Pressable>
      ))}
    </View>
  );
}
