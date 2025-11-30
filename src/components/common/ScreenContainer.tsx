import React, { ReactNode } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';

interface ScreenContainerProps {
  children: ReactNode;
  backgroundColor?: string;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
  style?: ViewStyle;
}

/**
 * Composant wrapper pour gérer SafeAreaView de manière cohérente
 * Évite les problèmes visuels avec les notches et dynamic islands
 */
export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  backgroundColor = colors.gray[50],
  edges = ['top', 'bottom'],
  style,
}) => {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={edges}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.primary[600]}
        translucent={false}
      />
      <View style={[styles.container, { backgroundColor }, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});