import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, RADII, TYPE_SCALE } from '../constants/colors';

export default function AppButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
}) {
  const [focused, setFocused] = useState(false);

  const isSecondary = variant === 'secondary' || variant === 'outline';
  const isDangerOutline = variant === 'danger';
  const isInkOutline = variant === 'inkOutline';
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'primary' && pressed && !isDisabled && styles.primaryPressed,
        isSecondary && styles.secondary,
        isSecondary && pressed && !isDisabled && styles.surfacePressed,
        isInkOutline && styles.inkOutline,
        isInkOutline && pressed && !isDisabled && styles.inkOutlinePressed,
        isDangerOutline && styles.dangerOutline,
        isDangerOutline && pressed && !isDisabled && styles.surfacePressed,
        isDisabled && styles.disabled,
        focused && styles.focused,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            isDisabled
              ? COLORS.muted
              : variant === 'primary'
              ? COLORS.white
              : isDangerOutline
              ? COLORS.wrong
              : COLORS.ink
          }
        />
      ) : (
        <Text
          style={[
            styles.text,
            isSecondary && styles.secondaryText,
            isInkOutline && styles.inkOutlineText,
            isDangerOutline && styles.dangerText,
            isDisabled && styles.disabledText,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: COLORS.ink,
  },
  primaryPressed: {
    backgroundColor: COLORS.inkPressed,
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inkOutline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.ink,
  },
  inkOutlinePressed: {
    backgroundColor: COLORS.inkSoft,
  },
  dangerOutline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  surfacePressed: {
    backgroundColor: COLORS.paper,
  },
  disabled: {
    backgroundColor: COLORS.border,
    borderWidth: 0,
  },
  focused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  text: {
    ...TYPE_SCALE.bodyMedium,
    fontWeight: '600',
    color: COLORS.white,
  },
  secondaryText: {
    color: COLORS.graphite,
  },
  inkOutlineText: {
    color: COLORS.ink,
  },
  dangerText: {
    color: COLORS.wrong,
    fontWeight: '500',
  },
  disabledText: {
    color: COLORS.muted,
  },
});
