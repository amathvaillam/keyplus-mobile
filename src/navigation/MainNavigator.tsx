import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';

// Import screens
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { StatisticsScreen } from '@/screens/statistics/StatisticsScreen';
import { VehiclesListScreen } from '@/screens/vehicles/VehiclesListScreen';
import { AddVehicleScreen } from '@/screens/vehicles/AddVehicleScreen';
import { InvitationsListScreen } from '@/screens/invitations/InvitationsListScreen';
import { CreateInvitationScreen } from '@/screens/invitations/CreateInvitationScreen';
import { InvitationDetailsScreen } from '@/screens/invitations/InvitationDetailsScreen';
import { ParkingSpotsListScreen, ParkingSpotDetailsScreen } from '@/screens/parking';
import { ProfileScreen, PersonalInfoScreen, UnitInfoScreen, SecurityScreen, ChangePasswordScreen, NotificationsScreen } from '@/screens/profile';
import SecurityCheckScreen from '@/screens/security/SecurityCheckScreen';
import { useAuth } from '@/contexts/AuthContext'; // Changé: utilise le context au lieu du hook direct
import { UserRole } from '@/types/auth.types';

// Type definitions for navigators
export type VehiclesStackParamList = {
  VehiclesList: undefined;
  AddVehicle: undefined;
  EditVehicle: { id: string };
};

export type InvitationsStackParamList = {
  InvitationsList: undefined;
  CreateInvitation: undefined;
  InvitationDetails: { id: string };
};

export type ParkingStackParamList = {
  ParkingSpotsList: undefined;
  ParkingSpotDetails: { id: string };
};

export type StatisticsStackParamList = {
  StatisticsMain: undefined;
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  PersonalInfo: undefined;
  UnitInfo: undefined;
  Security: undefined;
  ChangePassword: undefined;
  Notifications: undefined;
};

export type SecurityCheckStackParamList = {
  SecurityCheckMain: undefined;
};

export type MainTabParamList = {
  Dashboard?: undefined;
  Statistics?: undefined;
  Vehicles?: undefined;
  Invitations?: undefined;
  Parking?: undefined;
  Profile: undefined;
  SecurityCheck?: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const VehiclesStack = createStackNavigator<VehiclesStackParamList>();
const InvitationsStack = createStackNavigator<InvitationsStackParamList>();
const ParkingStack = createStackNavigator<ParkingStackParamList>();
const StatisticsStack = createStackNavigator<StatisticsStackParamList>();
const ProfileStack = createStackNavigator<ProfileStackParamList>();
const SecurityCheckStack = createStackNavigator<SecurityCheckStackParamList>();

// Vehicles Stack Navigator
const VehiclesNavigator = () => {
  return (
    <VehiclesStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <VehiclesStack.Screen
        name="VehiclesList"
        component={VehiclesListScreen}
        options={{ title: 'Mes Véhicules' }}
      />
      <VehiclesStack.Screen
        name="AddVehicle"
        component={AddVehicleScreen}
        options={{ title: 'Ajouter un Véhicule' }}
      />
    </VehiclesStack.Navigator>
  );
};

// Invitations Stack Navigator
const InvitationsNavigator = () => {
  return (
    <InvitationsStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <InvitationsStack.Screen
        name="InvitationsList"
        component={InvitationsListScreen}
        options={{ title: 'Mes Invitations' }}
      />
      <InvitationsStack.Screen
        name="CreateInvitation"
        component={CreateInvitationScreen}
        options={{ title: 'Nouvelle Invitation' }}
      />
      <InvitationsStack.Screen
        name="InvitationDetails"
        component={InvitationDetailsScreen}
        options={{ title: 'Détails de l\'invitation' }}
      />
    </InvitationsStack.Navigator>
  );
};

// Parking Stack Navigator
const ParkingNavigator = () => {
  return (
    <ParkingStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <ParkingStack.Screen
        name="ParkingSpotsList"
        component={ParkingSpotsListScreen}
        options={{ title: 'Mes Places' }}
      />
      <ParkingStack.Screen
        name="ParkingSpotDetails"
        component={ParkingSpotDetailsScreen}
        options={{ title: 'Détails de la place' }}
      />
    </ParkingStack.Navigator>
  );
};

// Statistics Stack Navigator
const StatisticsNavigator = () => {
  return (
    <StatisticsStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <StatisticsStack.Screen
        name="StatisticsMain"
        component={StatisticsScreen}
        options={{ title: 'Statistiques' }}
      />
    </StatisticsStack.Navigator>
  );
};

// Profile Stack Navigator
const ProfileNavigator = () => {
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <ProfileStack.Screen
        name="ProfileMain"
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
      <ProfileStack.Screen
        name="PersonalInfo"
        component={PersonalInfoScreen}
        options={{ title: 'Informations personnelles' }}
      />
      <ProfileStack.Screen
        name="UnitInfo"
        component={UnitInfoScreen}
        options={{ title: 'Mon unité' }}
      />
      <ProfileStack.Screen
        name="Security"
        component={SecurityScreen}
        options={{ title: 'Sécurité' }}
      />
      <ProfileStack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ title: 'Changer le mot de passe' }}
      />
      <ProfileStack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
    </ProfileStack.Navigator>
  );
};

// Security Check Stack Navigator
const SecurityCheckNavigator = () => {
  return (
    <SecurityCheckStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <SecurityCheckStack.Screen
        name="SecurityCheckMain"
        component={SecurityCheckScreen}
        options={{ title: 'Contrôle d\'accès' }}
      />
    </SecurityCheckStack.Navigator>
  );
};

export const MainNavigator = () => {
  const insets = useSafeAreaInsets();
  const { user, isLoading } = useAuth();

  // Force reload - Statistics tab added
  console.log('[MainNavigator] Render - isLoading:', isLoading, 'user:', !!user);

  // Check if user is a security guard
  const isSecurityGuard = user?.role === UserRole.SECURITY;

  // Show loader while user data is loading
  if (isLoading || !user) {
    console.log('[MainNavigator] Showing loader');
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.gray[50] }}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  console.log('[MainNavigator] Showing tabs for role:', user.role);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary[500],
        tabBarInactiveTintColor: colors.neutral[500],
        tabBarStyle: {
          borderTopColor: colors.neutral[200],
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          height: 60 + (insets.bottom > 0 ? insets.bottom : 0),
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      {isSecurityGuard ? (
        // Security Guard Navigation
        <>
          <Tab.Screen
            name="SecurityCheck"
            component={SecurityCheckNavigator}
            options={{
              tabBarLabel: 'Contrôle',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="qr-code-outline" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileNavigator}
            options={{
              tabBarLabel: 'Profil',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="person" size={size} color={color} />
              ),
            }}
          />
        </>
      ) : (
        // Regular User Navigation (RESIDENT, ADMIN, GUEST)
        <>
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              tabBarLabel: 'Accueil',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="home" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Statistics"
            component={StatisticsNavigator}
            options={{
              tabBarLabel: 'Stats',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="stats-chart" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Vehicles"
            component={VehiclesNavigator}
            options={{
              tabBarLabel: 'Véhicules',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="car-sport" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Invitations"
            component={InvitationsNavigator}
            options={{
              tabBarLabel: 'Invitations',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="people" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Parking"
            component={ParkingNavigator}
            options={{
              tabBarLabel: 'Places',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="car" size={size} color={color} />
              ),
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileNavigator}
            options={{
              tabBarLabel: 'Profil',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="person" size={size} color={color} />
              ),
            }}
          />
        </>
      )}
    </Tab.Navigator>
  );
};
