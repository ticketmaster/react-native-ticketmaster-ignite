import React from 'react';
import { render, act, waitFor } from '@testing-library/react-native';
import { View, Platform, NativeEventEmitter } from 'react-native';
import { IgniteProvider } from '../src';
import { IgniteContext } from '../src/IgniteProvider';
import NativeConfig from '../src/specs/NativeConfig';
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

const mockNativeConfig = NativeConfig as jest.Mocked<typeof NativeConfig>;
const mockNativeAccountsSdk = NativeAccountsSdk as jest.Mocked<
  typeof NativeAccountsSdk
>;

/**
 * Helper function that renders a component and waits for it to finish loading.
 * After the component is fully loaded, it resets all mock function call history
 * so that tests only check for actions that happen after the initial setup.
 */
async function renderAndFlush(ui: React.ReactElement) {
  const result = render(ui);
  await act(async () => {});
  jest.clearAllMocks();
  return result;
}

describe('IgniteProvider', () => {
  const mockApiKey = 'AAA';
  const mockClientName = 'SomeName';
  const mockPrimaryColor = '#FF0000';
  const options = {
    apiKey: mockApiKey,
    clientName: mockClientName,
    primaryColor: mockPrimaryColor,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(jest.fn());
    jest.spyOn(console, 'error').mockImplementation(jest.fn());

    // Re-set default implementations after clearAllMocks
    mockNativeAccountsSdk.configureAccountsSDK.mockResolvedValue(undefined);
    mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(false);
    mockNativeAccountsSdk.getMemberInfo.mockResolvedValue({});
    mockNativeAccountsSdk.login.mockResolvedValue({});
    mockNativeAccountsSdk.logout.mockResolvedValue(undefined);
    mockNativeAccountsSdk.logoutAll.mockResolvedValue(undefined);
    mockNativeAccountsSdk.getToken.mockResolvedValue(null);
    mockNativeAccountsSdk.refreshToken.mockResolvedValue(null);
    mockNativeAccountsSdk.getSportXRData.mockResolvedValue(null);
  });

  const component = (
    <IgniteProvider options={options}>
      <View />
    </IgniteProvider>
  );

  describe('Native Config', () => {
    it('calls with the API key when provided', () => {
      render(component);

      expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
        'apiKey',
        mockApiKey
      );
    });

    it('calls with the client name when provided', () => {
      render(component);

      expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
        'clientName',
        mockClientName
      );
    });

    it('calls with the primary color when provided', () => {
      render(component);

      expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
        'primaryColor',
        mockPrimaryColor
      );
    });

    describe('region', () => {
      it('calls with the custom region when provided', () => {
        render(
          <IgniteProvider options={{ ...options, region: 'UK' }}>
            <View />
          </IgniteProvider>
        );

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith('region', 'UK');
      });

      it('calls with US when no custom region is provided', () => {
        render(component);

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith('region', 'US');
      });
    });

    describe('market domain', () => {
      it('calls with the market domain when provided', () => {
        render(
          <IgniteProvider options={{ ...options, marketDomain: 'UK' }}>
            <View />
          </IgniteProvider>
        );

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'marketDomain',
          'UK'
        );
      });

      it('calls with US when no market domain is provided', () => {
        render(component);

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'marketDomain',
          'US'
        );
      });
    });

    describe('eventHeaderType', () => {
      it('calls with the custom eventHeaderType when provided', () => {
        render(
          <IgniteProvider
            options={{ ...options, eventHeaderType: 'EVENT_INFO' }}
          >
            <View />
          </IgniteProvider>
        );

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'eventHeaderType',
          'EVENT_INFO'
        );
      });

      it('calls with the EVENT_INFO_SHARE eventHeaderType when no eventHeaderType is provided', () => {
        render(component);

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'eventHeaderType',
          'EVENT_INFO_SHARE'
        );
      });
    });

    describe('prebuiltModules', () => {
      describe('moreTicketActionsModule', () => {
        it('calls with moreTicketActionsModule enabled when true is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ moreTicketActionsModule: { enabled: true } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'moreTicketActionsModule',
            'true'
          );
        });

        it('calls with moreTicketActionsModule disabled when false is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ moreTicketActionsModule: { enabled: false } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'moreTicketActionsModule',
            'false'
          );
        });

        it('calls with moreTicketActionsModule disabled when moreTicketActionsModule is not provided', () => {
          render(component);

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'moreTicketActionsModule',
            'false'
          );
        });
      });

      describe('venueDirectionsModule', () => {
        it('calls with venueDirectionsModule enabled when true is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ venueDirectionsModule: { enabled: true } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'venueDirectionsModule',
            'true'
          );
        });

        it('calls with venueDirectionsModule disabled when false is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ venueDirectionsModule: { enabled: false } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'venueDirectionsModule',
            'false'
          );
        });

        it('calls with venueDirectionsModule disabled when venueDirectionsModule is not provided', () => {
          render(component);

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'venueDirectionsModule',
            'false'
          );
        });
      });

      describe('seatUpgradesModule', () => {
        describe('enabled', () => {
          it('calls with seatUpgradesModule enabled when true is provided', () => {
            render(
              <IgniteProvider
                options={options}
                prebuiltModules={{ seatUpgradesModule: { enabled: true } }}
              >
                <View />
              </IgniteProvider>
            );

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'seatUpgradesModule',
              'true'
            );
          });

          it('calls with seatUpgradesModule disabled when false is provided', () => {
            render(
              <IgniteProvider
                options={options}
                prebuiltModules={{ seatUpgradesModule: { enabled: false } }}
              >
                <View />
              </IgniteProvider>
            );

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'seatUpgradesModule',
              'false'
            );
          });

          it('calls with seatUpgradesModule disabled when seatUpgradesModule is not provided', () => {
            render(component);

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'seatUpgradesModule',
              'false'
            );
          });
        });

        describe('labels', () => {
          describe('topLabelText', () => {
            it('calls with custom topLabelText for seatUpgradesModule when topLabelText provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: {
                      enabled: false,
                      topLabelText: 'custom label',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'seatUpgradesModuleTopLabelText',
                'custom label'
              );
            });

            it('calls with empty string when topLabelText is empty string', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: {
                      enabled: false,
                      topLabelText: '',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'seatUpgradesModuleTopLabelText',
                ''
              );
            });

            it('does not call when label not provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: { enabled: false },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'seatUpgradesModuleTopLabelText'
              );
            });

            it('does not call when seatUpgradesModule not provided', () => {
              render(
                <IgniteProvider options={options}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'seatUpgradesModuleTopLabelText'
              );
            });
          });

          describe('bottomLabelText', () => {
            it('calls with custom bottomLabelText for seatUpgradesModule when bottomLabelText provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: {
                      enabled: false,
                      bottomLabelText: 'custom label bottom',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'seatUpgradesModuleBottomLabelText',
                'custom label bottom'
              );
            });

            it('calls with empty string when bottomLabelText is empty string', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: {
                      enabled: false,
                      bottomLabelText: '',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'seatUpgradesModuleBottomLabelText',
                ''
              );
            });

            it('does not call when label not provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: { enabled: false },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'seatUpgradesModuleBottomLabelText'
              );
            });

            it('does not call when seatUpgradesModule not provided', () => {
              render(
                <IgniteProvider options={options}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'seatUpgradesModuleBottomLabelText'
              );
            });
          });
        });

        describe('image', () => {
          describe('does not call setImage', () => {
            it('when seatUpgradesModule not provided', () => {
              render(
                <IgniteProvider options={options} prebuiltModules={{}}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).not.toHaveBeenCalledWith(
                'seatUpgradesModuleImage'
              );
            });

            it('when seatUpgradesModule is provided but no image provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: { enabled: true },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).not.toHaveBeenCalledWith(
                'seatUpgradesModuleImage'
              );
            });
          });

          describe.skip('calls setImage', () => {
            it('when image provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    seatUpgradesModule: {
                      enabled: true,
                      image: require('./testImage.png'),
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).toHaveBeenCalledWith(
                'seatUpgradesModuleImage',
                expect.any(String)
              );
            });
          });
        });
      });

      describe('invoiceModule', () => {
        it('calls with invoiceModule enabled when true is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ invoiceModule: { enabled: true } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'invoiceModule',
            'true'
          );
        });

        it('calls with invoiceModule disabled when false is provided', () => {
          render(
            <IgniteProvider
              options={options}
              prebuiltModules={{ invoiceModule: { enabled: false } }}
            >
              <View />
            </IgniteProvider>
          );

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'invoiceModule',
            'false'
          );
        });

        it('calls with invoiceModule disabled when invoiceModule is not provided', () => {
          render(component);

          expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
            'invoiceModule',
            'false'
          );
        });
      });

      describe('venueConcessionsModule', () => {
        describe('enabled', () => {
          it('calls with venueConcessionsModule enabled when true is provided', () => {
            render(
              <IgniteProvider
                options={options}
                prebuiltModules={{
                  venueConcessionsModule: {
                    enabled: true,
                    orderButtonCallback: jest.fn(),
                    walletButtonCallback: jest.fn(),
                  },
                }}
              >
                <View />
              </IgniteProvider>
            );

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'venueConcessionsModule',
              'true'
            );
          });

          it('calls with venueConcessionsModule disabled when false is provided', () => {
            render(
              <IgniteProvider
                options={options}
                prebuiltModules={{
                  venueConcessionsModule: {
                    enabled: false,
                    orderButtonCallback: jest.fn(),
                    walletButtonCallback: jest.fn(),
                  },
                }}
              >
                <View />
              </IgniteProvider>
            );

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'venueConcessionsModule',
              'false'
            );
          });

          it('calls with venueConcessionsModule disabled when venueConcessionsModule is not provided', () => {
            render(component);

            expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
              'venueConcessionsModule',
              'false'
            );
          });
        });

        describe('labels', () => {
          describe('topLabelText', () => {
            it('calls with custom topLabelText for venueConcessionsModule when topLabelText provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                      topLabelText: 'custom label venue',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'venueConcessionsModuleTopLabelText',
                'custom label venue'
              );
            });

            it('calls with empty string when topLabelText is empty string', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                      topLabelText: '',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'venueConcessionsModuleTopLabelText',
                ''
              );
            });

            it('does not call when label not provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'venueConcessionsModuleTopLabelText'
              );
            });

            it('does not call when venueConcessionsModule not provided', () => {
              render(
                <IgniteProvider options={options}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'venueConcessionsModuleTopLabelText'
              );
            });
          });

          describe('bottomLabelText', () => {
            it('calls with custom bottomLabelText for venueConcessionsModule when bottomLabelText provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                      bottomLabelText: 'custom label venue bottom',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'venueConcessionsModuleBottomLabelText',
                'custom label venue bottom'
              );
            });

            it('calls with empty string when bottomLabelText is empty string', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                      bottomLabelText: '',
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
                'venueConcessionsModuleBottomLabelText',
                ''
              );
            });

            it('does not call when label not provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: false,
                      orderButtonCallback: jest.fn(),
                      walletButtonCallback: jest.fn(),
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'venueConcessionsModuleBottomLabelText'
              );
            });

            it('does not call when venueConcessionsModule not provided', () => {
              render(
                <IgniteProvider options={options}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
                'venueConcessionsModuleBottomLabelText'
              );
            });
          });
        });

        describe('image', () => {
          describe('does not call setImage', () => {
            it('when venueConcessionsModule not provided', () => {
              render(
                <IgniteProvider options={options} prebuiltModules={{}}>
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).not.toHaveBeenCalledWith(
                'venueConcessionsModuleImage'
              );
            });

            it('when venueConcessionsModule is provided but no image provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      enabled: true,
                      walletButtonCallback: jest.fn(),
                      orderButtonCallback: jest.fn(),
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).not.toHaveBeenCalledWith(
                'venueConcessionsModuleImage'
              );
            });
          });

          describe.skip('calls setImage', () => {
            it('when image provided', () => {
              render(
                <IgniteProvider
                  options={options}
                  prebuiltModules={{
                    venueConcessionsModule: {
                      image: require('./testImage.png'),
                      enabled: true,
                      walletButtonCallback: jest.fn(),
                      orderButtonCallback: jest.fn(),
                    },
                  }}
                >
                  <View />
                </IgniteProvider>
              );

              expect(mockNativeConfig.setImage).toHaveBeenCalledWith(
                'venueConcessionsModuleImage',
                expect.any(String)
              );
            });
          });
        });
      });
    });

    describe('customModules', () => {
      const getSerializedCustomModules = () => {
        const customModulesCall = mockNativeConfig.setConfig.mock.calls.find(
          ([key]: [string, string]) => key === 'customModules'
        );
        return JSON.parse(customModulesCall![1]);
      };

      it('serializes a color header module', () => {
        render(
          <IgniteProvider
            options={options}
            customModules={[
              {
                headerView: { color: '#026cdf' },
                buttons: [{ title: 'My Button', callback: jest.fn() }],
              },
            ]}
          >
            <View />
          </IgniteProvider>
        );

        expect(getSerializedCustomModules()).toEqual([
          {
            headerType: 'color',
            headerColor: '#026cdf',
            buttons: [{ title: 'My Button', dismissTicketViewIos: true }],
          },
        ]);
        expect(mockNativeConfig.setImage).not.toHaveBeenCalledWith(
          'customModule0HeaderImage',
          expect.any(String)
        );
      });

      it('serializes an image header module and registers the image per module index', () => {
        const headerImageUri = 'mock-header-image-uri';
        const mockResolveAssetSource = jest.requireMock(
          'react-native/Libraries/Image/Image'
        ).default.resolveAssetSource;
        mockResolveAssetSource.mockReturnValue({
          uri: headerImageUri,
        } as any);

        render(
          <IgniteProvider
            options={options}
            customModules={[
              {
                buttons: [{ title: 'First', callback: jest.fn() }],
              },
              {
                headerView: { image: require('./testImage.png') },
                buttons: [
                  { title: 'Second', callback: jest.fn() },
                  {
                    title: 'Third',
                    dismissTicketViewIos: false,
                    callback: jest.fn(),
                  },
                ],
              },
            ]}
          >
            <View />
          </IgniteProvider>
        );

        expect(getSerializedCustomModules()).toEqual([
          {
            headerType: '',
            headerColor: '',
            buttons: [{ title: 'First', dismissTicketViewIos: true }],
          },
          {
            headerType: 'image',
            headerColor: '',
            buttons: [
              { title: 'Second', dismissTicketViewIos: true },
              { title: 'Third', dismissTicketViewIos: false },
            ],
          },
        ]);
        expect(mockNativeConfig.setImage).toHaveBeenCalledWith(
          'customModule1HeaderImage',
          headerImageUri
        );
      });

      it('serializes an empty list when no custom modules are provided', () => {
        render(component);

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'customModules',
          '[]'
        );
      });

      it('routes a native button press to the matching module and button callback', async () => {
        const addListenerSpy = jest.spyOn(
          NativeEventEmitter.prototype,
          'addListener'
        );
        const firstModuleButton = jest.fn();
        const secondModuleFirstButton = jest.fn();
        const secondModuleSecondButton = jest.fn();

        render(
          <IgniteProvider
            options={options}
            customModules={[
              { buttons: [{ title: 'A', callback: firstModuleButton }] },
              {
                buttons: [
                  { title: 'B', callback: secondModuleFirstButton },
                  { title: 'C', callback: secondModuleSecondButton },
                ],
              },
            ]}
          >
            <View />
          </IgniteProvider>
        );

        const igniteAnalyticsListener = addListenerSpy.mock.calls.find(
          ([eventName]) => eventName === 'igniteAnalytics'
        )![1];
        const pressPayload = {
          moduleId: 'com.SomeName.1',
          moduleIndex: 1,
          buttonIndex: 1,
          buttonTitle: 'C',
          eventOrderInfo: 'order-info',
        };

        await act(async () => {
          igniteAnalyticsListener({
            ticketsSdkCustomModuleButtonPressed: pressPayload,
          });
        });

        expect(secondModuleSecondButton).toHaveBeenCalledWith(pressPayload);
        expect(secondModuleFirstButton).not.toHaveBeenCalled();
        expect(firstModuleButton).not.toHaveBeenCalled();
        addListenerSpy.mockRestore();
      });
    });
  });

  describe('NativeAccountsSdk', () => {
    it('calls configureAccountsSdk on render', () => {
      render(component);

      expect(mockNativeAccountsSdk.configureAccountsSDK).toHaveBeenCalled();
    });

    it('calls isLoggedIn on render', async () => {
      render(component);

      await waitFor(() => {
        expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
      });
    });
  });

  describe('IgniteProvider context', () => {
    const Wrapper = ({ children }: { children: any }) => (
      <IgniteProvider options={options}>{children}</IgniteProvider>
    );

    describe('login', () => {
      it('calls the login method on NativeAccountsSdk', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ login }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await login();
                  }}
                  testID="login-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const loginButton = getByTestId('login-button');

        await act(async () => {
          loginButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
      });

      describe('when login succeeds', () => {
        it('and skipUpdate is not passed - refreshes the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ login }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await login();
                    }}
                    testID="login-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          mockNativeAccountsSdk.login.mockResolvedValue({
            accessToken: '123',
          });
          mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(true);

          const loginButton = getByTestId('login-button');

          await act(async () => {
            loginButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        });

        it('and skipUpdate is false - refreshes the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ login }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await login({ skipUpdate: false });
                    }}
                    testID="login-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          mockNativeAccountsSdk.login.mockResolvedValue({
            accessToken: '123',
          });
          mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(true);

          const loginButton = getByTestId('login-button');

          await act(async () => {
            loginButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        });

        it('and skipUpdate is true - does not refresh the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ login }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await login({ skipUpdate: true });
                    }}
                    testID="login-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          mockNativeAccountsSdk.login.mockResolvedValue({
            accessToken: '123',
          });
          mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(true);

          const loginButton = getByTestId('login-button');

          await act(async () => {
            loginButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
        });
      });

      it('when login fails, does not refresh the state', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ login }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await login();
                  }}
                  testID="login-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.login.mockResolvedValue({});
        mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(true);

        const loginButton = getByTestId('login-button');

        await act(async () => {
          loginButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
        await waitFor(() => {
          expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
        });
      });
    });

    describe('logout', () => {
      describe('when logout is triggered', () => {
        it('calls the logout method on NativeAccountsSdk', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ logout }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await logout();
                    }}
                    testID="logout-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          const logoutButton = getByTestId('logout-button');

          await act(async () => {
            logoutButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.logout).toHaveBeenCalled();
        });

        it('when skipUpdate is not passed - refreshes the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ logout }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await logout();
                    }}
                    testID="logout-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          const logoutButton = getByTestId('logout-button');

          await act(async () => {
            logoutButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.logout).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        });

        it('when skipUpdate is false - refreshes the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ logout }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await logout({ skipUpdate: false });
                    }}
                    testID="logout-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          const logoutButton = getByTestId('logout-button');

          await act(async () => {
            logoutButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.logout).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        });

        it('when skipUpdate is true - does not refresh the state', async () => {
          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ logout }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      await logout({ skipUpdate: true });
                    }}
                    testID="logout-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          const logoutButton = getByTestId('logout-button');

          await act(async () => {
            logoutButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.logout).toHaveBeenCalled();
          expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
          expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
        });
      });
    });

    describe('getIsLoggedIn', () => {
      it('returns true when isLoggedIn returns true', async () => {
        let isLoggedInStatus: boolean | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getIsLoggedIn }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    isLoggedInStatus = await getIsLoggedIn();
                  }}
                  testID="islogin-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(true);

        const isLoggedInButton = getByTestId('islogin-button');

        await act(async () => {
          isLoggedInButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        expect(isLoggedInStatus).toEqual(true);
      });

      it('returns false when isLoggedIn returns false', async () => {
        let isLoggedInStatus: boolean | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getIsLoggedIn }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    isLoggedInStatus = await getIsLoggedIn();
                  }}
                  testID="islogin-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.isLoggedIn.mockResolvedValue(false);

        const isLoggedInButton = getByTestId('islogin-button');

        await act(async () => {
          isLoggedInButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
        expect(isLoggedInStatus).toEqual(false);
      });
    });

    describe('getToken', () => {
      it('returns the access token', async () => {
        const accessTokenData = {
          accessToken: '123',
          sportXRIdToken: '',
        };
        let accessToken: any;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getToken }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    accessToken = await getToken();
                  }}
                  testID="token-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.getToken.mockResolvedValue(accessTokenData);

        const tokenButton = getByTestId('token-button');

        await act(async () => {
          tokenButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.getToken).toHaveBeenCalled();
        expect(accessToken).toEqual(accessTokenData);
      });
    });

    describe('getMemberInfo', () => {
      it('returns member info', async () => {
        const memberInfoData = { name: 'Some Name' };
        let memberInfo: any;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getMemberInfo }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    memberInfo = await getMemberInfo();
                  }}
                  testID="memberInfo-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.getMemberInfo.mockResolvedValue(memberInfoData);

        const memberInfoButton = getByTestId('memberInfo-button');

        await act(async () => {
          memberInfoButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
        expect(memberInfo).toEqual(memberInfoData);
      });
    });

    describe('refreshToken', () => {
      describe('ios', () => {
        it('returns a token', async () => {
          Platform.OS = 'ios';
          const iosAccessToken = {
            accessToken: '123',
            sportXRIdToken: '',
          };
          let token: any;

          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ refreshToken }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      token = await refreshToken();
                    }}
                    testID="token-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          mockNativeAccountsSdk.refreshToken.mockResolvedValue(iosAccessToken);

          const tokenButton = getByTestId('token-button');

          await act(async () => {
            tokenButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.refreshToken).toHaveBeenCalled();
          expect(token).toEqual(iosAccessToken);
        });
      });

      describe('android', () => {
        it('returns a token', async () => {
          Platform.OS = 'android';
          const androidAccessToken = {
            accessToken: '123',
            sportXRIdToken: '',
          };
          let token: any;

          const { getByTestId } = await renderAndFlush(
            <Wrapper>
              <IgniteContext.Consumer>
                {({ refreshToken }) => (
                  <button
                    // @ts-ignore
                    onPress={async () => {
                      token = await refreshToken();
                    }}
                    testID="token-button"
                  />
                )}
              </IgniteContext.Consumer>
            </Wrapper>
          );

          mockNativeAccountsSdk.refreshToken.mockResolvedValue(
            androidAccessToken
          );

          const tokenButton = getByTestId('token-button');

          await act(async () => {
            tokenButton.props.onPress();
          });

          expect(mockNativeAccountsSdk.refreshToken).toHaveBeenCalled();
          expect(token).toEqual(androidAccessToken);
        });
      });
    });

    describe('logoutAll', () => {
      it('calls the logoutAll method on NativeAccountsSdk', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ logoutAll }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await logoutAll();
                  }}
                  testID="logout-all-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const logoutAllButton = getByTestId('logout-all-button');

        await act(async () => {
          logoutAllButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.logoutAll).toHaveBeenCalled();
      });

      it('when skipUpdate is not passed - refreshes the state', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ logoutAll }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await logoutAll();
                  }}
                  testID="logout-all-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const logoutAllButton = getByTestId('logout-all-button');

        await act(async () => {
          logoutAllButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.logoutAll).toHaveBeenCalled();
        expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
        expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
      });

      it('when skipUpdate is false - refreshes the state', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ logoutAll }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await logoutAll({ skipUpdate: false });
                  }}
                  testID="logout-all-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const logoutAllButton = getByTestId('logout-all-button');

        await act(async () => {
          logoutAllButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.logoutAll).toHaveBeenCalled();
        expect(mockNativeAccountsSdk.getMemberInfo).toHaveBeenCalled();
        expect(mockNativeAccountsSdk.isLoggedIn).toHaveBeenCalled();
      });

      it('when skipUpdate is true - does not refresh the state', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ logoutAll }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await logoutAll({ skipUpdate: true });
                  }}
                  testID="logout-all-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const logoutAllButton = getByTestId('logout-all-button');

        await act(async () => {
          logoutAllButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.logoutAll).toHaveBeenCalled();
        expect(mockNativeAccountsSdk.getMemberInfo).not.toHaveBeenCalled();
        expect(mockNativeAccountsSdk.isLoggedIn).not.toHaveBeenCalled();
      });
    });

    describe('getSportXrData', () => {
      it('returns the SportXr data', async () => {
        const sportXrData = {
          sportXRcookieName: 'some-cookie',
          sportXRTeamDomain: 'some-domain',
        };
        let data: any;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getSportXrData }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    data = await getSportXrData();
                  }}
                  testID="sportxr-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.getSportXRData.mockResolvedValue(sportXrData);

        const sportXrButton = getByTestId('sportxr-button');

        await act(async () => {
          sportXrButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.getSportXRData).toHaveBeenCalled();
        expect(data).toEqual(sportXrData);
      });

      it('propagates errors from NativeAccountsSdk', async () => {
        let caughtError: Error | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ getSportXrData }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    try {
                      await getSportXrData();
                    } catch (e) {
                      caughtError = e as Error;
                    }
                  }}
                  testID="sportxr-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.getSportXRData.mockRejectedValue(
          new Error('SportXR data error')
        );

        const sportXrButton = getByTestId('sportxr-button');

        await act(async () => {
          sportXrButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.getSportXRData).toHaveBeenCalled();
        expect(caughtError?.message).toEqual('SportXR data error');
      });
    });

    describe('isLoggingIn', () => {
      it('is true while login is pending and false after it resolves', async () => {
        let observedIsLoggingIn: boolean | undefined;
        let resolveLogin:
          | ((result: { accessToken?: string }) => void)
          | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ login, isLoggingIn }) => {
                observedIsLoggingIn = isLoggingIn;
                return (
                  <button
                    // @ts-ignore
                    onPress={() => {
                      login().catch(() => {});
                    }}
                    testID="login-button"
                  />
                );
              }}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.login.mockImplementation(
          () =>
            new Promise<{ accessToken?: string }>((resolve) => {
              resolveLogin = resolve;
            })
        );

        expect(observedIsLoggingIn).toEqual(false);

        const loginButton = getByTestId('login-button');

        await act(async () => {
          loginButton.props.onPress();
        });

        expect(observedIsLoggingIn).toEqual(true);

        await act(async () => {
          resolveLogin?.({ accessToken: '123' });
        });

        expect(observedIsLoggingIn).toEqual(false);
      });

      it('is set back to false when login rejects', async () => {
        let observedIsLoggingIn: boolean | undefined;
        let rejectLogin: ((error: Error) => void) | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ login, isLoggingIn }) => {
                observedIsLoggingIn = isLoggingIn;
                return (
                  <button
                    // @ts-ignore
                    onPress={() => {
                      login().catch(() => {});
                    }}
                    testID="login-button"
                  />
                );
              }}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.login.mockImplementation(
          () =>
            new Promise<{ accessToken?: string }>((_resolve, reject) => {
              rejectLogin = reject;
            })
        );

        const loginButton = getByTestId('login-button');

        await act(async () => {
          loginButton.props.onPress();
        });

        expect(observedIsLoggingIn).toEqual(true);

        await act(async () => {
          rejectLogin?.(new Error('Login cancelled'));
        });

        expect(observedIsLoggingIn).toEqual(false);
      });

      it('is not set to true when skipUpdate is true', async () => {
        let observedIsLoggingIn: boolean | undefined;
        let resolveLogin:
          | ((result: { accessToken?: string }) => void)
          | undefined;

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ login, isLoggingIn }) => {
                observedIsLoggingIn = isLoggingIn;
                return (
                  <button
                    // @ts-ignore
                    onPress={() => {
                      login({ skipUpdate: true }).catch(() => {});
                    }}
                    testID="login-button"
                  />
                );
              }}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.login.mockImplementation(
          () =>
            new Promise<{ accessToken?: string }>((resolve) => {
              resolveLogin = resolve;
            })
        );

        const loginButton = getByTestId('login-button');

        await act(async () => {
          loginButton.props.onPress();
        });

        expect(observedIsLoggingIn).toEqual(false);

        await act(async () => {
          resolveLogin?.({ accessToken: '123' });
        });

        expect(observedIsLoggingIn).toEqual(false);
      });
    });

    describe('refreshConfiguration', () => {
      it('rewrites the provided config values via NativeConfig', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      clientName: 'OtherName',
                      primaryColor: '#00FF00',
                      environment: 'Staging',
                      region: 'UK',
                      marketDomain: 'UK',
                      eventHeaderType: 'EVENT_INFO',
                      skipAutoLogin: true,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'apiKey',
          'BBB'
        );
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'clientName',
          'OtherName'
        );
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'primaryColor',
          '#00FF00'
        );
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'environment',
          'Staging'
        );
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith('region', 'UK');
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'marketDomain',
          'UK'
        );
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'eventHeaderType',
          'EVENT_INFO'
        );
      });

      it('only writes the apiKey when no other config values are provided', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      skipAutoLogin: true,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeConfig.setConfig).toHaveBeenCalledTimes(1);
        expect(mockNativeConfig.setConfig).toHaveBeenCalledWith(
          'apiKey',
          'BBB'
        );
      });

      it('does not write the environment when an unsupported environment is provided', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      environment: 'Development',
                      skipAutoLogin: true,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeConfig.setConfig).not.toHaveBeenCalledWith(
          'environment',
          'Development'
        );
      });

      it('configures the Accounts SDK again', async () => {
        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      skipAutoLogin: true,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.configureAccountsSDK).toHaveBeenCalled();
      });

      it('automatically logs in by default and calls the success callbacks', async () => {
        const onSuccess = jest.fn();
        const onLoginSuccess = jest.fn();

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      onSuccess,
                      onLoginSuccess,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        mockNativeAccountsSdk.login.mockResolvedValue({ accessToken: '123' });

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.login).toHaveBeenCalled();
        expect(onSuccess).toHaveBeenCalled();
        expect(onLoginSuccess).toHaveBeenCalled();
      });

      it('skips the automatic login when skipAutoLogin is true', async () => {
        const onSuccess = jest.fn();

        const { getByTestId } = await renderAndFlush(
          <Wrapper>
            <IgniteContext.Consumer>
              {({ refreshConfiguration }) => (
                <button
                  // @ts-ignore
                  onPress={async () => {
                    await refreshConfiguration({
                      apiKey: 'BBB',
                      skipAutoLogin: true,
                      onSuccess,
                    });
                  }}
                  testID="refresh-config-button"
                />
              )}
            </IgniteContext.Consumer>
          </Wrapper>
        );

        const refreshConfigButton = getByTestId('refresh-config-button');

        await act(async () => {
          refreshConfigButton.props.onPress();
        });

        expect(mockNativeAccountsSdk.login).not.toHaveBeenCalled();
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });
});
