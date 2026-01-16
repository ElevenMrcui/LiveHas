import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { ActivityIndicator, View } from 'react-native';
import { Heart, Grid, User, Activity, Coffee } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import '../i18n';

import LanguageSelectionScreen from '../screens/LanguageSelectionScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import CheckInScreen from '../screens/main/CheckInScreen';
import FeedScreen from '../screens/main/FeedScreen';
import ToolsScreen from '../screens/main/ToolsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import PostCreateScreen from '../screens/main/PostCreateScreen';
import PostDetailScreen from '../screens/main/PostDetailScreen';
import BreathingScreen from '../screens/tools/BreathingScreen';
import WhiteNoiseScreen from '../screens/tools/WhiteNoiseScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function MainTabNavigator() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let IconComponent: any;

          if (route.name === 'CheckIn') {
            IconComponent = Activity;
          } else if (route.name === 'Feed') {
            IconComponent = Grid;
          } else if (route.name === 'Tools') {
            IconComponent = Coffee;
          } else if (route.name === 'Profile') {
            IconComponent = User;
          }

          return <IconComponent color={color} size={size} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
            borderTopColor: COLORS.border,
            backgroundColor: COLORS.card,
        },
        headerStyle: {
            backgroundColor: COLORS.card,
        },
        headerTintColor: COLORS.text,
      })}
    >
      <Tab.Screen name="CheckIn" component={CheckInScreen} options={{ title: t('tab.checkIn') }} />
      <Tab.Screen name="Feed" component={FeedScreen} options={{ title: t('tab.feed') }} />
      <Tab.Screen name="Tools" component={ToolsScreen} options={{ title: t('tab.tools') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: t('tab.profile') }} />
    </Tab.Navigator>
  );
}

function MainStackNavigator() {
  const { t } = useTranslation();
  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen 
        name="PostCreate" 
        component={PostCreateScreen} 
        options={{ 
            title: t('feed.createPost'),
            headerStyle: {
                backgroundColor: COLORS.card,
            },
            headerTintColor: COLORS.text,
        }} 
      />
      <Stack.Screen 
        name="PostDetail" 
        component={PostDetailScreen} 
        options={{ 
            title: t('feed.postDetail'),
            headerStyle: {
                backgroundColor: COLORS.card,
            },
            headerTintColor: COLORS.text,
        }} 
      />
      <Stack.Screen 
        name="Breathing" 
        component={BreathingScreen} 
        options={{ 
            title: t('tools.breath.title'),
            headerStyle: {
                backgroundColor: COLORS.primary,
            },
            headerTintColor: COLORS.white,
        }} 
      />
      <Stack.Screen 
        name="WhiteNoise" 
        component={WhiteNoiseScreen} 
        options={{ 
            title: t('tools.music.title'),
            headerStyle: {
                backgroundColor: COLORS.card,
            },
            headerTintColor: COLORS.text,
        }} 
      />
    </Stack.Navigator>
  );
}

function RootNavigator({ 
  hasSelectedLanguage, 
  onLanguageSelected 
}: { 
  hasSelectedLanguage: boolean;
  onLanguageSelected: () => void;
}) {
  const { session } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!hasSelectedLanguage ? (
        <Stack.Screen 
          name="LanguageSelection" 
          component={LanguageSelectionScreen} 
          initialParams={{ onLanguageSelected }}
        />
      ) : null}
      {session ? (
        <Stack.Screen name="Main" component={MainStackNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { session, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(false);

  useEffect(() => {
    checkLanguage();
  }, []);

  const checkLanguage = async () => {
    try {
      const lang = await AsyncStorage.getItem('user-language');
      setHasSelectedLanguage(!!lang);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
        <RootNavigator 
          hasSelectedLanguage={hasSelectedLanguage} 
          onLanguageSelected={() => setHasSelectedLanguage(true)}
        />
    </NavigationContainer>
  );
}
