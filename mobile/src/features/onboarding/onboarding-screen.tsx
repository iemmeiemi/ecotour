import { useRef, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryButton, EntryText } from '../../components/ui/entry';
import { finishOnboarding } from '../../navigation/backstack';
import { theme } from '../../theme/tokens';
import { onboardingSlides } from './content';

export function OnboardingScreen() {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  return <SafeAreaView style={styles.screen}>
    <View style={styles.frame} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && <FlatList key={width} ref={list} data={onboardingSlides} keyExtractor={item => item.id} horizontal pagingEnabled
        initialScrollIndex={index} showsHorizontalScrollIndicator={false} style={styles.carousel}
        getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
        onMomentumScrollEnd={event => setIndex(Math.max(0, Math.min(2, Math.round(event.nativeEvent.contentOffset.x / width))))}
        renderItem={({ item, index: slideIndex }) => <ScrollView style={{ width }} contentContainerStyle={styles.slide}
          accessibilityElementsHidden={slideIndex !== index} importantForAccessibility={slideIndex === index ? 'auto' : 'no-hide-descendants'}>
          <View style={styles.imageBox}>
            {failedImages.includes(item.id) ? <EntryText>{item.imageLabel}</EntryText> : <Image source={item.image} accessibilityLabel={item.imageLabel}
              style={[styles.image, item.crop]} resizeMode="stretch" onError={() => setFailedImages(current => [...current, item.id])} />}
          </View>
          <View style={styles.copy}><EntryText accessibilityRole="header" style={styles.title}>{item.title}</EntryText>
            <View style={styles.rule} /><EntryText style={styles.description}>{item.description}</EntryText>
          </View>
        </ScrollView>} />}
      <View style={styles.controls}>
        <View style={styles.dots}>{onboardingSlides.map((slide, slideIndex) => <Pressable key={slide.id} accessibilityRole="button"
          accessibilityLabel={`Slide ${slideIndex + 1} of 3: ${slide.title}`} accessibilityState={{ selected: slideIndex === index }}
          onPress={() => { setIndex(slideIndex); list.current?.scrollToIndex({ index: slideIndex, animated: false }); }} style={styles.dotTouch}>
          <View style={[styles.dot, index === slideIndex && styles.selectedDot]} />
        </Pressable>)}</View>
        <EntryButton title="Begin Journey" onPress={finishOnboarding} style={styles.begin} textStyle={styles.beginText} />
      </View>
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.paper }, frame: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' }, carousel: { flex: 1 },
  slide: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24 },
  imageBox: { width: '100%', aspectRatio: 350 / 329.39, borderRadius: 12, borderWidth: 1, borderColor: '#c1c8c24d', backgroundColor: theme.entry.surface, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  image: { position: 'absolute' }, copy: { marginTop: 24, paddingHorizontal: 8 },
  title: { fontFamily: 'SourceSerif4_700Bold', fontSize: 24, lineHeight: 32, color: theme.entry.deep },
  rule: { width: 48, height: 2, backgroundColor: theme.entry.forest, marginTop: 12, marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 26 }, controls: { paddingHorizontal: 20, paddingBottom: 40, backgroundColor: theme.entry.paper },
  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 8 }, dotTouch: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#c1c8c2' }, selectedDot: { backgroundColor: theme.entry.forest },
  begin: { minHeight: 56, borderRadius: 99 }, beginText: { fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
});
