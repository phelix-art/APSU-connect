import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LightStatusBar } from '@/components/layout/LightStatusBar';
import { Button } from '@/components/ui/Button';
import { colors, headingFont } from '@/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <LightStatusBar />
      <ScrollView
        bounces={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <View>
          <Image
            source={require('@/assets/images/welcome-hero.jpg')}
            style={styles.photo}
            contentFit="cover"
          />
          <Image
            source={require('@/assets/images/apsu-crest.png')}
            style={styles.crest}
            accessibilityLabel="St Augustine's Past Students Union crest"
          />
          <Text accessibilityRole="header" style={styles.title}>
            APSU Connect
          </Text>
          <Text style={styles.subtitle}>St Augustine’s Past Students Union</Text>
          <Text style={styles.tagline}>
            An easy way to connect and learn from our seniors and friends.
          </Text>
        </View>

        <View style={styles.buttons}>
          <Button
            title="Sign up with year group code"
            variant="solidOnGreen"
            onPress={() => router.push('/signup')}
          />
          <Button title="Log in" variant="outlineOnGreen" onPress={() => router.push('/login')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, aspectRatio: 1170 / 1440 },
  // Percentages here are of the screen width, so the crest keeps its place on the photo.
  crest: { width: '45%', aspectRatio: 1, marginTop: '25.6%', alignSelf: 'center' },
  title: {
    marginTop: 20,
    color: colors.onGreen,
    fontFamily: headingFont,
    fontSize: 40,
    lineHeight: 48,
    textAlign: 'center',
  },
  subtitle: { marginTop: 8, color: '#E4EFE8', fontSize: 15, textAlign: 'center' },
  tagline: {
    marginTop: 32,
    paddingHorizontal: 40,
    color: colors.onGreen,
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
  },
  buttons: { gap: 12, paddingTop: 40, paddingHorizontal: 28 },
});
