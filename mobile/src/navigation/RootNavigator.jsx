import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/colors';
import LoginScreen from '../features/auth/screens/LoginScreen';
import RegisterScreen from '../features/auth/screens/RegisterScreen';
import ReviewSessionScreen from '../features/flashcard/screens/ReviewSessionScreen';
import QuizResultScreen from '../features/quiz/screens/QuizResultScreen';
import QuizScreen from '../features/quiz/screens/QuizScreen';
import TopicDetailScreen from '../features/topics/screens/TopicDetailScreen';
import { registerForPushNotificationsAsync } from '../lib/notifications';
import { useAuthStore } from '../store/useAuthStore';
import { useUserProgressStore } from '../store/useUserProgressStore';
import MainTabNavigator from './MainTabNavigator';

const Stack = createNativeStackNavigator();

const HopTheNavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.ink,
    background: COLORS.paper,
    card: COLORS.surface,
    text: COLORS.graphite,
    border: COLORS.border,
  },
};

export default function RootNavigator() {
  const { user, isInitialized, initAuth } = useAuthStore();
  const fetchProgress = useUserProgressStore((state) => state.fetchProgress);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    if (user?.id) {
      fetchProgress(user.id);
      registerForPushNotificationsAsync().catch(() => {});
    }
  }, [user?.id, fetchProgress]);

  if (!isInitialized) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.ink} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={HopTheNavTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.paper },
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen name="TopicDetail" component={TopicDetailScreen} />
            <Stack.Screen name="ReviewSession" component={ReviewSessionScreen} />
            <Stack.Screen name="Quiz" component={QuizScreen} />
            <Stack.Screen name="QuizResult" component={QuizResultScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.paper,
  },
});
