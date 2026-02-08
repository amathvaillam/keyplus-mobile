import React from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator, Platform, useWindowDimensions, StyleSheet, ScrollView } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
// useNavigation/useNavigationState not needed - sidebar gets props via bridge
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '@/theme';

// Import screens
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { AccessScreen } from '@/screens/access/AccessScreen';
import { VisitorsScreen } from '@/screens/visitors/VisitorsScreen';
import { BookingsScreen } from '@/screens/bookings/BookingsScreen';
import { AmenityDetailsScreen } from '@/screens/bookings/AmenityDetailsScreen';
import { CreateBookingScreen } from '@/screens/bookings/CreateBookingScreen';
import { VehiclesListScreen } from '@/screens/vehicles/VehiclesListScreen';
import { AddVehicleScreen } from '@/screens/vehicles/AddVehicleScreen';
import { InvitationsListScreen } from '@/screens/invitations/InvitationsListScreen';
import { CreateInvitationScreen } from '@/screens/invitations/CreateInvitationScreen';
import { InvitationDetailsScreen } from '@/screens/invitations/InvitationDetailsScreen';
import { ParkingSpotsListScreen, ParkingSpotDetailsScreen } from '@/screens/parking';
import { ProfileScreen, PersonalInfoScreen, UnitInfoScreen, SecurityScreen, ChangePasswordScreen, NotificationsScreen } from '@/screens/profile';
import { RequestsScreen } from '@/screens/requests/RequestsScreen';
import { CreateRequestScreen } from '@/screens/requests/CreateRequestScreen';
import { RequestDetailsScreen } from '@/screens/requests/RequestDetailsScreen';
import { CommunicationHubScreen } from '@/screens/hub/CommunicationHubScreen';
import { AnnouncementDetailsScreen } from '@/screens/hub/AnnouncementDetailsScreen';
import { DocumentsScreen } from '@/screens/documents';
import { InvoicesScreen, InvoiceDetailsScreen } from '@/screens/invoices';
import { PreferencesScreen } from '@/screens/preferences';
import { HelpSupportScreen } from '@/screens/help';
import { ServicesScreen, ServiceDetailsScreen, MyServicesScreen } from '@/screens/services';
import SecurityCheckScreen from '@/screens/security/SecurityCheckScreen';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { t } from '@/i18n';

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

export type HomeStackParamList = {
  HomeMain: undefined;
};

export type HubStackParamList = {
  HubMain: undefined;
  AnnouncementDetails: { id: string };
};

export type AccessStackParamList = {
  AccessMain: undefined;
};

export type VisitorsStackParamList = {
  VisitorsMain: undefined;
};

export type BookingsStackParamList = {
  BookingsMain: undefined;
  AmenityDetails: { id: string };
  CreateBooking: { id: string };
};

export type ProfileStackParamList = {
  ProfileMain: undefined;
  PersonalInfo: undefined;
  UnitInfo: undefined;
  Security: undefined;
  ChangePassword: undefined;
  Notifications: undefined;
  VehiclesList: undefined;
  AddVehicle: undefined;
  Documents: undefined;
  Invoices: undefined;
  InvoiceDetails: { id: string };
  Preferences: undefined;
  HelpSupport: undefined;
};

export type ServicesStackParamList = {
  ServicesMain: undefined;
  ServiceDetails: { id: string };
  MyServices: undefined;
};

export type RequestsStackParamList = {
  RequestsMain: undefined;
  CreateRequest: undefined;
  RequestDetails: { id: string };
};

export type SecurityCheckStackParamList = {
  SecurityCheckMain: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Access: undefined;
  Visitors: undefined;
  Bookings: undefined;
  Requests: undefined;
  Hub: undefined;
  Services: undefined;
  Profile: undefined;
  // Security guard
  SecurityCheck?: undefined;
  // Legacy - kept for deep navigation from dashboard
  Invitations?: undefined;
  Parking?: undefined;
  Vehicles?: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createStackNavigator<HomeStackParamList>();
const HubStack = createStackNavigator<HubStackParamList>();
const AccessStack = createStackNavigator<AccessStackParamList>();
const VisitorsStack = createStackNavigator<VisitorsStackParamList>();
const BookingsStack = createStackNavigator<BookingsStackParamList>();
const RequestsStack = createStackNavigator<RequestsStackParamList>();
const InvitationsStack = createStackNavigator<InvitationsStackParamList>();
const ParkingStack = createStackNavigator<ParkingStackParamList>();
const VehiclesStack = createStackNavigator<VehiclesStackParamList>();
const ProfileStack = createStackNavigator<ProfileStackParamList>();
const ServicesStack = createStackNavigator<ServicesStackParamList>();
const SecurityCheckStack = createStackNavigator<SecurityCheckStackParamList>();

// Home Stack
const HomeNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false }}>
    <HomeStack.Screen name="HomeMain" component={DashboardScreen} />
  </HomeStack.Navigator>
);

// Hub Stack (Communication Hub + Announcement Details)
const HubNavigator = () => (
  <HubStack.Navigator screenOptions={{ headerShown: false }}>
    <HubStack.Screen name="HubMain" component={CommunicationHubScreen} />
    <HubStack.Screen name="AnnouncementDetails" component={AnnouncementDetailsScreen} />
  </HubStack.Navigator>
);

// Access Stack
const AccessNavigator = () => (
  <AccessStack.Navigator screenOptions={{ headerShown: false }}>
    <AccessStack.Screen name="AccessMain" component={AccessScreen} />
  </AccessStack.Navigator>
);

// Visitors Stack (wraps the legacy invitations screens)
const VisitorsNavigator = () => (
  <InvitationsStack.Navigator screenOptions={{ headerShown: false }}>
    <InvitationsStack.Screen name="InvitationsList" component={VisitorsScreen} />
    <InvitationsStack.Screen name="CreateInvitation" component={CreateInvitationScreen} />
    <InvitationsStack.Screen name="InvitationDetails" component={InvitationDetailsScreen} />
  </InvitationsStack.Navigator>
);

// Bookings Stack
const BookingsNavigator = () => (
  <BookingsStack.Navigator screenOptions={{ headerShown: false }}>
    <BookingsStack.Screen name="BookingsMain" component={BookingsScreen} />
    <BookingsStack.Screen name="AmenityDetails" component={AmenityDetailsScreen} />
    <BookingsStack.Screen name="CreateBooking" component={CreateBookingScreen} />
  </BookingsStack.Navigator>
);

// Requests Stack
const RequestsNavigator = () => (
  <RequestsStack.Navigator screenOptions={{ headerShown: false }}>
    <RequestsStack.Screen name="RequestsMain" component={RequestsScreen} />
    <RequestsStack.Screen name="CreateRequest" component={CreateRequestScreen} />
    <RequestsStack.Screen name="RequestDetails" component={RequestDetailsScreen} />
  </RequestsStack.Navigator>
);

// Services Stack
const ServicesNavigator = () => (
  <ServicesStack.Navigator screenOptions={{ headerShown: false }}>
    <ServicesStack.Screen name="ServicesMain" component={ServicesScreen} />
    <ServicesStack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
    <ServicesStack.Screen name="MyServices" component={MyServicesScreen} />
  </ServicesStack.Navigator>
);

// Profile Stack - now includes Vehicles, Documents, Invoices, Preferences, Help sub-screens
const ProfileNavigator = () => (
  <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
    <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
    <ProfileStack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
    <ProfileStack.Screen name="UnitInfo" component={UnitInfoScreen} />
    <ProfileStack.Screen name="Security" component={SecurityScreen} />
    <ProfileStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    <ProfileStack.Screen name="Notifications" component={NotificationsScreen} />
    <ProfileStack.Screen name="VehiclesList" component={VehiclesListScreen} />
    <ProfileStack.Screen name="AddVehicle" component={AddVehicleScreen} />
    <ProfileStack.Screen name="Documents" component={DocumentsScreen} />
    <ProfileStack.Screen name="Invoices" component={InvoicesScreen} />
    <ProfileStack.Screen name="InvoiceDetails" component={InvoiceDetailsScreen} />
    <ProfileStack.Screen name="Preferences" component={PreferencesScreen} />
    <ProfileStack.Screen name="HelpSupport" component={HelpSupportScreen} />
  </ProfileStack.Navigator>
);

// Security Check Stack (for security guards)
const SecurityCheckNavigator = () => (
  <SecurityCheckStack.Navigator screenOptions={{ headerShown: false }}>
    <SecurityCheckStack.Screen name="SecurityCheckMain" component={SecurityCheckScreen} />
  </SecurityCheckStack.Navigator>
);

// Parking Stack (accessible via deep navigation)
const ParkingNavigator = () => (
  <ParkingStack.Navigator screenOptions={{ headerShown: false }}>
    <ParkingStack.Screen name="ParkingSpotsList" component={ParkingSpotsListScreen} />
    <ParkingStack.Screen name="ParkingSpotDetails" component={ParkingSpotDetailsScreen} />
  </ParkingStack.Navigator>
);

// ─── Helpers ────────────────────────────────────────────────────────────────

function getIconForRoute(name: string, focused: boolean): string {
  const icons: Record<string, [string, string]> = {
    Home: ['home', 'home-outline'],
    Access: ['key', 'key-outline'],
    Visitors: ['people', 'people-outline'],
    Bookings: ['calendar', 'calendar-outline'],
    Requests: ['document-text', 'document-text-outline'],
    Hub: ['chatbubbles', 'chatbubbles-outline'],
    Services: ['storefront', 'storefront-outline'],
    Profile: ['person', 'person-outline'],
    SecurityCheck: ['qr-code', 'qr-code-outline'],
  };
  const pair = icons[name] || ['ellipse', 'ellipse-outline'];
  return focused ? pair[0] : pair[1];
}

function getNavLabel(routeName: string): string {
  const labels: Record<string, string> = {
    Home: t('nav.home'),
    Access: t('nav.access'),
    Visitors: t('nav.visitors'),
    Bookings: t('nav.bookings'),
    Requests: t('nav.requests'),
    Hub: t('nav.hub'),
    Services: t('nav.services'),
    Profile: t('nav.profile'),
    SecurityCheck: t('nav.control'),
  };
  return labels[routeName] || routeName;
}

const sidebarLogo = require('@/assets/residence-plus-logo-icon.jpeg');

// ─── Desktop Sidebar (receives props from Tab.Navigator via bridge) ─────────
const WebSidebar = ({ state, navigation }: BottomTabBarProps) => {
  return (
    <View style={sidebarStyles.container}>
      {/* Logo / Brand */}
      <View style={sidebarStyles.brand}>
        <Image source={sidebarLogo} style={sidebarStyles.logoImg} />
        <Text style={sidebarStyles.brandText}>Residence Plus</Text>
      </View>

      {/* Nav Items */}
      <ScrollView style={sidebarStyles.nav} showsVerticalScrollIndicator={false}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const label = getNavLabel(route.name);
          const iconName = getIconForRoute(route.name, isFocused);

          return (
            <TouchableOpacity
              key={route.key}
              style={[sidebarStyles.navItem, isFocused && sidebarStyles.navItemActive]}
              onPress={() => {
                if (!isFocused) {
                  navigation.navigate(route.name);
                }
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={iconName as any}
                size={20}
                color={isFocused ? colors.primary[500] : colors.neutral[500]}
              />
              <Text style={[
                sidebarStyles.navLabel,
                isFocused && sidebarStyles.navLabelActive,
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Footer */}
      <View style={sidebarStyles.footer}>
        <View style={sidebarStyles.divider} />
        <Text style={sidebarStyles.footerText}>Residence Plus v1.0</Text>
      </View>
    </View>
  );
};

// ─── Mobile Tab Bar ─────────────────────────────────────────────────────────
const MobileTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      mobileTabStyles.container,
      {
        paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        height: 64 + (insets.bottom > 0 ? insets.bottom : 0),
      },
    ]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const label = getNavLabel(route.name);
        const iconName = getIconForRoute(route.name, isFocused);

        return (
          <TouchableOpacity
            key={route.key}
            style={mobileTabStyles.tab}
            onPress={() => {
              if (!isFocused) {
                navigation.navigate(route.name);
              }
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={iconName as any}
              size={22}
              color={isFocused ? colors.primary[500] : colors.neutral[400]}
            />
            <Text style={[
              mobileTabStyles.label,
              { color: isFocused ? colors.primary[500] : colors.neutral[400] },
            ]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── Main Navigator ──────────────────────────────────────────────────────────
export const MainNavigator = () => {
  const { width } = useWindowDimensions();
  const { user, isLoading } = useAuth();
  const isDesktop = Platform.OS === 'web' && width >= 768;
  const isSecurityGuard = user?.role === UserRole.SECURITY;

  // Bridge: pass Tab.Navigator props to external sidebar via ref + forceRender
  const sidebarPropsRef = React.useRef<BottomTabBarProps | null>(null);
  const [, forceRender] = React.useReducer((x: number) => x + 1, 0);

  if (isLoading || !user) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.white }}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, flexDirection: isDesktop ? 'row' : 'column' }}>
      {/* Desktop: Sidebar rendered OUTSIDE Tab.Navigator as a true flex sibling */}
      {isDesktop && sidebarPropsRef.current && (
        <WebSidebar {...sidebarPropsRef.current} />
      )}

      <View style={{ flex: 1 }}>
        <Tab.Navigator
          tabBar={(props) => {
            if (isDesktop) {
              // Store props for external sidebar
              const needsUpdate = !sidebarPropsRef.current ||
                sidebarPropsRef.current.state.index !== props.state.index ||
                sidebarPropsRef.current.state.routes.length !== props.state.routes.length;
              sidebarPropsRef.current = props;
              if (needsUpdate) {
                // Schedule re-render after current render cycle
                Promise.resolve().then(forceRender);
              }
              return <View style={{ height: 0 }} />;
            }
            // Mobile: show bottom tab bar
            return <MobileTabBar {...props} />;
          }}
          screenOptions={{
            headerShown: false,
          }}
        >
          {isSecurityGuard ? (
            <>
              <Tab.Screen
                name="SecurityCheck"
                component={SecurityCheckNavigator}
              />
              <Tab.Screen
                name="Profile"
                component={ProfileNavigator}
              />
            </>
          ) : (
            <>
              <Tab.Screen
                name="Home"
                component={HomeNavigator}
              />
              <Tab.Screen
                name="Access"
                component={AccessNavigator}
              />
              <Tab.Screen
                name="Visitors"
                component={VisitorsNavigator}
              />
              <Tab.Screen
                name="Bookings"
                component={BookingsNavigator}
              />
              <Tab.Screen
                name="Requests"
                component={RequestsNavigator}
              />
              <Tab.Screen
                name="Hub"
                component={HubNavigator}
              />
              <Tab.Screen
                name="Services"
                component={ServicesNavigator}
              />
              <Tab.Screen
                name="Profile"
                component={ProfileNavigator}
              />
            </>
          )}
        </Tab.Navigator>
      </View>
    </View>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const sidebarStyles = StyleSheet.create({
  container: {
    width: 240,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    paddingTop: 24,
    paddingBottom: 16,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  logoImg: {
    width: 40,
    height: 40,
    borderRadius: 12,
  },
  brandText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  nav: {
    flex: 1,
    paddingHorizontal: 12,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 4,
    gap: 12,
  },
  navItemActive: {
    backgroundColor: colors.primary[50],
  },
  navLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.neutral[500],
  },
  navLabelActive: {
    color: colors.primary[500],
    fontWeight: typography.fontWeight.semibold,
  },
  footer: {
    paddingHorizontal: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginBottom: 12,
  },
  footerText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },
});

const mobileTabStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});
