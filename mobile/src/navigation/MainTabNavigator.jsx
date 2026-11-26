import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants/colors';
import ProfileProgressScreen from '../features/progress/screens/ProfileProgressScreen';
import TopicListScreen, { HomeScreen } from '../features/topics/screens/TopicListScreen';

const Tab = createBottomTabNavigator();

function HomeTabIcon({ color }) {
  return (
    <View style={styles.iconBox}>
      <View style={[styles.homeRoof, { borderColor: color }]} />
      <View style={[styles.homeBody, { borderColor: color }]} />
    </View>
  );
}

function TopicsTabIcon({ color }) {
  return (
    <View style={styles.iconBox}>
      <View style={[styles.gridOuter, { borderColor: color }]}>
        <View style={[styles.gridHLine, { backgroundColor: color }]} />
        <View style={[styles.gridVLine, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

function ProfileTabIcon({ color }) {
  return (
    <View style={styles.iconBox}>
      <View style={[styles.avatarHead, { borderColor: color }]} />
      <View style={[styles.avatarShoulders, { borderColor: color }]} />
    </View>
  );
}

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.ink,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          elevation: 0,
          shadowOpacity: 0,
          minHeight: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color }) => <HomeTabIcon color={color} />,
        }}
      />
      <Tab.Screen
        name="Topics"
        component={TopicListScreen}
        options={{
          title: 'Chủ đề',
          tabBarIcon: ({ color }) => <TopicsTabIcon color={color} />,
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProfileProgressScreen}
        options={{
          title: 'Hồ sơ',
          tabBarIcon: ({ color }) => <ProfileTabIcon color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconBox: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeRoof: {
    width: 13,
    height: 13,
    borderTopWidth: 1.9,
    borderLeftWidth: 1.9,
    transform: [{ rotate: '45deg' }, { translateY: 3 }, { translateX: 3 }],
  },
  homeBody: {
    width: 14,
    height: 10,
    borderWidth: 1.9,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    marginTop: -4,
  },
  gridOuter: {
    width: 18,
    height: 16,
    borderRadius: 3,
    borderWidth: 1.9,
    overflow: 'hidden',
  },
  gridHLine: {
    position: 'absolute',
    top: 4.5,
    left: 0,
    right: 0,
    height: 1.8,
  },
  gridVLine: {
    position: 'absolute',
    top: 5,
    bottom: 0,
    left: 5.5,
    width: 1.8,
  },
  avatarHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.9,
  },
  avatarShoulders: {
    width: 16,
    height: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1.9,
    borderBottomWidth: 0,
    marginTop: 2,
  },
});
