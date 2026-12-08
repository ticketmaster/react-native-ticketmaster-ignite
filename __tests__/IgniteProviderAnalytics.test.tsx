import React from 'react';
import { render, act } from '@testing-library/react-native';
import { View, NativeEventEmitter, Platform } from 'react-native';
import { IgniteProvider } from '../src';
import NativeAccountsSdk from '../src/specs/NativeAccountsSdk';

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

const mockNativeAccountsSdk = NativeAccountsSdk as jest.Mocked<
  typeof NativeAccountsSdk
>;
// NativeEventEmitter is automocked in jest-setup.ts, so the instance methods
// are shared jest.fn()s on the class prototype
const mockNativeEventEmitter = NativeEventEmitter as jest.MockedClass<
  typeof NativeEventEmitter
>;

type AnalyticsHandler = (result: Record<string, unknown>) => void;

/**
 * Helper function that renders an IgniteProvider, waits for the initial
 * configuration to finish and returns the listener the provider registered
 * for the native 'igniteAnalytics' event. All mock call history is reset so
 * that tests only check for actions triggered by emitting events.
 */
async function renderAndGetAnalyticsHandler(
  ui: React.ReactElement
): Promise<AnalyticsHandler> {
  render(ui);
  await act(async () => {});

  const addListenerMock = mockNativeEventEmitter.prototype
    .addListener as unknown as jest.Mock;
  const addListenerCall = addListenerMock.mock.calls.find(
    ([eventName]) => eventName === 'igniteAnalytics'
  );

  if (!addListenerCall) {
    throw new Error('igniteAnalytics listener was not registered');
  }

  const handler = addListenerCall[1] as AnalyticsHandler;
  jest.clearAllMocks();
  return handler;
}

/**
 * Emits a payload through the captured 'igniteAnalytics' listener, the same
 * way the native GlobalEventEmitter would.
 */
async function emitIgniteAnalytics(
  handler: AnalyticsHandler,
  payload: Record<string, unknown>
) {
  await act(async () => {
    handler(payload);
  });
}

describe('IgniteProvider igniteAnalytics events', () => {
  const options = {
    apiKey: 'AAA',
    clientName: 'SomeName',
    primaryColor: '#FF0000',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(jest.fn());
    jest.spyOn(console, 'error').mockImplementation(jest.fn());
    Platform.OS = 'ios';

    // Re-set default implementations after clearAllMocks
    mockNativeAccountsSdk.configureAccountsSDK.mockResolvedValue(undefined);
    mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(false);
    mockNativeAccountsSdk.getMemberInfo.mockResolvedValue({});
    mockNativeAccountsSdk.login.mockResolvedValue({});
  });

  describe('listener lifecycle', () => {
    it('registers an igniteAnalytics listener on mount', async () => {
      render(
        <IgniteProvider options={options}>
          <View />
        </IgniteProvider>
      );
      await act(async () => {});

      expect(mockNativeEventEmitter.prototype.addListener).toHaveBeenCalledWith(
        'igniteAnalytics',
        expect.any(Function)
      );
    });

    it('removes the igniteAnalytics listener on unmount', async () => {
      const { unmount } = render(
        <IgniteProvider options={options}>
          <View />
        </IgniteProvider>
      );
      await act(async () => {});

      expect(
        mockNativeEventEmitter.prototype.removeAllListeners
      ).not.toHaveBeenCalled();

      unmount();

      expect(
        mockNativeEventEmitter.prototype.removeAllListeners
      ).toHaveBeenCalledWith('igniteAnalytics');
    });
  });

  describe('analytics callback', () => {
    it('calls the analytics callback with the event payload', async () => {
      const analytics = jest.fn();
      const payload = { accountsSdkLoggedIn: 'accountsSdkLoggedIn' };

      const handler = await renderAndGetAnalyticsHandler(
        <IgniteProvider options={options} analytics={analytics}>
          <View />
        </IgniteProvider>
      );

      await emitIgniteAnalytics(handler, payload);

      expect(analytics).toHaveBeenCalledWith(payload);
    });

    it('still handles events when no analytics callback is provided', async () => {
      const handler = await renderAndGetAnalyticsHandler(
        <IgniteProvider options={options}>
          <View />
        </IgniteProvider>
      );

      await emitIgniteAnalytics(handler, {
        ticketsSdkDidViewEvents: 'ticketsSdkDidViewEvents',
      });

      expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
    });
  });

  describe('auth state refresh', () => {
    type EventCase = [string, Record<string, unknown>];
    const named = (eventName: string): EventCase => [
      eventName,
      { [eventName]: eventName },
    ];

    const renderProvider = () =>
      renderAndGetAnalyticsHandler(
        <IgniteProvider options={options}>
          <View />
        </IgniteProvider>
      );

    const expectAuthStateRefreshed = () => {
      expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
      expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
    };

    const expectAuthStateNotRefreshed = () => {
      expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
      expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
    };

    const refreshTriggerEvents: EventCase[] = [
      [
        'purchaseSdkDidEndCheckoutFor',
        {
          purchaseSdkDidEndCheckoutFor: {
            eventId: '123',
            legacyId: '456',
            eventName: 'Some Event',
            date: '2026-08-27',
            timeZone: 'GMT',
            reason: 'completed',
          },
        },
      ],
      named('ticketsSdkDidViewEvents'),
      named('ticketsSdkModalDidDismiss'),
    ];

    describe.each(['ios', 'android'] as const)('on %s', (platform) => {
      beforeEach(() => {
        Platform.OS = platform;
      });

      it.each(refreshTriggerEvents)(
        'refreshes the auth state when receiving %s',
        async (_eventName, payload) => {
          const handler = await renderProvider();

          await emitIgniteAnalytics(handler, payload);

          expectAuthStateRefreshed();
        }
      );

      it('does not refresh the auth state for other events', async () => {
        const handler = await renderProvider();

        await emitIgniteAnalytics(
          handler,
          named('ticketsSdkDidViewEventTickets')[1]
        );

        expectAuthStateNotRefreshed();
      });
    });

    // The SDKs report auth changes through different events on each platform
    describe('ios auth events', () => {
      it.each([named('accountsSdkLoggedIn'), named('accountsSdkLoggedOut')])(
        'refreshes the auth state when receiving %s',
        async (_eventName, payload) => {
          const handler = await renderProvider();

          await emitIgniteAnalytics(handler, payload);

          expectAuthStateRefreshed();
        }
      );

      it.each([
        named('accountsSdkLoginAccountCompleted'),
        named('accountsSdkLogoutStarted'),
      ])(
        'does not refresh the auth state when receiving %s',
        async (_eventName, payload) => {
          const handler = await renderProvider();

          await emitIgniteAnalytics(handler, payload);

          expectAuthStateNotRefreshed();
        }
      );
    });

    describe('android auth events', () => {
      beforeEach(() => {
        Platform.OS = 'android';
      });

      it.each([
        named('accountsSdkLoginAccountCompleted'),
        named('accountsSdkLoggedIn'),
      ])(
        'refreshes the auth state when receiving %s',
        async (_eventName, payload) => {
          const handler = await renderProvider();

          await emitIgniteAnalytics(handler, payload);

          expectAuthStateRefreshed();
        }
      );

      it('refreshes the auth state 1200ms after accountsSdkLogoutStarted', async () => {
        const handler = await renderProvider();
        jest.useFakeTimers();

        try {
          await emitIgniteAnalytics(
            handler,
            named('accountsSdkLogoutStarted')[1]
          );
          expectAuthStateNotRefreshed();

          await act(async () => {
            await jest.advanceTimersByTimeAsync(1200);
          });
          expectAuthStateRefreshed();
        } finally {
          jest.useRealTimers();
        }
      });

      it('does not refresh the auth state when receiving accountsSdkLoggedOut', async () => {
        const handler = await renderProvider();

        await emitIgniteAnalytics(handler, named('accountsSdkLoggedOut')[1]);

        expectAuthStateNotRefreshed();
      });
    });

    it('does not refresh the auth state when autoUpdate is false', async () => {
      const handler = await renderAndGetAnalyticsHandler(
        <IgniteProvider options={options} autoUpdate={false}>
          <View />
        </IgniteProvider>
      );

      await emitIgniteAnalytics(handler, {
        ticketsSdkDidViewEvents: 'ticketsSdkDidViewEvents',
      });

      expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
      expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
    });
  });

  describe('module button callbacks', () => {
    const orderButtonCallback = jest.fn();
    const walletButtonCallback = jest.fn();
    const button1Callback = jest.fn();
    const button2Callback = jest.fn();
    const button3Callback = jest.fn();

    const componentWithModules = (
      <IgniteProvider
        options={options}
        prebuiltModules={{
          venueConcessionsModule: {
            enabled: true,
            orderButtonCallback,
            walletButtonCallback,
          },
        }}
        customModules={[
          {
            buttons: [
              { title: 'My Button 1', callback: button1Callback },
              { title: 'My Button 2', callback: button2Callback },
            ],
          },
          {
            buttons: [{ title: 'My Button 3', callback: button3Callback }],
          },
        ]}
      >
        <View />
      </IgniteProvider>
    );

    const buttonPressed = (moduleIndex: number, buttonIndex: number) => ({
      eventOrderInfo: 'button-info',
      moduleId: `customModule${moduleIndex}`,
      moduleIndex,
      buttonIndex,
      buttonTitle: 'My Button',
    });

    it('routes ticketsSdkVenueConcessionsOrderFor to the orderButtonCallback', async () => {
      const handler = await renderAndGetAnalyticsHandler(componentWithModules);

      await emitIgniteAnalytics(handler, {
        ticketsSdkVenueConcessionsOrderFor: { eventOrderInfo: 'order-info' },
      });

      expect(orderButtonCallback).toHaveBeenCalledWith({
        eventOrderInfo: 'order-info',
      });
      expect(walletButtonCallback).not.toHaveBeenCalled();
    });

    it('routes ticketsSdkVenueConcessionsWalletFor to the walletButtonCallback', async () => {
      const handler = await renderAndGetAnalyticsHandler(componentWithModules);

      await emitIgniteAnalytics(handler, {
        ticketsSdkVenueConcessionsWalletFor: { eventOrderInfo: 'wallet-info' },
      });

      expect(walletButtonCallback).toHaveBeenCalledWith({
        eventOrderInfo: 'wallet-info',
      });
      expect(orderButtonCallback).not.toHaveBeenCalled();
    });

    it('ignores a button press for a module or button that does not exist', async () => {
      const handler = await renderAndGetAnalyticsHandler(componentWithModules);

      await emitIgniteAnalytics(handler, {
        ticketsSdkCustomModuleButtonPressed: buttonPressed(2, 0),
      });
      await emitIgniteAnalytics(handler, {
        ticketsSdkCustomModuleButtonPressed: buttonPressed(1, 1),
      });

      expect(button1Callback).not.toHaveBeenCalled();
      expect(button2Callback).not.toHaveBeenCalled();
      expect(button3Callback).not.toHaveBeenCalled();
    });

    it('does not call any module callbacks for unrelated events', async () => {
      const handler = await renderAndGetAnalyticsHandler(componentWithModules);

      await emitIgniteAnalytics(handler, {
        accountsSdkLoggedIn: 'accountsSdkLoggedIn',
      });

      expect(orderButtonCallback).not.toHaveBeenCalled();
      expect(walletButtonCallback).not.toHaveBeenCalled();
      expect(button1Callback).not.toHaveBeenCalled();
      expect(button2Callback).not.toHaveBeenCalled();
      expect(button3Callback).not.toHaveBeenCalled();
    });
  });
});
