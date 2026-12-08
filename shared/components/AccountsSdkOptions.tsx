import React from 'react';
import { useIgnite } from 'react-native-ticketmaster-ignite';
import { View, Platform } from 'react-native';
import SdkButton from './SdkButton';
import SectionHeader from './SectionHeader';

const AccountsSdkOptions = (): React.ReactElement => {
  const {
    login,
    logout,
    getToken,
    refreshToken,
    getMemberInfo,
    getIsLoggedIn,
    authState: { isLoggedIn },
  } = useIgnite();

  const onLogin = async (): Promise<void> => {
    try {
      await login();
    } catch (e) {
      console.log('Accounts SDK login error:', (e as Error).message);
    }
  };

  const onLogout = async (): Promise<void> => {
    try {
      await logout();
    } catch (e) {
      console.log('Accounts SDK logout error:', (e as Error).message);
    }
  };

  const onGetIsLoggedIn = async (): Promise<void> => {
    try {
      await getIsLoggedIn();
    } catch (e) {
      console.log('Accounts SDK getIsLoggedIn error:', (e as Error).message);
    }
  };

  const onRefreshToken = async (): Promise<void> => {
    try {
      await refreshToken();
    } catch (e) {
      console.log('Account SDK refreshToken error:', (e as Error).message);
    }
  };

  const onGetMemberInfo = async (): Promise<void> => {
    try {
      await getMemberInfo();
    } catch (e) {
      console.log('Account SDK getMemberInfo error: ', (e as Error).message);
    }
  };

  const onGetToken = async (): Promise<void> => {
    try {
      await getToken();
    } catch (e) {
      console.log('Account SDK getToken error:', (e as Error).message);
    }
  };

  const DATA = [
    {
      title: 'Login',
      platforms: ['ios', 'android'],
      onPress: () => onLogin(),
      first: true,
    },
    {
      title: 'Logout',
      platforms: ['ios', 'android'],
      onPress: () => onLogout(),
    },
    {
      title: `Get isLoggedIn: ${isLoggedIn}`,
      testID: 'Get isLoggedIn',
      platforms: ['ios', 'android'],
      onPress: () => onGetIsLoggedIn(),
    },
    {
      title: 'Get Token',
      platforms: ['ios', 'android'],
      onPress: () => onGetToken(),
    },
    {
      title: 'Get Member Info',
      platforms: ['ios', 'android'],
      onPress: () => onGetMemberInfo(),
    },
    {
      title: 'Refresh Token',
      platforms: ['ios', 'android'],
      onPress: () => onRefreshToken(),
      last: true,
    },
  ];

  return (
    <View>
      <SectionHeader title="Accounts SDK" />
      {DATA.map((item) => {
        return (
          item.platforms.includes(Platform.OS) && (
            <SdkButton item={item} key={item.title} />
          )
        );
      })}
    </View>
  );
};

export default AccountsSdkOptions;
