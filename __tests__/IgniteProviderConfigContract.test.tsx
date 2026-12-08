import React from 'react';
import { render, act } from '@testing-library/react-native';
import { View, Platform } from 'react-native';
import { IgniteProvider } from '../src';
import NativeConfig from '../src/specs/NativeConfig';

// Mock transitive spec imports from src/index.tsx
jest.mock('../src/specs/NativeRetailSdk', () => ({
  __esModule: true,
  default: {
    presentPrePurchaseAttraction: jest.fn(),
    presentPrePurchaseVenue: jest.fn(),
    presentPurchase: jest.fn(),
  },
}));

jest.mock('../src/specs/NativeConfig', () => ({
  __esModule: true,
  default: {
    setConfig: jest.fn(),
    setImage: jest.fn(),
  },
}));

jest.mock('../src/specs/NativeAccountsSdk', () => ({
  __esModule: true,
  default: {
    configureAccountsSDK: jest.fn(() => Promise.resolve()),
    login: jest.fn(() => Promise.resolve({})),
    logout: jest.fn(() => Promise.resolve()),
    logoutAll: jest.fn(() => Promise.resolve()),
    isLoggedIn: jest.fn(() => Promise.resolve(false)),
    getMemberInfo: jest.fn(() => Promise.resolve({})),
    getToken: jest.fn(() => Promise.resolve(null)),
    refreshToken: jest.fn(() => Promise.resolve(null)),
    getSportXRData: jest.fn(() => Promise.resolve(null)),
  },
}));

jest.mock('react-native/Libraries/Image/Image', () => {
  const Image = () => null;
  Image.resolveAssetSource = jest.fn();

  return {
    __esModule: true,
    default: Image,
  };
});

const mockNativeConfig = NativeConfig as jest.Mocked<typeof NativeConfig>;

/**
 * Pins the JS -> native config-key contract. The native iOS and Android code
 * reads these exact keys, so an accidental rename on the JS side must fail
 * loudly here.
 */
describe('IgniteProvider config-key contract', () => {
  // Mirrors the fully-populated config shape used in example/src/App.tsx
  const fullyPopulatedProvider = (
    <IgniteProvider
      analytics={jest.fn()}
      enableLogs={true}
      options={{
        apiKey: 'AAA',
        clientName: 'SomeName',
        primaryColor: '#026CDF',
        eventHeaderType: 'EVENT_INFO_SHARE',
        marketDomain: 'US',
      }}
      prebuiltModules={{
        moreTicketActionsModule: {
          enabled: true,
        },
        venueDirectionsModule: {
          enabled: true,
        },
        seatUpgradesModule: {
          enabled: true,
          image: require('./testImage.png'),
          topLabelText: 'Custom Top Level Text',
          bottomLabelText: 'Custom Bottom Level Text',
        },
        venueConcessionsModule: {
          image: require('./testImage.png'),
          topLabelText: 'Custom Top Level Text',
          bottomLabelText: 'Custom Bottom Level Text',
          enabled: true,
          orderButtonCallback: jest.fn(),
          walletButtonCallback: jest.fn(),
        },
        invoiceModule: {
          enabled: true,
        },
      }}
      customModules={[
        {
          headerView: {
            image: require('./testImage.png'),
          },
          buttons: [
            { title: 'My Button 1', callback: jest.fn() },
            { title: 'My Button 2', callback: jest.fn() },
            { title: 'My Button 3', callback: jest.fn() },
          ],
        },
      ]}
    >
      <View />
    </IgniteProvider>
  );

  const expectedSetConfigKeys = [
    'apiKey',
    'clientName',
    'customModules',
    'environment',
    'eventHeaderType',
    'invoiceModule',
    'marketDomain',
    'moreTicketActionsModule',
    'primaryColor',
    'region',
    'seatUpgradesModule',
    'seatUpgradesModuleBottomLabelText',
    'seatUpgradesModuleTopLabelText',
    'venueConcessionsModule',
    'venueConcessionsModuleBottomLabelText',
    'venueConcessionsModuleDismissTicketViewOrder',
    'venueConcessionsModuleDismissTicketViewWallet',
    'venueConcessionsModuleTopLabelText',
    'venueDirectionsModule',
  ];

  const expectedSetImageKeys = [
    'customModule0HeaderImage',
    'seatUpgradesModuleImage',
    'venueConcessionsModuleImage',
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(jest.fn());
    jest.spyOn(console, 'error').mockImplementation(jest.fn());

    const mockResolveAssetSource = jest.requireMock(
      'react-native/Libraries/Image/Image'
    ).default.resolveAssetSource;
    mockResolveAssetSource.mockReturnValue({ uri: 'mock-image-uri' });
  });

  const renderAndGetWrittenKeys = async () => {
    render(fullyPopulatedProvider);
    await act(async () => {});

    return {
      setConfigKeys: mockNativeConfig.setConfig.mock.calls
        .map(([key]) => key)
        .sort(),
      setImageKeys: mockNativeConfig.setImage.mock.calls
        .map(([key]) => key)
        .sort(),
    };
  };

  describe('ios', () => {
    it('writes the exact set of config and image keys', async () => {
      Platform.OS = 'ios';

      const { setConfigKeys, setImageKeys } = await renderAndGetWrittenKeys();

      expect(setConfigKeys).toEqual(expectedSetConfigKeys);
      expect(setImageKeys).toEqual(expectedSetImageKeys);
    });
  });

  describe('android', () => {
    it('writes the exact set of config and image keys', async () => {
      Platform.OS = 'android';

      const { setConfigKeys, setImageKeys } = await renderAndGetWrittenKeys();

      expect(setConfigKeys).toEqual(expectedSetConfigKeys);
      expect(setImageKeys).toEqual(expectedSetImageKeys);
    });
  });
});
